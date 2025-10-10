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
  },
  restricted: {
    type: Boolean,
    required: true,
  },
  collegeAcronym: {
    type: String,
    required: true,
  },
  subject: {
    type: String,
    required: true,
    unique: true, // Subjects seem to have a 1-1 correspondence with majors/minors, based on users1.yaml
  },
});

programSchema.index({ name: 1, type: 1 }, { unique: true });
programSchema.index({ type: 1 });

const Program = mongoose.model("Program", programSchema);

export default Program;
