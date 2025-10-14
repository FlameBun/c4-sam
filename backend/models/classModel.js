import mongoose, { Schema } from "mongoose";
import { termSchema } from "./shared/termSchema.js";
import { userNameSchema } from "./shared/userNameSchema.js";
import { gradeEnum } from "./shared/gradeEnum.js";

const courseSubschema = new Schema(
  {
    /* Consider whether to add Course reference */
    subject: {
      type: String,
      required: true,
    },
    courseNum: {
      type: Number,
      required: true,
    },
  },
  { _id: false }
);

const instructorSubschema = new Schema(
  {
    /* Consider whether to add Instructor reference */
    sbuId: {
      type: Number,
      required: true,
    },
    // Instructors are uniquely identified by their name
    name: {
      type: userNameSchema,
      required: true,
    },
  },
  { _id: false }
);

const enrolledStudentSchema = new Schema(
  {
    student: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    sbuId: {
      type: Number,
      required: true,
    },
    name: {
      type: userNameSchema,
      required: true,
    },
    /**
     * majors is a String because it's just for display purposes when viewing class rosters.
     */
    majors: {
      type: String,
      required: true,
    },
    grade: {
      type: String,
      enum: gradeEnum,
      default: null,
    },
    creditsRewarded: {
      type: Number,
      default: null,
    },
  },
  { _id: false }
);

const waitlistedStudentSchema = new Schema(
  {
    student: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    sbuId: {
      type: Number,
      required: true,
    },
    name: {
      type: userNameSchema,
      required: true,
    },
    /**
     * majors is a String because it's just for display purposes when viewing class rosters.
     */
    majors: {
      type: String,
      required: true,
    },
  },
  { _id: false }
);

const locationSchema = new Schema(
  {
    room: {
      type: String,
      required: true,
    },
    building: {
      type: String,
      required: true,
    },
  },
  { _id: false }
);

const classSchema = new Schema({
  // First, try to find the course information in the term this Class is offered in. If SAM needs
  // course information for a term whose course catalog has not been scraped, SAM uses the
  // information from the nearest term for which a course catalog is available.
  course: {
    type: courseSubschema,
    required: true,
  },
  term: {
    type: termSchema,
    required: true,
  },
  classNum: {
    type: Number,
    default: null, // Some classes on the class schedule PDF do not have a written class number
  },
  component: {
    type: String,
    required: true,
  },
  section: {
    type: String,
    required: true,
  },
  /**
   * It might be worthwhile to convert the "days" field into an array field, if useful.
   */
  days: {
    type: String,
    required: true,
  },
  startTime: {
    type: String,
    required: true,
  },
  endTime: {
    type: String,
    required: true,
  },
  startDate: {
    type: Date,
    required: true,
  },
  endDate: {
    type: Date,
    required: true,
  },
  building: {
    type: String,
    required: true,
  },
  location: {
    type: locationSchema,
    required: true,
  },
  instructors: {
    type: [instructorSubschema],
    required: true,
    default: [],
  },
  enrolledStudents: {
    type: [enrolledStudentSchema],
    required: true,
    default: [],
  },
  enrolledCapacity: {
    type: Number,
    required: true,
  },
  waitlist: {
    type: [waitlistedStudentSchema],
    required: true,
    default: [],
  },
  waitlistCapacity: {
    type: Number,
    required: true,
  },
});

// Index for querying for classes in class search
classSchema.index({ "course.subject": 1, "term.year": 1, "term.semester": 1 });

// Indices for querying an instructor's and student's classes respectively
classSchema.index({ "instructors.instructor": 1 });
classSchema.index({ "enrolledStudents.student": 1 });
classSchema.index({ "waitlist.student": 1 });

const ClassModel = mongoose.model("Class", classSchema);

export default ClassModel;
