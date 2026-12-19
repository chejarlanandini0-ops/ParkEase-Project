import mongoose from "mongoose";

const vehicleSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  nickname: { type: String, trim: true, default: "" },
  registrationNumber: { type: String, required: true, uppercase: true, trim: true },
  category: { type: String, enum: ["two-wheeler", "four-wheeler", "ev"], required: true },
  model: { type: String, default: "" }
}, { timestamps: true });

vehicleSchema.index({ user: 1, registrationNumber: 1 }, { unique: true });
export default mongoose.model("Vehicle", vehicleSchema);
