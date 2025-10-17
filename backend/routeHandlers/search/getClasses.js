import { ClassDao } from '../../dao/classDao.js';
import Result from '../../models/result.js';

const semester = new Set(['Fall', 'Spring', 'Winter', 'SummerI', 'SummerII']);
const daysMap = {
  'mon': { value: 'M', priority: 1 },
  'tue': { value: 'T', priority: 2 },
  'wed': { value: 'W', priority: 3 },
  'thu': { value: 'R', priority: 4 },
  'fri': { value: 'F', priority: 5 },
  'sat': { value: 'S', priority: 6 },
  'sun': { value: 'Su', priority: 7 },
};
const PAGE_SIZE = 10;

export async function getClasses(req, res) {
  const filters = transformInput(req.query);
  const page = req.query.page && !isNaN(Number.parseInt(req.query.page)) && Number.parseInt(req.query.page) > 0
    ? Number.parseInt(req.query.page)
    : 1;
  const [classes, total] = await ClassDao.searchClasses(filters, page, PAGE_SIZE);
  return Result.success(res, 200, "Success", { classes, total, page, pageSize: PAGE_SIZE });
}


/*  --- Helper Functions ---  */


/**
 * Transforms the query parameters from the request into a format suitable for database filtering.
 * @param {Object} query - The query parameters from the request.
 * @returns {Object} The transformed filters for the database query.
 */
function transformInput(query) {
  // const {
  //   semester, // "Fall" | "Spring" | "Winter" | "SummerI" | "SummerII"
  //   year,
  //   classNum,
  //   subject,
  //   courseNum,
  //   sbcs = [], // ["ARTS" | "DIV" | "USA" |...]
  //   days = [], // ["mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun"]
  //   keyword, // Search for classes that have the keyword in their course description
  //   instructor,
  //   page = 1, // Keep it 10 results per page for now
  // } = req.query;

  const filter = [];

  if (query.semester && semester.has(query.semester))
    filter.push({ 'term.semester': query.semester });
  if (query.year && !isNaN(Number.parseInt(query.year)))
    filter.push({ 'term.year': Number.parseInt(query.year) });
  if (query.classNum && !isNaN(Number.parseInt(query.classNum)))
    filter.push({ classNum: Number.parseInt(query.classNum) });
  if (query.subject) 
    filter.push({ 'course.subject': query.subject.toUpperCase() });
  if (query.courseNum && !isNaN(Number.parseInt(query.courseNum)))
    filter.push({ 'course.courseNum': Number.parseInt(query.courseNum) });
  if (query.days) {
    const transformedDays = transformDays(Array.isArray(query.days) ? query.days : [query.days]);
    if (transformedDays.length > 0) {
      const presenceClauses = transformedDays.map(day => ({
        days: { $regex: new RegExp(day, "i") }
      }));
      filter.push(...presenceClauses);
    }
  }

  // TODO: Try to implement fuzzy search for instructor names
  // For now, just do a case-insensitive substring match
  if (query.instructor)
    filter.push({ instructors: { $regex: query.instructor, $options: "i" } });

  // TODO: implement sbc filter after course catalog is done
  // TODO: implement keyword search after course catalog is done

  return filter.length > 0 ? { $and: filter } : {};
}

/**
 * Transforms an array of day strings into their corresponding values in the daysMap.
 * @param {Array<string>} days Array of day strings (e.g., ["mon", "tue", "wed"]) 
 * @returns {Array<string>} Array of corresponding day values (e.g., ["M", "T", "W"])
 */
function transformDays(days) {
  const transformed = days
    .map((day) => daysMap[day.toLowerCase()])
    .filter((day) => day !== undefined)
    .sort((a, b) => a.priority - b.priority)
    .map((day) => day.value);
  return transformed;
}
