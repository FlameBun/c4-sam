import mongoose, { Schema } from "mongoose";
import { termSchema } from "./shared/termSchema.js";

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

const courseRangeSubschema = new Schema(
  {
    subject: {
      type: String,
      required: true,
    },
    courseNumRange: {
      type: [Number, Number],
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

// Represents a set of courses to be fulfilled/partially fulfilled
const courseSetSchema = new Schema({
  name: {
    type: String,
    required: true,
  },
  // Number of courses required to fulfill in "courses" array or "courseRanges";
  // -1 if all courses are required in both "courses" and "courseRanges".
  numCoursesRequired: {
    type: Number,
    required: true,
  },
  courses: {
    type: [courseSubschema],
    required: true,
    default: [],
  },
  courseRanges: {
    type: [courseRangeSubschema],
    required: true,
    default: [],
  },
  // Courses that cannot satisfy this courseSet
  excludedCourses: {
    type: [courseSubschema],
    required: true,
    default: [],
  },
});

// Represents a collection of courseSets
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

const courseCreditFulfillmentSchema = new Schema({
  name: {
    type: String,
    required: true,
  },
  // Minimum number of credits required in "courses" and "courseRanges"
  numCreditsRequired: {
    type: Number,
    required: true,
  },
  courses: {
    type: [courseSubschema],
    required: true,
    default: [],
  },
  courseRanges: {
    type: [courseRangeSubschema],
    required: true,
    default: [],
  },
  // Courses that cannot satisfy this courseCreditFulfillment
  excludedCourses: {
    type: [courseSubschema],
    required: true,
    default: [],
  },
});

// Degree requirements; also can be considered Program requirements
const degreeRequirementsSchema = new Schema(
  {
    // DO NOT NEED TO SPECIFY TYPE; if using MajorDegreeRequirements/MinorDegreeRequirements model, appropriate
    // type is set automatically.
    type: {
      type: String,
      enum: ["majorDegreeRequirements", "minorDegreeRequirements"],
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
  { discriminatorKey: "type", collection: "degreerequirements" }
);

// Embedded discriminators
degreeRequirementsSchema.path("requirements").discriminator("courseSet", courseSetSchema);
degreeRequirementsSchema
  .path("requirements")
  .discriminator("courseSetCollection", courseSetCollectionSchema);
degreeRequirementsSchema
  .path("requirements")
  .discriminator("courseCreditFulfillment", courseCreditFulfillmentSchema);

// Indexes
degreeRequirementsSchema.index({ "major.majorRef": 1 });
degreeRequirementsSchema.index({ "minor.minorRef": 1 });

export const DegreeRequirements = mongoose.model("DegreeRequirements", degreeRequirementsSchema);

export const MajorDegreeRequirements = DegreeRequirements.discriminator(
  "majorDegreeRequirements",
  new Schema(
    {
      major: {
        type: new Schema(
          {
            majorName: {
              type: String,
              required: true,
            },
            degree: {
              type: String,
              required: true,
            },
            majorRef: {
              type: Schema.Types.ObjectId,
              ref: "Program",
              required: true,
            },
          },
          { _id: false }
        ),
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
    },
    { _id: false }
  )
);

MajorDegreeRequirements.schema.index(
  {
    "major.majorName": 1,
    "major.degree": 1,
    "version.year": 1,
    "version.semester": 1,
  },
  { unique: true, partialFilterExpression: { type: "majorDegreeRequirements" } }
);

export const MinorDegreeRequirements = DegreeRequirements.discriminator(
  "minorDegreeRequirements",
  new Schema(
    {
      minor: {
        type: new Schema(
          {
            minorName: {
              type: String,
              required: true,
            },
            minorRef: {
              type: Schema.Types.ObjectId,
              ref: "Program",
              required: true,
            },
          },
          { _id: false }
        ),
        required: true,
      },
    },
    { _id: false }
  )
);

MinorDegreeRequirements.schema.index(
  {
    "minor.minorName": 1,
    "version.year": 1,
    "version.semester": 1,
  },
  { unique: true, partialFilterExpression: { type: "minorDegreeRequirements" } }
);
