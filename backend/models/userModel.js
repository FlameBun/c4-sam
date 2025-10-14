import mongoose, { Schema } from "mongoose";
import { termSchema } from "./shared/termSchema.js";
import { classStandingEnum } from "./shared/classStandingEnum.js";
import { userNameSchema } from "./shared/userNameSchema.js";
import { gradeEnum } from "./shared/gradeEnum.js";

const userSchema = new Schema(
  {
    sbuId: {
      type: Number,
      required: true,
      unique: true,
    },
    name: {
      type: userNameSchema,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
  },
  { discriminatorKey: "role", collection: "users" }
);

const studentSchema = new Schema({
  universityEntry: {
    type: termSchema,
    required: true,
  },
  directAdmit: {
    type: {
      majorName: {
        type: String,
        required: true,
      },
      major: {
        type: Schema.Types.ObjectId,
        ref: "Program",
        default: null, // In case it doesn't yet exist
      },
    },
    default: null,
  },
  collegeAcronym: {
    type: String,
    default: null,
  },
  classStanding: {
    type: String,
    enum: classStandingEnum,
    required: true,
  },
  cumGpa: {
    type: Number,
    required: true,
  },
  cumCredits: {
    type: Number,
    required: true,
  },
  expectedGraduationTerm: {
    type: termSchema,
    required: true,
  },
  actualGraduationTerm: {
    type: termSchema,
    default: null,
  },
  aoi: {
    type: new Schema(
      {
        aoiName: {
          type: String,
          required: true,
        },
        aoiRef: {
          type: Schema.Types.ObjectId,
          ref: "AreaOfInterest",
          default: null, // In case it doesn't yet exist
        },
      },
      { _id: false }
    ),
    default: null,
  },
  majors: {
    type: [
      new Schema(
        {
          majorName: {
            type: String,
            required: true,
          },
          subject: {
            type: String,
            default: null,
          },
          major: {
            type: Schema.Types.ObjectId,
            ref: "Program",
            default: null, // In case it doesn't yet exist
          },
          degreeRequirements: {
            type: new Schema(
              {
                degreeRequirementsRef: {
                  type: {
                    type: Schema.Types.ObjectId,
                    ref: "DegreeRequirements",
                    default: null, // In case they don't yet exist
                  },
                },
                version: {
                  type: termSchema,
                  required: true,
                },
              },
              { _id: false }
            ),
            required: true,
          },
        },
        { _id: false }
      ),
    ],
    required: true,
    default: [],
  },
  minors: {
    type: [
      new Schema(
        {
          minorName: {
            type: String,
            required: true,
          },
          subject: {
            type: String,
            default: null,
          },
          minor: {
            type: Schema.Types.ObjectId,
            ref: "Program",
            default: null, // In case it doesn't yet exist
          },
          degreeRequirements: {
            type: Schema.Types.ObjectId,
            ref: "DegreeRequirements",
            default: null, // In case they don't yet exist
          },
        },
        { _id: false }
      ),
    ],
    required: true,
    default: [],
  },
  plannedMajors: {
    type: [
      new Schema(
        {
          majorName: {
            type: String,
            required: true,
          },
          major: {
            type: Schema.Types.ObjectId,
            ref: "Program",
            required: true,
          },
        },
        { _id: false }
      ),
    ],
    required: true,
    default: [],
  },
  plannedMinors: {
    type: [
      new Schema(
        {
          minorName: {
            type: String,
            required: true,
          },
          minor: {
            type: Schema.Types.ObjectId,
            ref: "Program",
            required: true,
          },
        },
        { _id: false }
      ),
    ],
    required: true,
    default: [],
  },
  classes: {
    type: [
      new Schema(
        {
          class: {
            type: Schema.Types.ObjectId,
            default: null, // In case class doesn't yet exist
          },
          classNum: {
            type: Number,
            required: true,
          },
          subject: {
            type: String,
            required: true,
          },
          courseNum: {
            type: Number,
            required: true,
          },
          section: {
            type: Number,
            required: true,
          },
          term: {
            type: termSchema,
            required: true,
          },
          credits: {
            type: Number,
            required: true,
          },
          gpnc: {
            type: Boolean,
            required: true,
          },
          grade: {
            type: String,
            enum: gradeEnum,
            required: true,
          },
        },
        { _id: false }
      ),
    ],
    required: true,
    default: [],
  },
  shoppingCart: {
    type: [
      {
        type: Schema.Types.ObjectId,
        ref: "Class",
      },
    ],
    required: true,
    default: [],
  },
  auditLogEntries: {
    type: [
      new Schema(
        {
          actor: {
            type: new Schema(
              {
                userRef: {
                  type: Schema.Types.ObjectId,
                  ref: "User",
                  required: true,
                },
                name: {
                  type: userNameSchema,
                  required: true,
                },
                role: {
                  type: String,
                  enum: ["student", "instructor", "academic_advisor", "registrar"],
                  required: true,
                },
              },
              { _id: false }
            ),
            required: true,
          },
          actionType: {
            type: String,
            required: true,
          },
          actionDescription: {
            type: String,
            required: true,
          },
          note: {
            type: String,
            default: null,
          },
        },
        { timestamps: { createdAt: true, updatedAt: false } }
      ),
    ],
    required: true,
    default: [],
  },
});

// Pre-validation middleware for students' number of majors/minors
studentSchema.pre("validate", function (next) {
  if (this.majors.length + this.plannedMajors.length > 2) {
    this.invalidate(
      "majors",
      "Students cannot have more than two total majors (including planned majors)."
    );
  }

  if (this.minors.length + this.plannedMinors.length > 3) {
    this.invalidate(
      "minors",
      "Students cannot have more than three total minors (including planned minors)."
    );
  }

  next();
});

const academicAdvisorSchema = new Schema({
  level: {
    type: String,
    enum: ["department", "college", "university"],
    required: true,
  },
  collegeAcronym: {
    type: String,
  },
  subject: {
    type: String,
  },
});

// Indices for querying general users
userSchema.index({ "name.first": 1 });
userSchema.index({ "name.last": 1 });
userSchema.index({ role: 1 });

// Indices for querying students
userSchema.index({ classStanding: 1 });
userSchema.index({ "expectedGraduationTerm.year": 1, "expectedGraduationTerm.semester": 1 });
userSchema.index({ "majors.majorName": 1 });
userSchema.index({ "minors.minorName": 1 });
userSchema.index({ collegeAcronym: 1, role: 1 });
userSchema.index({ "majors.subject": 1 });

// Indices for querying specific levels of academic advisors
userSchema.index({ role: 1, level: 1, collegeAcronym: 1 });
userSchema.index({ role: 1, level: 1, subject: 1 });

// Enforce partial unique index on instructor name
userSchema.index(
  { "name.first": 1, "name.last": 1 },
  { unique: true, partialFilterExpression: { role: "instructor" } }
);

// Base User model
export const User = mongoose.model("User", userSchema);

// Role-based models derived from User
export const Student = User.discriminator("student", studentSchema);
export const AcademicAdvisor = User.discriminator("academic_advisor", academicAdvisorSchema);
export const Instructor = User.discriminator("instructor", new Schema({}));
export const Registrar = User.discriminator("registrar", new Schema({}));
