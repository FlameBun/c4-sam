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
  college: {
    type: new Schema(
      {
        ref: {
          type: Schema.Types.ObjectId,
          ref: "College",
          required: true,
        },
        name: {
          type: String,
          required: true,
        },
        acronym: {
          type: String,
          required: true,
        },
      },
      { _id: false }
    ),
    default: null,
  },
  department: {
    type: new Schema(
      {
        ref: {
          type: Schema.Types.ObjectId,
          ref: "Department",
          required: true,
        },
        name: {
          type: String,
          required: true,
        },
        acronym: {
          type: String,
          required: true,
        },
      },
      { _id: false }
    ),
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
    ref: "AOI",
    default: null,
  },
});

// Role-based models derived from User
export const Student = User.discriminator("student", studentSchema);
