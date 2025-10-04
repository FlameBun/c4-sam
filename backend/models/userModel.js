import mongoose, { Schema } from "mongoose";
import { termSchema } from "./shared/termSchema";
import { classStandingEnum } from "./shared/classStandingEnum";

const userSchema = new Schema(
  {
    /**
     * Unique identifier for a Google authenticated user.
     */
    sub: {
      type: String,
      required: true,
      unique: true,
    },
    sbuId: {
      type: Number,
      required: true,
      unique: true,
    },
    name: {
      first: {
        type: String,
        required: true,
      },
      middle: {
        type: String,
      },
      last: {
        type: String,
        required: true,
      },
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
  },
  { discriminatorKey: "role", collection: "users" }
);

// Base User model
export const User = mongoose.Model("User", userSchema);

const studentSchema = new Schema({
  universityEntry: {
    type: termSchema,
    required: true,
  },
  directAdmit: {
    type: Schema.Types.ObjectId,
    ref: "Program",
    default: null,
  },
  collegeAcronym: {
    type: String,
    default: null,
  },
  subject: {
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
  aoi: {
    type: Schema.Types.ObjectId,
    ref: "AreaOfInterest",
    default: null,
  },
  majors: {
    type: [
      {
        name: {
          type: String,
          required: true,
        },
        major: {
          type: Schema.Types.ObjectId,
          ref: "Program",
          required: true,
        },
        degreeRequirements: {
          type: Schema.Types.ObjectId,
          ref: "DegreeRequirements",
          required: true,
        },
      },
    ],
    required: true,
    default: [],
  },
  minors: {
    type: [
      {
        name: {
          type: String,
          required: true,
        },
        minor: {
          type: Schema.Types.ObjectId,
          ref: "Program",
          required: true,
        },
        degreeRequirements: {
          type: Schema.Types.ObjectId,
          ref: "DegreeRequirements",
          required: true,
        },
      },
    ],
    required: true,
    default: [],
  },
  plannedMajors: {
    type: [
      {
        name: {
          type: String,
          required: true,
        },
        major: {
          type: Schema.Types.ObjectId,
          ref: "Program",
          required: true,
        },
      },
    ],
    required: true,
    default: [],
  },
  plannedMinors: {
    type: [
      {
        name: {
          type: String,
          required: true,
        },
        minor: {
          type: Schema.Types.ObjectId,
          ref: "Program",
          required: true,
        },
      },
    ],
    required: true,
    default: [],
  },
});

// Role-based models derived from User
export const Student = User.discriminator("student", studentSchema);
