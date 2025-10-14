import mongoose, { Schema } from "mongoose";
import { termSchema } from "./shared/termSchema.js";

const plannedCourseSchema = new Schema({
  /* Consider adding Course reference here as well */

  subject: {
    type: String,
    required: true,
  },
  courseNum: {
    type: Number,
    required: true,
  },
  workload: {
    type: Number,
    required: true,
  },
});

const plannedTermSchema = new Schema({
  term: {
    type: termSchema,
    required: true,
  },
  workloadLimit: {
    type: Number,
    required: true,
    default: 15, // Subject to change later
  },
  plannedCourses: {
    type: [plannedCourseSchema],
    required: true,
    default: [],
  },
});

const plannedScheduleSchema = new Schema({
  student: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  plannedTerms: {
    type: [plannedTermSchema],
    required: true,
    default: [],
  },
});

const PlannedSchedule = mongoose.model("PlannedSchedule", plannedScheduleSchema);

export default PlannedSchedule;
