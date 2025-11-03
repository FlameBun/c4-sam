import mongoose, { Schema } from "mongoose";
import { termSchema } from "./shared/termSchema.js";
import { courseSubschema } from "./shared/courseSubschema.js";

/**
 * Only letters grades or "S".
 */
export const applicableMinGrades = [
  "A",
  "A-",
  "B+",
  "B",
  "B-",
  "C+",
  "C",
  "C-",
  "D+",
  "D",
  "F",
  "S",
];

/**
 * Unlike courseSubschema, courseWithGradeSubschema specifies the minimum grade that must be met for
 * the course.
 */
const courseWithGradeSubschema = new Schema(
  {
    subject: {
      type: String,
      required: true,
    },
    courseNum: {
      type: Number,
      required: true,
    },
    minGradeRequired: {
      type: String,
      enum: applicableMinGrades,
      required: true,
      default: "C",
    },
  },
  { _id: false }
);

// While not explicitly included, minimum grade required is a C for any course in a course range
// for requirements of type courseSet and courseSetCreditFulfillment.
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

/**
 * A regular courseSet; specifies the number of courses required to be completed among a given set
 * of courses.
 *
 * NOTE: `courses` and `courseRanges` are expected to be disjoint, meaning they have no course
 * in common.
 */
const courseSetSchema = new Schema({
  name: {
    type: String,
    required: true,
  },
  /**
   * Minimum number of courses required in `courses` or `courseRanges`; -1 if all courses are
   * required in "courses".
   *
   * If `numCoursesRequired` === -1, `courseRanges` and `excludedCourses` should be empty.
   */
  numCoursesRequired: {
    type: Number,
    required: true,
  },
  courses: {
    type: [courseWithGradeSubschema],
    required: true,
    default: [],
  },
  courseRanges: {
    type: [courseRangeSubschema],
    required: true,
    default: [],
  },
  // Courses that cannot be used to satisfy this courseSet
  excludedCourses: {
    type: [courseSubschema],
    required: true,
    default: [],
  },
});

/**
 * Specifies the number of credits required to be fulfilled among a given set of courses.
 *
 * NOTE: `courses` and `courseRanges` are expected to be disjoint, meaning they have no course
 * in common.
 */
const courseSetCreditFulfillmentSchema = new Schema({
  name: {
    type: String,
    required: true,
  },
  // Minimum number of credits required among the courses in `courses` and `courseRanges`.
  numCreditsRequired: {
    type: Number,
    required: true,
  },
  courses: {
    type: [courseWithGradeSubschema],
    required: true,
    default: [],
  },
  courseRanges: {
    type: [courseRangeSubschema],
    required: true,
    default: [],
  },
  /**
   * Specifies particular courses that can be used to satisfy this courseSetCreditFulfillment but
   * with a credit limit.
   *
   * The courses in `courseExceptionSets` are expected to overlap with the courses in `courseRanges`
   * but be disjoint from the courses in `courses`. The `minGradeRequired` for the courses in
   * `courseExceptionSets` is evaluated over the `minGradeRequired` for the courses in
   * `courseRanges`.
   */
  courseExceptionSets: {
    type: [
      new Schema(
        {
          /**
           * Maximum number of credits that can be used among the specified courses to satisfy this
           * courseSetCreditFulfillment.
           */
          maxCredits: {
            type: Number,
            required: true,
          },
          courses: {
            type: [courseWithGradeSubschema],
            required: true,
          },
        },
        { _id: false }
      ),
    ],
    required: true,
    default: [],
  },
  // Courses that cannot be used to satisfy this courseSetCreditFulfillment
  excludedCourses: {
    type: [courseSubschema],
    required: true,
    default: [],
  },
});

/**
 * Specifies the minimum GPA required to be fulfilled among all attempts of a given set of courses.
 *
 * NOTE: `courses` and `courseRanges` are expected to be disjoint, meaning they have no course
 * in common.
 */
