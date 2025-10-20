import mongoose, { Schema } from "mongoose";
import { termSchema } from "./shared/termSchema";

const courseSubschema = new Schema(
  {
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

// Base schema for all requirement types (for the "requirements" field in DegreeRequirements)
const baseRequirementSchema = new Schema(
  {
    type: {
      type: String,
      required: true,
      enum: ["courseSet", "courseSetCollection", "courseCreditFulfillment"],
    },
  },
  { discriminatorKey: "type", _id: false }
);

const courseSetSchema = new Schema({
  name: {
    type: String,
    required: true,
  },
  // Number of courses required to fulfill in "courses" array or in the range of "courseNumRanges";
  // -1 if all courses are required.
  numCoursesRequired: {
    type: Number,
    required: true,
  },
  courses: {
    type: [courseSubschema],
    required: true,
  },
  courseNumRanges: {
    type: [new Schema({})],
    required: true,
  },
  excludedCourses: {
    type: [courseSubschema],
    required: true,
    default: [],
  },
});

// Represents a collection of course sets
const courseSetCollectionSchema = new Schema({
  name: {
    type: String,
    required: true,
  },
  // Number of courseSets required to fulfill; -1 if all courseSets are required.
  numCourseSetsRequired: {
    type: Number,
    required: true,
  },
  courseSets: {
    type: [courseSetSchema],
    required: true,
  },
});

// Degree requirements; also can be considered Program requirements
const degreeRequirementsSchema = new Schema(
  {
    type: {
      type: String,
      enum: ["major", "minor"],
      required: true,
    },
    version: {
      type: termSchema,
      required: true,
    },
    // Minimum number of credits required to fulfill Program requirements; sometimes, it is not specified.
    minCredits: {
      type: Number,
      default: null,
    },
    requirements: {
      type: [baseRequirementSchema],
      required: true,
    },
  },
  { discriminatorKey: "type", collection: "degreeRequirements" }
);

degreeRequirementsSchema.path("requirements").discriminator("courseSet", courseSetSchema);

degreeRequirementsSchema
  .path("requirements")
  .discriminator("courseSetCollection", courseSetCollectionSchema);

export const DegreeRequirements = mongoose.model("DegreeRequirements", degreeRequirementsSchema);

export const MajorRequirements = DegreeRequirements.discriminator(
  "major",
  new Schema({
    major: {
      type: Schema.Types.ObjectId,
      ref: "Program",
      required: true,
    },
    // Some majors (e.g., BIO) require a minor.
    minorRequired: {
      type: Boolean,
      default: null,
    },
    // If a minor is required, the college the minor must be in may be specified as well.
    minorCollege: {
      type: String,
      default: null,
    },
  })
);

export const MinorRequirements = DegreeRequirements.discriminator(
  "minor",
  new Schema({
    minor: {
      type: Schema.Types.ObjectId,
      ref: "Program",
      required: true,
    },
  })
);
