import mongoose, { Schema } from "mongoose";

const areaOfInterestSchema = new Schema({
  associatedMajor: {
    name: {
      type: String,
      required: true,
      unique: true,
    },
    ref: {
      type: Schema.Types.ObjectId,
      ref: "Program",
      required: true,
      unique: true,
    },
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

const AreaOfInterest = mongoose.Model("AreaOfInterest", areaOfInterestSchema);

export default AreaOfInterest;
