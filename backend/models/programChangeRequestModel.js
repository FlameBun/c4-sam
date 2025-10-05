import mongoose, { Schema } from "mongoose";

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

const programChangeRequestSchema = new Schema(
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
  },
  { timestamps: true, discriminatorKey: "requestType", collection: "programchangerequests" }
);

const programDeclarationRequest = new Schema({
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
});

// Index for querying all requests a particular student made
programChangeRequestSchema.index({ "requestingStudent.ref": 1 });

// Index for querying unevaluated declaration requests for CEAS advisors to approve
programChangeRequestSchema.index({
  accepted: 1,
  requestToTransferIntoCeas: 1,
  createdAt: 1,
});

// Index for querying declaration requests CEAS advisors already evaluated
programChangeRequestSchema.index({
  requestToTransferIntoCeas: 1,
  accepted: 1,
  updatedAt: -1,
});

// Index for querying unevaluated declaration requests for department-level advisors to approve
programChangeRequestSchema.index({
  accepted: 1,
  "requestedProgram.subject": 1,
  "requestedProgram.type": 1,
  requestToTransferIntoCeas: 1,
  createdAt: 1,
});

// Index for querying declaration requests department-level advisors already evaluated
programChangeRequestSchema.index({
  "requestedProgram.subject": 1,
  "requestedProgram.type": 1,
  requestToTransferIntoCeas: 1,
  accepted: 1,
  updatedAt: -1,
});

// Index for querying unevaluated drop requests for department-level advisors to approve
programChangeRequestSchema.index({
  accepted: 1,
  "requestedProgram.subject": 1,
  "requestedProgram.type": 1,
  requestType: 1,
  createdAt: 1,
});

// Index for querying drop requests department-level advisors already evaluated
programChangeRequestSchema.index({
  "requestedProgram.subject": 1,
  "requestedProgram.type": 1,
  requestType: 1,
  accepted: 1,
  updatedAt: -1,
});

// Base ProgramChangeRequest model
const ProgramChangeRequest = mongoose.model("ProgramChangeRequest", programChangeRequestSchema);

// Request models derived from ProgramChangeRequest
export const ProgramDeclarationRequest = ProgramChangeRequest.discriminator(
  "declaration",
  programDeclarationRequest
);
export const ProgramDropRequest = ProgramChangeRequest.discriminator("drop", new Schema({}));
