import mongoose, { Schema } from "mongoose";

const programSchema = new Schema({
  // name/subject
  name: {
    type: String,
    required: true,
  },
  type: {
    type: String,
    enum: ["major", "minor"],
    required: true,
  },
  restricted: {
    type: Boolean,
    required: true,
  },
  degree: {
    type: String,
    default: null, // Not applicable to minors
  },
  collegeAcronym: {
    type: String,
    required: true,
  },
  subject: {
    type: String,
    required: true,
  },
});

programSchema.index({ name: 1, degree: 1, type: 1 }, { unique: true });
programSchema.index({ type: 1 });

const Program = mongoose.model("Program", programSchema);

export default Program;
