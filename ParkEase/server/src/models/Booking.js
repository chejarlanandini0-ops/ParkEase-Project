
import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },

  vehicle: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Vehicle",
    required: true
  },

  lot: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "ParkingLot",
    required: true
  },

  slot: {
    type: mongoose.Schema.Types.ObjectId,
    required: true
  },

  startAt: {
    type: Date,
    required: true
  },

  endAt: {
    type: Date,
    required: true
  },

  amount: {
    type: Number,
    required: true
  },

  status: {
    type: String,
    enum: ["booked", "active", "completed", "cancelled"],
    default: "booked"
  },

  qrToken: {
    type: String,
    required: true,
    unique: true
  },

  checkedInAt: Date,
  checkedOutAt: Date,

  // Payment details
  paid: {
    type: Boolean,
    default: false
  },

  paymentStatus: {
    type: String,
    enum: ["pending", "paid", "failed"],
    default: "pending"
  },

  paymentMethod: {
    type: String,
    enum: ["upi", "card", "cash"],
    default: null
  },

  paymentId: {
    type: String,
    default: null
  },

  razorpayOrderId: {
    type: String,
    default: null
  },

  razorpayPaymentId: {
    type: String,
    default: null
  },

  razorpaySignature: {
    type: String,
    default: null
  }

}, { timestamps: true });

export default mongoose.model("Booking", bookingSchema);
