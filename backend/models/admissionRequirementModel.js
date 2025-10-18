import mongoose, { Schema } from "mongoose";
import { termSchema } from "./shared/termSchema.js";

const ProgramSchema = new Schema({
  // e.g., CSE, AMS
  subject: {
    type: String,
    required: true,
  },
  // e.g., Computer Science
  name: { 
    type: String, 
    required: true 
  },
  type: {
    type: String,
    enum: ['MAJOR', 'MINOR'],
    required: true,
  }
}, { _id: false });

const CourseSchema = new Schema({
  subject: { 
    type: String, 
    required: true, 
  },
  courseNum: { 
    type: Number, 
    required: true 
  }
}, { _id: false });

const MinGradeSchema = new Schema({
  letter: { 
    type: String, 
    required: true 
  },
  level: { 
    type: String, 
    enum: ['', '+', '-'],
    required: true 
  }
}, { _id: false });

const CourseRequirementGroupSchema = new Schema({
  minGradeRequired: { 
    type: MinGradeSchema, 
    required: false 
  },
  numCoursesRequired: {
    type: Schema.Types.Mixed,
    validate: {
      validator: v => v === 'all' || Number.isInteger(v),
      message: props => `${props.value} must be integer or 'all'`
    },
    required: false
  },
  courses: { 
    type: [CourseSchema], 
    required: false 
  }
}, { _id: false });

const MinGpaRequirementSchema = new Schema({
  minGpa: { 
    type: Number, 
    required: true 
  },
  courses: { 
    type: [CourseSchema], 
    required: false 
  }
}, { _id: false });

const AdmissionRequirementSchema = new Schema({
  program: { 
    type: ProgramSchema, 
    required: true
  },
  version: {
    type: termSchema, 
    required: true
  },
  minCumGPA: { 
    type: Number, 
    required: false, 
    default: null 
  },
  courseRequirements: { 
    type: [CourseRequirementGroupSchema], 
    required: false, 
    default: [] 
  },
  minGpaRequirement: { 
    type: MinGpaRequirementSchema, 
    required: false, 
    default: null 
  }
}, {
  timestamps: true
});

AdmissionRequirementSchema.index(
  { 'program.subject': 1, 'program.type': 1, 'version.semester': 1, 'version.year': 1 },
  { unique: true }
);

const AdmissionRequirementModel = mongoose.model('AdmissionRequirement', AdmissionRequirementSchema);

export default AdmissionRequirementModel;
