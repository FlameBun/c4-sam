import mongoose, { Schema } from "mongoose";
import { courseSubschema } from "./shared/courseSubschema.js";
import { userNameSchema } from "./shared/userNameSchema.js";

const degreeRequirementWaiverSchema = new Schema(
  {
    /**
     * Student whose degree requirements are being waived.
     */
    student: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    /**
     * Registrar who created the waiver.
     */
    registrar: {
      type: new Schema({
        ref: {
          type: Schema.Types.ObjectId,
          ref: "User",
          required: true,
        },
        name: {
          type: userNameSchema,
          required: true,
        },
      }),
      required: true,
    },
    waivedCourse: {
      type: courseSubschema,
      required: true,
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

degreeRequirementWaiverSchema.index({ student: 1 });

export const DegreeRequirementWaiver = mongoose.model(
  "DegreeRequirementWaiver",
  degreeRequirementWaiverSchema
);
