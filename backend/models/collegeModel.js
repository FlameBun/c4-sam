import mongoose, { Schema } from "mongoose";

const collegeSchema = new Schema({
  name: {
    type: String,
    required: true,
  },
  acronym: {
    type: String,
    required: true,
    unique: true,
  },
});

const College = mongoose.Model("College", collegeSchema);

export default College;
