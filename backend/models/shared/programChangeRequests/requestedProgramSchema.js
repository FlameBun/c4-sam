import { Schema } from "mongoose";

export const requestedProgramSchema = new Schema(
  {
    type: {
      type: String,
      enum: ["major", "minor"],
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    subject: {
      type: String,
      required: true,
    },
    ref: {
      type: Schema.Types.ObjectId,
      ref: "Program",
      required: true,
    },
  },
  { _id: false }
);
