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
  department: {
    type: Schema.Types.ObjectId,
    ref: "Department",
    required: true,
  },
});

programSchema.index({ name: 1, type: 1 }, { unique: true });

const Program = mongoose.Model("Program", programSchema);

export default Program;
