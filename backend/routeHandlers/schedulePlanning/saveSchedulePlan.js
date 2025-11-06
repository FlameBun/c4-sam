import UserDao from "../../dao/userDao.js";
import ShareMessages from "../../models/shareMessages.js";
import Result from "../../models/result.js";
import { logger } from "../../config/logger.js";

export default async function saveSchedulePlan(req, res) {
  if (!validArguments(req)) {
    logger.error("Invalid arguments for saveSchedulePlan");
    return Result.failure(res, 400, ShareMessages.INVALID_ARGUMENTS);
  }

  const { authUser } = req;
  const { plan } = req.body;

  const sanitizedPlan = sanitizePlan(plan);

  if (!validWorkload(sanitizedPlan)) {
    logger.error("Invalid workload in schedule plan");
    return Result.failure(res, 400, "Workload cannot exceed units for any planned course.");
  }

  const result = await UserDao.saveSchedulePlan(authUser._id, sanitizedPlan);
  if (!result.success) 
    return Result.failure(res, result.code, result.message);
  return Result.success(res, result.code, ShareMessages.SUCCESS);
}

function validArguments(req) {
  const { authUser } = req;
  if (!authUser || !authUser._id || authUser.role !== "student" || !req.body.plan) 
    return false;
  return true;
}

/**
 * Sanitize a schedule plan by removing archived terms and
 * filtering out planned terms that are after the planned graduation term.
 * @param {*} plan the schedule plan to sanitize,
 * @returns sanitized plan
 */
function sanitizePlan(plan) {
  if (!plan || typeof plan !== "object") return plan;

  const cleaned = { ...plan };
  delete cleaned._archivedTerms;

  const grad = cleaned.plannedGraduationTerm;
  if (!isValidTerm(grad)) 
    return cleaned;

  normalizeTermInPlace(grad);

  if (Array.isArray(cleaned.plannedTerms)) {
    cleaned.plannedTerms = cleaned.plannedTerms
      .map((pt) => {
        if (pt && pt.term) normalizeTermInPlace(pt.term);
        return pt;
      })
      .filter((pt) => pt && pt.term && isEarlierOrSame(pt.term, grad));
  }

  return cleaned;
}

function validWorkload(plan) {
  if (!plan || !Array.isArray(plan.plannedTerms)) return false;

  for (let ti = 0; ti < plan.plannedTerms.length; ti++) {
    const term = plan.plannedTerms[ti];
    const courses = term?.plannedCourses;
    if (!Array.isArray(courses)) continue;

    for (let ci = 0; ci < courses.length; ci++) {
      const c = courses[ci];
      const workload = Number(c?.workload);
      const units = Number(c?.units);

      // Only validate when both are finite numbers
      if (Number.isFinite(workload) && Number.isFinite(units) && workload > units) 
        return false;
    }
  }

  return true;
}

const SEMESTERS = ["Spring", "SummerI", "SummerII", "Fall"];
const sIdx = (s) => SEMESTERS.indexOf(s);

function isValidTerm(t) {
  return t && Number.isInteger(t.year) && typeof t.semester === "string";
}

function normalizeTermInPlace(t) {
  if (t && t.semester === "Summer") t.semester = "SummerI";
  return t;
}

function isEarlierOrSame(a, b) {
  if (a.year !== b.year) return a.year < b.year;
  return sIdx(a.semester) <= sIdx(b.semester);
}
