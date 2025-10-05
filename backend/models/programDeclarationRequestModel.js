import mongoose, { Schema } from "mongoose";
import { userNameSchema } from "./shared/userNameSchema";

const requestingStudentSchema = new Schema(
  {
    ref: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    sbuId: {
      type: Number,
      required: true,
    },
    email: {
      type: String,
      required: true,
    },
    name: {
      type: userNameSchema,
      required: true,
    },
  },
  { _id: false }
);

const requestedProgramSchema = new Schema(
  {
    type: {
      type: String,
      enum: ["major", "minor"],
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    subject: {
      type: String,
      required: true,
    },
    ref: {
      type: Schema.Types.ObjectId,
      ref: "Program",
      required: true,
    },
  },
  { _id: false }
);

const programDeclarationRequestSchema = new Schema(
  {
    requestingStudent: {
      type: requestingStudentSchema,
      required: true,
    },
    requestedProgram: {
      type: requestedProgramSchema,
      required: true,
    },
    /**
     * requestToTransferIntoCeas is true only if all of the following conditions below are
     * satisfied:
     *
     * 1. The ProgramDeclarationRequest is a major declaration request.
     * 2. The requesting student is not originally an AOI or major in CEAS.
     * 3. The requested major is in CEAS.
     */
    requestToTransferIntoCeas: {
      type: Boolean,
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
     * A ProgramDeclarationRequest has a status of:
     *
     * - "pending" if the requested major/minor has NOT yet been evaluated by the appropriate
     * User.
     *
     * - "completed" if the requested major/minor has been evaluated by the appropriate User AND
     * the accepted major/minor was successfully added for the specified student.
     *
     * - "invalidated" if the requested major/minor has been evaluated by the appropriate User BUT
     * there was an error in adding the specified student’s accepted major/minor.
     */
    status: {
      type: String,
      enum: ["pending", "completed", "invalidated"],
      required: true,
    },
  },
  { timestamps: true, discriminatorKey: "type", collection: "programdeclarationrequests" }
);

// Index for querying all requests a particular student made
programDeclarationRequestSchema.index({ "requestingStudent.ref": 1 });

// Index for querying evaluated/unevaluated requests for CEAS advisors to approve
programDeclarationRequestSchema.index({
  status: 1,
  requestToTransferIntoCeas: 1,
  createdAt: 1,
});

// Index for querying evaluated/unevaluated requests for department-level advisors to approve
programDeclarationRequestSchema.index({
  status: 1,
  "requestedProgram.subject": 1,
  "requestedProgram.type": 1,
  requestToTransferIntoCeas: 1,
  createdAt: 1,
});

const ProgramDeclarationRequest = mongoose.model(
  "ProgramDeclarationRequest",
  programDeclarationRequestSchema
);

export default ProgramDeclarationRequest;
