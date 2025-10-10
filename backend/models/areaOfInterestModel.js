import mongoose, { Schema } from "mongoose";

const areaOfInterestSchema = new Schema({
  name: {
    type: String,
    required: true,
    unique: true,
  },
  associatedMajor: {
    type: Schema.Types.ObjectId,
    ref: "Program",
    required: true,
    unique: true,
  },
  collegeAcronym: {
    type: String,
    required: true,
  },
  subject: {
    type: String,
    required: true,
    unique: true, // Subjects seem to have a 1-1 correspondence with AOIs, based on users1.yaml
  },
});

const AreaOfInterest = mongoose.model("AreaOfInterest", areaOfInterestSchema);

export default AreaOfInterest;
