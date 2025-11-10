import ProgramDao from "../../dao/programDao.js";
import Result from "../../models/result.js";
import ShareMessages from "../../models/shareMessages.js";

export async function getPrograms(req, res) {
  if (!validArgs(req)) 
    return Result.failure(res, 400, ShareMessages.INVALID_REQUEST);

  const { requestType } = req.params;
  const searchResult = await ProgramDao.getAllPrograms(requestType);
  if (searchResult.success)
    return Result.success(res, 200, searchResult.message, {
      programs: searchResult.data,
    });
  return Result.failure(res, searchResult.code, searchResult.message);
}

function validArgs(req) {
  const { requestType } = req.params;
  if (!requestType || !["major", "minor"].includes(requestType)) 
    return false;
  return true;
}
