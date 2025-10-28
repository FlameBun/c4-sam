import { StatusCodes } from "http-status-codes";
import Result from "../../models/result.js";
import ShareMessages from "../../models/shareMessages.js";

export function registerClasses(req, res) {
  try {
    const studentId = req.authUser._id; // ObjectId of User/Student document

    Result.success(res, StatusCodes.OK, ShareMessages.SUCCESS, {
      /* ----------- INSERT RESPONSE DATA HERE ------------- */
      /**
       * After attempting to register the student in all of the classes in their shopping cart, send
       * back to the frontend the registration status of each class, i.e. whether the student
       * successfully registered or failed to register for the class. If the registration for a
       * certain class failed, it would be nice to include a message on why that was the case, but you
       * don't have to do that for now if you don't want to.
       */
    });
  } catch (error) {
    Result.failure(
      res,
      StatusCodes.INTERNAL_SERVER_ERROR,
      "Internal server error. Unexpected failure in registering student for classes."
    );
  }
}
