import { getCurrentTerm } from "../../services/termUtils.js";
import UserDao from "../../dao/userDao.js";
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

  return Result.success(res, 
    200,
    ShareMessages.SUCCESS,
    {
      currentTerm,
      info: studentResult.data,
      plan: studentResult.data.plannedSchedule,
  });
}

function validArguments(req) {
  const { authUser } = req;
  if (!authUser || !authUser._id || authUser.role !== "student") 
    return false;
  return true;
}
