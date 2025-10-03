import mongoose, { Schema } from "mongoose";

const aoiSchema = new Schema({
  name: {
    type: String,
    required: true,
    unique: true,
  },
  associatedMajor: {
    type: Schema.Types.ObjectId,
    ref: "Program",
    required: true,
  },
  department: {
    type: Schema.Types.ObjectId,
    ref: "Department",
    required: true,
  },
});

const AOI = mongoose.Model("AOI", aoiSchema);

export default AOI;
