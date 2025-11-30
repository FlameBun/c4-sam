import { getCurrentTerm } from "../../services/termUtils.js";
import UserDao from "../../dao/userDao.js";
import MultiProgramRequirementsChecker from "./services/multiProgramRequirementsChecker.js";
import ShareMessages from "../../models/shareMessages.js";
import Result from "../../models/result.js";

export default async function getStudentSchedulePlan(req, res) {
  if (!validArguments(req)) 
    return Result.failure(res, 400, ShareMessages.INVALID_ARGUMENTS);
  
  const { authUser } = req;

  // 1. Get current term
  const currentTerm = await getCurrentTerm();

  // 2. Get student info
  const studentResult = await UserDao.getStudentById(authUser._id);
  if (!studentResult.success) 
    return Result.failure(res, studentResult.code, studentResult.message);

	// 3. Annotate plan courses with requirement info
	const annotatedPlan = await annotateCourses(
		studentResult.data.plannedSchedule,
		extractPrograms(studentResult.data)
	);

	return Result.success(res, 
    200,
    ShareMessages.SUCCESS,
    {
      currentTerm,
      info: studentResult.data,
      plan: annotatedPlan,
  });
}

function validArguments(req) {
  const { authUser } = req;
  if (!authUser || !authUser._id || authUser.role !== "student") 
    return false;
  return true;
}

function extractPrograms(student) {
	const programs = [];
	if (student.majors && student.majors.length > 0) {
		student.majors.forEach((major) => {
			if (major.majorName) {
				programs.push({ majorName: major.majorName, isMajor: true });
			}
		});
	}
	if (student.minors && student.minors.length > 0) {
		student.minors.forEach((minor) => {
			if (minor.minorName) {
				programs.push({ majorName: minor.minorName, isMajor: false });
			}
		});
	}
	return programs;
}

async function annotateCourses(plan, programs) {
	// 1. Create ProgramRequirementsChecker
	const checker = await MultiProgramRequirementsChecker.create(programs);

	// 2. Annotate each course in the plan
	const results = checker.annotatePlan(plan);
	return results;
}
