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

  const result = await UserDao.saveSchedulePlan(authUser._id, plan);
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
