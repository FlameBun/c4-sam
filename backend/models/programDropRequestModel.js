import mongoose, { Schema } from "mongoose";
import { requestingStudentSchema } from "./shared/programChangeRequests/requestingStudentSchema";
import { requestedProgramSchema } from "./shared/programChangeRequests/requestedProgramSchema";

const programDropRequestSchema = new Schema(
  {
    requestingStudent: {
      type: requestingStudentSchema,
      required: true,
    },
    requestedProgram: {
      type: requestedProgramSchema,
      required: true,
    },
    accepted: {
      type: Boolean,
      default: null,
    },
    evaluatedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    /**
     * A ProgramDropRequest has a status of:
     *
     * - "pending" if the ProgramDropRequest has NOT yet been evaluated by an appropriate User.
     *
     * - "completed" if the ProgramDropRequest has been evaluated by an appropriate User AND the
     * accepted major/minor was successfully dropped for the specified student.
     *
     * - "invalidated" if the ProgramDropRequest has been evaluated by an appropriate User BUT there
     * was an error in dropping the accepted major/minor for the specified student.
     */
    status: {
      type: String,
      enum: ["pending", "completed", "invalidated"],
      required: true,
    },
  },
  { timestamps: true }
);

// Index for querying all requests a particular student made
programDropRequestSchema.index({ "requestingStudent.ref": 1 });

// Index for querying unevaluated requests for department-level advisors to approve
programDropRequestSchema.index({
  status: 1,
  "requestedProgram.subject": 1,
  "requestedProgram.type": 1,
  createdAt: 1,
});

// Index for querying requests department-level advisors already evaluated
programDropRequestSchema.index({
  status: 1,
  "requestedProgram.subject": 1,
  "requestedProgram.type": 1,
  updatedAt: -1,
});

// Base ProgramDropRequest model
const ProgramDropRequest = mongoose.model("ProgramDropRequest", programDropRequestSchema);

export default ProgramDropRequest;
