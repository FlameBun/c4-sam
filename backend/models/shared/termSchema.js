import { Schema } from "mongoose";

// Order of semesters in a year
export const semesterToOrderMap = {
  Winter: 1,
  Spring: 2,
  SummerI: 3,
  SummerII: 4,
  Fall: 5,
};

export const termSchema = new Schema(
  {
    semester: {
      type: String,
      enum: ["Winter", "Spring", "SummerI", "SummerII", "Fall"],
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
    this.semesterOrder = semesterToOrderMap[this.semester];
  }
  next();
});
