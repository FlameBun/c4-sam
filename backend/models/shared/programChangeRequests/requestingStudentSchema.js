import { Schema } from "mongoose";
import { userNameSchema } from "../userNameSchema";

export const requestingStudentSchema = new Schema(
  {
    ref: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    sbuId: {
      type: Number,
      required: true,
    },
    email: {
      type: String,
      required: true,
    },
    name: {
      type: userNameSchema,
      required: true,
    },
  },
  { _id: false }
);
