# parse_stonybrook_schedule.py
import re, json
import pdfplumber

COURSE_HDR_RE = re.compile(
    r'^([A-Z&]{2,6})\s+(\d{3})(?:\s+([A-Z]+))?\s+(.*?)\s+Credit\(s\):\s*([\d.]+)(?:\s+SBC:\s*(.+?))?\s*$',
    re.IGNORECASE
)
# Section line: starts with 5-digit class number, then component, section, then a variable "days+time" token,
# then Start_DT and End_DT (like 25-AUG-2025), then building (greedy), room (non-space), instructor (rest)
SECTION_RE = re.compile(
    r'^\s*(\d{5})\s+([A-Z]+)\s+(\S+)\s+(.+?)\s+(\d{2}-[A-Z]{3}-\d{4})\s+(\d{2}-[A-Z]{3}-\d{4})\s+(.+?)\s+(\S+)\s+(.+)$'
)

def normalize_lines(text):
    # Replace special NBSP, collapse long runs of spaces but keep double-space separators if present
    text = text.replace('\xa0', ' ')
    lines = [ln.rstrip() for ln in text.splitlines()]
    # Remove repeating separator lines
    lines = [ln for ln in lines if not re.match(r'^[_\-=\s]{5,}$', ln)]
    return lines

def parse_pdf(path):
    courses = []
    with pdfplumber.open(path) as pdf:
        # read all text and split into lines (keeps the original line breaks from the PDF)
        all_text = []
        for p in pdf.pages:
            t = p.extract_text() or ""
            all_text.append(t)
    lines = normalize_lines("\n".join(all_text))

    current = None
    buffer_desc = []
    for ln in lines:
        ln_stripped = ln.strip()
        if not ln_stripped:
            continue

        # 1) course header?
        m = COURSE_HDR_RE.match(ln_stripped)
        if m:
            # commit previous course
            if current:
                if buffer_desc:
                    current['description'] = " ".join(buffer_desc).strip()
                courses.append(current)
            dept, num, dc_flag, title, credits, sbc = m.groups()
            current = {
                "dept": dept.strip(),
                "number": num.strip(),
                "dc_flag": (dc_flag or "").strip(),
                "title": title.strip(),
                "credits": credits.strip(),
                "sbc": (sbc or "").strip(),
                "description": "",
                "sections": []
            }
            buffer_desc = []
            continue

        # 2) section line?
        m2 = SECTION_RE.match(ln)
        if m2 and current:
            cls_nbr, comp, sct, days_time, start_dt, end_dt, building, room, instructor = m2.groups()
            section = {
                "class_number": cls_nbr,
                "component": comp,
                "section": sct,
                "days_time": days_time.strip(),
                "start_date": start_dt,
                "end_date": end_dt,
                "building": building.strip(),
                "room": room.strip(),
                "instructor": instructor.strip()
            }
            current['sections'].append(section)
            continue

        # 3) sometimes section lines are split across lines or the line doesn't match; try a looser check:
        if re.match(r'^\s*\d{5}\s+', ln) and current:
            # fallback: split tokens and try to extract date tokens positions
            toks = ln.split()
            # find first token that matches date format dd-MMM-yyyy
            date_idx = None
            for i, tok in enumerate(toks):
                if re.match(r'^\d{2}-[A-Z]{3}-\d{4}$', tok):
                    date_idx = i
                    break
            if date_idx and date_idx+1 < len(toks):
                cls_nbr = toks[0]
                comp = toks[1] if len(toks) > 1 else ""
                sct = toks[2] if len(toks) > 2 else ""
                days_time = " ".join(toks[3:date_idx])
                start_dt = toks[date_idx]
                end_dt = toks[date_idx+1]
                rest = toks[date_idx+2:]
                # assume last two are room and instructor start — join rest accordingly
                if len(rest) >= 2:
                    room = rest[-2]
                    instructor = " ".join(rest[-1:])
                    building = " ".join(rest[:-2]) if len(rest) > 2 else ""
                else:
                    building = ""
                    room = rest[0] if rest else ""
                    instructor = ""
                current['sections'].append({
                    "class_number": cls_nbr,
                    "component": comp,
                    "section": sct,
                    "days_time": days_time.strip(),
                    "start_date": start_dt,
                    "end_date": end_dt,
                    "building": building.strip(),
                    "room": room.strip(),
                    "instructor": instructor.strip()
                })
                continue

        # 4) otherwise consider it part of the course description/prereq lines
        if current:
            # accumulate description lines until next header or section
            buffer_desc.append(ln_stripped)

    # commit final
    if current:
        if buffer_desc:
            current['description'] = " ".join(buffer_desc).strip()
        courses.append(current)

    return courses

if __name__ == "__main__":
    import sys
    path = sys.argv[1] if len(sys.argv) > 1 else "courses.pdf"
    parsed = parse_pdf(path)
    # save to json
    with open("courses_parsed.json", "w", encoding="utf8") as f:
        json.dump(parsed, f, indent=2, ensure_ascii=False)

