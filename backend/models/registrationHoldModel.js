import mongoose, { Schema } from "mongoose";

const registrationHoldSchema = new Schema({
  /**
   * Student who the registration hold was applied to.
   */
  blockedStudent: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  /**
   * Advising holds are placed by academic advisors, and financial holds are placed by registrars.
   */
  type: {
    type: String,
    enum: ["advising", "financial"],
    required: true,
  },
  /**
   * The academic advisor or registrar who placed the registration hold.
   */
  placedBy: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
});

registrationHoldSchema.index({ blockedStudent: 1 });

const RegistrationHold = mongoose.model("RegistrationHold", registrationHoldSchema);

export default RegistrationHold;
