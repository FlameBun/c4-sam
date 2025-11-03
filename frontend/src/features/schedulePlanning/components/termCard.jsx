import { useState } from "react";

export default function TermCard({
  plannedTerm,
  readOnly = false,
  onAddCourse,
  onRemoveCourse,
  onChangeCourseWorkload, 
  onChangeWorkloadLimit,
}) {
  const { term, workloadLimit, plannedCourses = [] } = plannedTerm || {};

  const [adding, setAdding] = useState(false);
  const [newCourseText, setNewCourseText] = useState("");
  const [newWorkload, setNewWorkload] = useState("");

  const totals = plannedCourses.reduce(
    (acc, c) => {
      const units = c.units ?? c.workload ?? 0;
      const wl = c.workload ?? units;
      acc.units += Number(units) || 0;
      acc.workload += Number(wl) || 0;
      return acc;
    },
    { units: 0, workload: 0 }
  );

  const parseCourseText = (txt) => {
    const m = (txt || "").trim().match(/^([A-Za-z]+)\s*-?\s*(\d+)$/);
    if (!m) return null;
    return { subject: m[1].toUpperCase(), courseNum: Number(m[2]) };
  };

  const confirmAdd = () => {
    const parsed = parseCourseText(newCourseText);
    const wl = Number(newWorkload);
    if (!parsed || Number.isNaN(wl)) return;
    onAddCourse &&
      onAddCourse({
        ...parsed,
        workload: wl,
      });
    setAdding(false);
    setNewCourseText("");
    setNewWorkload("");
  };

  return (
    <div className="ml-1 mr-1 text-[13px]">
      <div className="rounded-full bg-[#6B000d] p-1 pl-2 mb-2 uppercase text-white">
        {term.semester} {term.year}
      </div>

      <div className="mb-3 flex items-center justify-between">
        <button
          type="button"
          onClick={() => !readOnly && setAdding((v) => !v)}
          disabled={readOnly}
          className={`mb-2 inline-flex items-center gap-2 rounded-md border border-dashed border-gray-400 p-3 font-medium text-[#990000] hover:bg-gray-50 hover:cursor-pointer ${
            readOnly ? "opacity-60 cursor-not-allowed hover:cursor-default" : ""
          }`}
        >
          + Add Course
        </button>

        <div className="flex items-center gap-2 text-xs">
          <span className="text-[11px] tracking-wide text-gray-600">
            WORKLOAD LIMIT:
          </span>
          <input
            min="0"
            value={workloadLimit ?? 0}
            onChange={(e) =>
              !readOnly &&
              onChangeWorkloadLimit &&
              onChangeWorkloadLimit(Number(e.target.value || 0))
            }
            readOnly={readOnly}
            className="rounded-md bg-gray-200 px-2 py-1 text-[12px] font-semibold text-gray-700 w-12 text-center"
          />
        </div>
      </div>

      {adding && !readOnly && (
        <div className="grid grid-cols-[1fr_auto_auto_auto] items-center gap-2 border-b border-gray-200 pb-2 mb-2">
          <input
            value={newCourseText}
            onChange={(e) => setNewCourseText(e.target.value)}
            className="text-[12px] font-medium border rounded px-2 py-1"
          />
          <div className="w-14 text-center text-[12px]">0</div>
          <input
            type="number"
            inputMode="numeric"
            placeholder="0"
            value={newWorkload}
            onChange={(e) => setNewWorkload(e.target.value)}
            className="w-20 rounded-full px-3 py-1 text-center text-[12px] font-semibold bg-gray-200 text-gray-800"
          />
          <div className="ml-auto flex items-center gap-1">
            <button
              type="button"
              onClick={confirmAdd}
              className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[16px] text-gray-700 hover:bg-gray-100 hover:cursor-pointer"
              aria-label="Confirm add"
              title="Add"
            >
              ✓
            </button>
            <button
              type="button"
              onClick={() => {
                setAdding(false);
                setNewCourseText("");
                setNewWorkload("");
              }}
              className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[16px] text-gray-700 hover:bg-gray-100 hover:cursor-pointer"
              aria-label="Cancel add"
              title="Cancel"
            >
              ×
            </button>
          </div>
        </div>
      )}

      <div className="mb-1 grid grid-cols-[1fr_auto_auto_auto] items-center gap-2 border-b border-gray-300 pb-1 text-[11px] font-semibold uppercase tracking-wide text-gray-700">
        <div>Course</div>
        <div className="text-center w-14">Units</div>
        <div className="text-center w-20">Workload</div>
        <div className="w-8" />
      </div>

      <div className="space-y-2">
        {plannedCourses.length ? (
          plannedCourses.map((c, idx) => {
            const units = c.units ?? c.workload ?? 0;
            const wl = c.workload ?? units;
            return (
              <div
                key={`${c.subject}-${c.courseNum}-${idx}`}
                className="grid grid-cols-[1fr_auto_auto_auto] items-center gap-2 border-b border-gray-200 pb-2"
              >
                <div className="text-[12px] font-medium">
                  {c.subject} {c.courseNum}
                </div>

                <div className="w-14 text-center text-[12px]">
                  {units}
                </div>

                <input
                  value={wl}
                  onChange={(e) =>
                    !readOnly &&
                    onChangeCourseWorkload &&
                    onChangeCourseWorkload(idx, Number(e.target.value || 0))
                  }
                  readOnly={readOnly}
                  className="w-20 rounded-full px-3 py-1 text-center text-[12px] font-semibold bg-gray-200 text-gray-800"
                  title="Change workload"
                />

                <button
                  type="button"
                  onClick={() => !readOnly && onRemoveCourse && onRemoveCourse(idx)}
                  disabled={readOnly}
                  className={`ml-auto inline-flex h-7 w-7 items-center justify-center rounded-md text-[16px] text-gray-700 hover:bg-gray-100 hover:cursor-pointer ${
                    readOnly ? "opacity-60 cursor-not-allowed hover:cursor-default" : ""
                  }`}
                  aria-label="Remove course"
                >
                  x
                </button>
              </div>
            );
          })
        ) : (
          <div className="rounded-md bg-gray-50 p-3 text-sm text-gray-500">
            No courses planned yet.
          </div>
        )}
      </div>

      <div className="mt-2 mr-10 flex items-center justify-end border-t border-gray-300 pt-2 text-[13px]">
        <span className="mr-4 font-semibold">Total:</span>
        <div className="mr-3 w-14 text-center">{totals.units}</div>
        <div className="w-18 text-center">{totals.workload}</div>
      </div>
    </div>
  );
}
