import { semesterToOrderMap } from "../models/shared/termSchema.js";
import AcademicCalendarDao from "../dao/academicCalendarDao.js";

/**
 * Get the current academic term.
 * @returns {Object} - The current academic term
 */
export async function getCurrentTerm() {
    // 1. Get the current date
    const now = new Date();
    const day = now.getDate();
    const month = now.getMonth() + 1;
    const year = now.getFullYear();

    // 2. Get all academic calendars sorted by their semester end dates
    const searchResult = await AcademicCalendarDao.getSortedAcademicCalendars();
    if (!searchResult.success) 
        return generateAssumedTerm(month, year);

    // 3. Find the first term whose semester end date is >= current date
    for (const ac of searchResult.data) {
        const semesterEnd = ac.calendar.semester_end;
        const endDay = semesterEnd.getDate();
        const endMonth = semesterEnd.getMonth() + 1;
        const endYear = semesterEnd.getFullYear();
        if (year < endYear ||
            (year === endYear && month < endMonth) ||
            (year === endYear && month === endMonth && day <= endDay)) {
            return ac.term;
        }
    }

    // 4. If no such term is found, return an assumed term based on current month and year
    return generateAssumedTerm(month, year);
}

// Generate an assumed term based on month and year
function generateAssumedTerm(month, year) {
    const semester = month >= 6 ? 'Fall' : 'Spring';
    return {
        semester,
        semesterOrder: semesterToOrderMap[semester],
        year
    };
}

// Return negative if termA < termB, positive if termA > termB, 0 if equal
export function termCmp(termA, termB) {
    if (termA.year !== termB.year) 
        return termA.year - termB.year;
    return termA.semesterOrder - termB.semesterOrder;
}

// TODO: Implement this function to convert a term string for summer session
export function str2term(termStr) {
    const match = termStr.match(/(Spring|SummerI|SummerII|Fall|Winter)\s*(\d{4})/);
    if (!match) return null;
    const semester = match[1];
    const year = Number.parseInt(match[2], 10);
    return {
        semester,
        semesterOrder: semesterToOrderMap[semester],
        year
    };
}
