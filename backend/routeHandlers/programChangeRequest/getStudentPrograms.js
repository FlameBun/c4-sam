import { StatusCodes } from "http-status-codes";
import Joi from "joi";

export async function getStudentPrograms(req, res) {
  console.log(req.query);
  return res.status(StatusCodes.OK).json({ message: "Not implemented yet" });
}

function validArgs(req) {
  const programQuerySchema = Joi.object({
    studentId: Joi.string().required(),
  });
  const { error } = programQuerySchema.validate(req.query, {
    stripUnknown: true,
    convert: true,
  });
  if (error) {
    return [false, error.details[0].message];
  }
  return [true, null];
}
