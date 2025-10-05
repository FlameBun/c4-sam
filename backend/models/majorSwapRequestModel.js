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
     * A MajorSwapRequest has a status of:
     *
     * - "pending" if the MajorSwapRequest has NOT yet been evaluated by an appropriate User.
     *
     * - "completed" if the MajorSwapRequest has been evaluated by an appropriate User AND the
     * requested major was successfully swapped for the specified student's original major.
     *
     * - "invalidated" if the MajorSwapRequest has been evaluated by an appropriate User BUT there
     * was an error in swapping the requested major for the specified student's original major.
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
majorSwapRequestSchema.index({ "requestingStudent.ref": 1 });

// Index for querying evaluated/unevaluated requests
programDeclarationRequestSchema.index({
  accepted: 1,
  "requestedMajor.subject": 1,
  requestToTransferIntoCeas: 1,
  createdAt: 1,
});

const MajorSwapRequest = mongoose.Model("MajorSwapRequest", majorSwapRequestSchema);

export default MajorSwapRequest;
