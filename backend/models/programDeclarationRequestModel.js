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
          approved: {
            type: Boolean,
            default: null,
          },
          evaluatedBy: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
          },
        },
      ],
      required: true,
      default: [],
    },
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
          approved: {
            type: Boolean,
            default: null,
          },
          evaluatedBy: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
          },
        },
      ],
      required: true,
      default: [],
    },
    /**
     * A ProgramDeclarationRequest has a status of:
     *
     * - "incompleted" if all of the requested majors/minors have NOT yet been evaluated by the
     * appropriate Users.
     *
     * - "completed" if all of the requested majors/minors have been evaluated by the appropriate
     * Users AND the approved majors/minors were successfully added for the specified student.
     *
     * - "invalidated" if all of the requested majors/minors have been evaluated by the appropriate
     * Users BUT there was an error in adding the specified student’s approved majors/minors.
     */
    status: {
      type: String,
      enum: ["incompleted", "completed", "invalidated"],
      required: true,
    },
  },
  { timestamps: true }
);

const ProgramDeclarationRequest = mongoose.Model(
  "ProgramDeclarationRequest",
  programDeclarationRequestSchema
);

export default ProgramDeclarationRequest;
