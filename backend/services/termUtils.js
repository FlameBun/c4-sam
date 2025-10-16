import { semesterToOrderMap } from "../models/shared/termSchema.js";

// TODO: Update this function to return the actual current term
export function getCurrentTerm() {
    // For convenience during development, return Spring 2025 as the current term
    return {
        semester: 'Spring',
        semesterOrder: 2,
        year: 2025
    }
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
