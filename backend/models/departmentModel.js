import mongoose, { Schema } from "mongoose";

const departmentSchema = new Schema({
  name: {
    type: String,
    required: true,
  },
  acronym: {
    type: String,
    required: true,
    unique: true,
  },
  college: {
    type: Schema.Types.ObjectId,
    ref: "College",
    required: true,
  },
});

const Department = mongoose.Model("Department", departmentSchema);

export default Department;
