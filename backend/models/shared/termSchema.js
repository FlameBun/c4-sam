import { Schema } from "mongoose";

// Order of semesters in a year
const semesterMap = {
  winter: 1,
  spring: 2,
  summer_i: 3,
  summer_ii: 4,
  fall: 5,
};

export const termSchema = new Schema(
  {
    semester: {
      type: String,
      enum: ["winter", "spring", "summer_i", "summer_ii", "fall"],
      required: true,
    },
    semesterOrder: {
      type: Number,
      enum: [1, 2, 3, 4, 5],
      required: true,
    },
    year: {
      type: Number,
      required: true,
    },
  },
  { _id: false }
);

/**
 * Setting the semester automatically sets the appropriate semesterOrder; therefore, it is never
 * necessary to explicitly set the semesterOrder when creating a MongoDB document.
 */
termSchema.pre("validate", function (next) {
  if (this.semester) {
    this.semesterOrder = semesterMap[this.semester];
  }
  next();
});