const courseSetGpaFulfillmentSchema = new Schema({
  name: {
    type: String,
    required: true,
  },
  // Minimum GPA required among the courses in `courses` and `courseRanges`.
  minGpaRequired: {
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
  // Courses that cannot be used to satisfy this courseSetGpaFulfillment
  excludedCourses: {
    type: [courseSubschema],
    required: true,
    default: [],
  },
});

/**
 * A collection of course sets of any type (e.g., `courseSet`, `courseSetCreditFulfillment`,
 * `courseSetGpaFulfillment`).
 */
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
    type: [
      new Schema(
        {
          type: {
            type: String,
            required: true,
            enum: ["courseSet", "courseSetCreditFulfillment", "courseSetGpaFulfillment"],
          },
        },
        { discriminatorKey: "type", _id: false }
      ),
    ],
    required: true,
  },
});

/**
 * A collection of courseSetCollections (only used for PSY major requirements, so far).
 */
const courseSetCollectionGroupSchema = new Schema({
  name: {
    type: String,
    required: true,
  },
  // Number of courseSetCollections required to fulfill; -1 if all courseSetCollections are required.
  numCourseSetCollectionsRequired: {
    type: Number,
    required: true,
  },
  courseSetCollections: {
    type: [courseSetCollectionSchema],
    required: true,
  },
});

// Embedded discriminators for courseSetCollectionSchema
courseSetCollectionSchema.path("courseSets").discriminator("courseSet", courseSetSchema);
courseSetCollectionSchema
  .path("courseSets")
  .discriminator("courseSetCreditFulfillment", courseSetCreditFulfillmentSchema);
courseSetCollectionSchema
  .path("courseSets")
  .discriminator("courseSetGpaFulfillment", courseSetGpaFulfillmentSchema);

// Degree requirements; also can be considered Program requirements
const degreeRequirementsSchema = new Schema(
  {
    // DO NOT NEED TO SPECIFY TYPE; if using MajorDegreeRequirements/MinorDegreeRequirements model,
    // appropriate type is set automatically.
    type: {
      type: String,
      enum: ["majorDegreeRequirements", "minorDegreeRequirements"],
      required: true,
    },
    version: {
      type: termSchema,
      required: true,
    },
    // Minimum number of credits required to fulfill Program requirements; sometimes, it is not
    // specified.
    minCredits: {
      type: Number,
      default: null,
    },
    requirements: {
      type: [
        new Schema(
          {
            type: {
              type: String,
              required: true,
              enum: [
                "courseSet",
                "courseSetCreditFulfillment",
                "courseSetGpaFulfillment",
                "courseSetCollection",
                "courseSetCollectionGroup",
              ],
            },
            /**
             * `courseReuseEnabled` is true only if this requirement is allowed to be satisfied
             * using any of the student's courses, including courses that may have been used to
             * satisfy previous top-level requirements in `requirements`.
             *
             * NOTE: A requirement of any type can have this field, but they must be a top-level
             * requirement, not one that is nested.
             */
            courseReuseEnabled: {
              type: Boolean,
              required: true,
              default: false,
            },
          },
          { discriminatorKey: "type", _id: false }
        ),
      ],
      required: true,
    },
  },
  { discriminatorKey: "type", collection: "degreerequirements" }
);

// Embedded discriminators for degreeRequirementsSchema
degreeRequirementsSchema.path("requirements").discriminator("courseSet", courseSetSchema);
degreeRequirementsSchema
  .path("requirements")
  .discriminator("courseSetCreditFulfillment", courseSetCreditFulfillmentSchema);
degreeRequirementsSchema
  .path("requirements")
  .discriminator("courseSetGpaFulfillment", courseSetGpaFulfillmentSchema);
degreeRequirementsSchema
  .path("requirements")
  .discriminator("courseSetCollection", courseSetCollectionSchema);
degreeRequirementsSchema
  .path("requirements")
  .discriminator("courseSetCollectionGroup", courseSetCollectionGroupSchema);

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
