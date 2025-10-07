import mongoose, { Schema } from "mongoose";

const associatedMajorSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
    },
    majorRef: {
      type: Schema.Types.ObjectId,
      ref: "Program",
      required: true,
      unique: true,
    },
  },
  { _id: false }
);

const areaOfInterestSchema = new Schema({
  associatedMajor: {
    type: associatedMajorSchema,
    required: true,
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

const AreaOfInterest = mongoose.model("AreaOfInterest", areaOfInterestSchema);

export default AreaOfInterest;
