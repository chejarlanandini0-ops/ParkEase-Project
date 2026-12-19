import mongoose from "mongoose";

const slotSchema = new mongoose.Schema({
  number: { type: String, required: true },
  category: { type: String, enum: ["two-wheeler", "four-wheeler", "ev"], required: true },
  status: { type: String, enum: ["available", "maintenance"], default: "available" }
}, { _id: true });

const parkingLotSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  address: { type: String, required: true, trim: true },
  description: { type: String, default: "" },
  latitude: Number,
  longitude: Number,
  evCharging: { type: Boolean, default: false },
  facilities: [{ type: String, trim: true }],
  images: [{ type: String, trim: true }],
  hourlyRates: {
    twoWheeler: { type: Number, default: 20 },
    fourWheeler: { type: Number, default: 40 },
    ev: { type: Number, default: 50 }
  },
  slots: [slotSchema],
  active: { type: Boolean, default: true }
}, { timestamps: true });

export default mongoose.model("ParkingLot", parkingLotSchema);
