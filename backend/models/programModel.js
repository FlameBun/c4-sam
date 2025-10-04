import mongoose, { Schema } from "mongoose";

const programSchema = new Schema({
  name: {
    type: String,
    required: true,
  },
  type: {
    type: String,
    enum: ["major", "minor"],
    required: true,
    index: true,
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

programSchema.index({ name: 1, type: 1 }, { unique: true });

const Program = mongoose.Model("Program", programSchema);

export default Program;
