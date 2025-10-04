import mongoose, { Schema } from "mongoose";

const majorSwapRequestSchema = new Schema(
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
    originalMajor: {
      type: {
        name: {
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
    requestedMajor: {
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
      default: null,
    },
    /**
     * A MajorSwapRequest has a status of:
     *
     * - "incompleted" if the MajorSwapRequest has NOT yet been evaluated by an appropriate User.
     *
     * - "completed" if the MajorSwapRequest has been evaluated by an appropriate User AND the
     * requested major was successfully swapped for the specified student's original major.
     *
     * - "invalidated" if the MajorSwapRequest has been evaluated by an appropriate User BUT there
     * was an error in swapping the requested major for the specified student's original major.
     */
    status: {
      type: String,
      enum: ["incompleted", "completed", "invalidated"],
      required: true,
    },
  },
  { timestamps: true }
);

const MajorSwapRequest = mongoose.Model("MajorSwapRequest", majorSwapRequestSchema);

export default MajorSwapRequest;
