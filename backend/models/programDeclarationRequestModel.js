import mongoose, { Schema } from "mongoose";
import { userNameSchema } from "./shared/userNameSchema";

const programDeclarationRequestSchema = new Schema(
  {
    requestingStudent: {
      type: {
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
      required: true,
    },
    /**
     * A ProgramDeclarationRequest has a status of:
     *
     * - "pending" if all of the requested majors/minors have NOT yet been evaluated by the
     * appropriate Users.
     *
     * - "completed" if all of the requested majors/minors have been evaluated by the appropriate
     * Users AND the accepted majors/minors were successfully added for the specified student.
     *
     * - "invalidated" if all of the requested majors/minors have been evaluated by the appropriate
     * Users BUT there was an error in adding the specified student’s accepted majors/minors.
     */
    status: {
      type: String,
      enum: ["pending", "completed", "invalidated"],
      required: true,
    },
  },
  { timestamps: true, discriminatorKey: "type", collection: "programdeclarationrequests" }
);

const majorDeclarationRequestSchema = new Schema({
  requestedMajors: {
    type: [
      {
        major: {
          type: {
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
          required: true,
        },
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
      },
    ],
    required: true,
    default: [],
  },
});

const minorDeclarationRequestSchema = new Schema({
  requestedMinors: {
    type: [
      {
        minor: {
          type: {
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
    ],
    required: true,
    default: [],
  },
});

// Index for querying all requests a particular student made
programDeclarationRequestSchema.index({ "requestingStudent.ref": 1 });

// Indices for querying evaluated/unevaluated requests
programDeclarationRequestSchema.index({
  "requestedMajors.accepted": 1,
  "requestedMajors.major.subject": 1,
  "requestedMajors.requestToTransferIntoCeas": 1,
  createdAt: 1,
});
programDeclarationRequestSchema.index({
  "requestedMinors.accepted": 1,
  "requestedMinors.minor.subject": 1,
  "requestedMinors.requestToTransferIntoCeas": 1,
  createdAt: 1,
});

// Base ProgramDeclarationRequest model
const ProgramDeclarationRequest = mongoose.Model(
  "ProgramDeclarationRequest",
  programDeclarationRequestSchema
);

// Major-based/minor-based models derived from ProgramDeclarationRequest
export const MajorDeclarationRequest = ProgramDeclarationRequest.discriminator(
  "major_request",
  majorDeclarationRequestSchema
);
export const MinorDeclarationRequest = ProgramDeclarationRequest.discriminator(
  "minor_request",
  minorDeclarationRequestSchema
);
