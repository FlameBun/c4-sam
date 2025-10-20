import mongoose, { Schema } from "mongoose";
import { termSchema } from "./shared/termSchema.js";

const CourseSchema = new Schema(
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

const CourseRequirementGroupSchema = new Schema(
  {
    minGradeRequired: {
      type: String,
      enum: ["A", "A-", "B+", "B", "B-", "C+", "C", "C-", "D+", "D", "D-", "F"],
      default: null,
    },
    // Number of courses required in "courses"; -1 if all courses are required.
    numCoursesRequired: {
      type: Number,
      required: true,
    },
    courses: {
      type: [CourseSchema],
      required: true,
    },
  },
  { _id: false }
);

const MinGpaRequirementSchema = new Schema(
  {
    minGpa: {
      type: Number,
      required: true,
    },
    courses: {
      type: [CourseSchema],
      required: true,
    },
  },
  { _id: false }
);

const AdmissionRequirementsSchema = new Schema(
  {
    version: {
      type: termSchema,
      required: true,
    },
    minCumGpa: {
      type: Number,
      default: null,
    },
    courseRequirements: {
      type: [CourseRequirementGroupSchema],
      required: true,
      default: [],
    },
    minGpaRequirement: {
      type: MinGpaRequirementSchema,
      default: null,
    },
  },
  { discriminatorKey: "type", collection: "admissionrequirements" }
);

export const AdmissionRequirements = mongoose.model(
  "AdmissionRequirements",
  AdmissionRequirementsSchema
);

export const MajorAdmissionRequirements = AdmissionRequirements.discriminator(
  "majorAdmissionRequirements",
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
    },
    { _id: false }
  )
);

MajorAdmissionRequirements.schema.index(
  {
    "major.majorName": 1,
    "major.degree": 1,
    "version.year": 1,
    "version.semester": 1,
  },
  { unique: true, partialFilterExpression: { type: "majorAdmissionRequirements" } }
);

export const MinorAdmissionRequirements = AdmissionRequirements.discriminator(
  "minorAdmissionRequirements",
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

MinorAdmissionRequirements.schema.index(
  {
    "minor.minorName": 1,
    "version.year": 1,
    "version.semester": 1,
  },
  { unique: true, partialFilterExpression: { type: "minorAdmissionRequirements" } }
);
