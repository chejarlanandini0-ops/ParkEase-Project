
import { Router } from "express";
import crypto from "crypto";
import Razorpay from "razorpay";
import Booking from "../models/Booking.js";
import Vehicle from "../models/Vehicle.js";
import ParkingLot from "../models/ParkingLot.js";
import { protect } from "../middleware/auth.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { calculateAmount } from "../utils/pricing.js";
import { createQrPayload } from "../utils/qr.js";

const router = Router();
const withQrPayload = (booking) => ({
  ...booking.toObject(),
  qrPayload: createQrPayload(booking)
});

router.use(protect);

// Get all bookings
router.get("/", asyncHandler(async (req, res) => {
  const rows = await Booking.find({ user: req.user._id })
    .populate("vehicle lot")
    .sort({ createdAt: -1 });

  res.json(rows.map(withQrPayload));
}));

// Create a booking
router.post("/", asyncHandler(async (req, res) => {
  const { vehicleId, lotId, slotId, startAt, hours } = req.body;

  const vehicle = await Vehicle.findOne({
    _id: vehicleId,
    user: req.user._id
  });

  const lot = await ParkingLot.findById(lotId);

  if (!vehicle || !lot) {
    return res.status(404).json({
      message: "Vehicle or parking lot not found"
    });
  }

  const slot = lot.slots.id(slotId);

  if (
    !slot ||
    slot.status !== "available" ||
    slot.category !== vehicle.category
  ) {
    return res.status(400).json({
      message: "Selected parking slot is not suitable"
    });
  }

  const start = new Date(startAt || Date.now());

  if (Number.isNaN(start.getTime())) {
    return res.status(400).json({
      message: "Invalid start time"
    });
  }

  const duration = Math.min(24, Math.max(1, Number(hours) || 1));

  const end = new Date(start.getTime() + duration * 3600000);

  const overlap = await Booking.findOne({
    lot: lotId,
    slot: slotId,
    status: { $in: ["booked", "active"] },
    startAt: { $lt: end },
    endAt: { $gt: start }
  });

  if (overlap) {
    return res.status(409).json({
      message: "This slot has already been reserved for that time"
    });
  }

  const rate =
    vehicle.category === "two-wheeler"
      ? lot.hourlyRates.twoWheeler
      : vehicle.category === "ev"
      ? lot.hourlyRates.ev
      : lot.hourlyRates.fourWheeler;

  const booking = await Booking.create({
    user: req.user._id,
    vehicle: vehicle._id,
    lot: lot._id,
    slot: slot._id,
    startAt: start,
    endAt: end,
    amount: calculateAmount(rate, duration),
    qrToken: crypto.randomBytes(18).toString("hex"),
    paid: false,
    paymentStatus: "pending"
  });

  req.app.get("io").emit("availability:update", {
    lotId: String(lotId)
  });

  await booking.populate(["vehicle", "lot"]);
  res.status(201).json(withQrPayload(booking));
}));

router.post("/:id/create-order", asyncHandler(async (req, res) => {
  const booking = await Booking.findOne({
    _id: req.params.id,
    user: req.user._id
  });

  if (!booking) {
    return res.status(404).json({
      message: "Booking not found"
    });
  }

  if (booking.status !== "booked") return res.status(400).json({ message: "This booking cannot be paid" });
  if (booking.paid || booking.paymentStatus === "paid") return res.status(400).json({ message: "Payment has already been completed" });
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET)
    return res.status(503).json({ message: "Razorpay is not configured on the server" });

  const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET
  });
  const order = await razorpay.orders.create({
    amount: Math.round(booking.amount * 100),
    currency: "INR",
    receipt: `pe_${booking._id}`
  });
  booking.razorpayOrderId = order.id;
  booking.paymentStatus = "pending";
  await booking.save();
  res.json({ keyId: process.env.RAZORPAY_KEY_ID, order });
}));

router.post("/:id/verify-payment", asyncHandler(async (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature)
    return res.status(400).json({ message: "Payment verification details are required" });
  const booking = await Booking.findOne({ _id: req.params.id, user: req.user._id });
  if (!booking) return res.status(404).json({ message: "Booking not found" });
  if (booking.razorpayOrderId !== razorpay_order_id)
    return res.status(400).json({ message: "Payment order does not match this booking" });

  const expected = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest("hex");
  if (expected.length !== razorpay_signature.length ||
      !crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(razorpay_signature)))
    return res.status(400).json({ message: "Payment signature verification failed" });

  booking.paid = true;
  booking.paymentStatus = "paid";
  booking.paymentMethod = "card";
  booking.paymentId = razorpay_payment_id;
  booking.razorpayPaymentId = razorpay_payment_id;
  booking.razorpaySignature = razorpay_signature;
  await booking.save();
  await booking.populate(["vehicle", "lot"]);
  res.json({ message: "Payment successful", booking: withQrPayload(booking) });
}));

// Cancel booking
router.patch("/:id/cancel", asyncHandler(async (req, res) => {
  const booking = await Booking.findOne({
    _id: req.params.id,
    user: req.user._id
  });

  if (!booking) {
    return res.status(404).json({
      message: "Booking not found"
    });
  }

  if (booking.status !== "booked") {
    return res.status(400).json({
      message: "Only pending bookings can be cancelled"
    });
  }

  if (Date.now() - booking.createdAt.getTime() > 5 * 60 * 1000) {
    return res.status(400).json({
      message: "The five-minute cancellation window has expired"
    });
  }

  booking.status = "cancelled";

  await booking.save();

  req.app.get("io").emit("availability:update", {
    lotId: String(booking.lot)
  });

  res.json(booking);
}));

// Extend booking
router.patch("/:id/extend", asyncHandler(async (req, res) => {
  const booking = await Booking.findOne({
    _id: req.params.id,
    user: req.user._id
  });

  if (!booking) {
    return res.status(404).json({
      message: "Booking not found"
    });
  }

  if (!booking.paid || booking.paymentStatus !== "paid") {
    return res.status(400).json({
      message: "Complete payment before extending booking"
    });
  }

  if (!["booked", "active"].includes(booking.status)) {
    return res.status(400).json({
      message: "Booking cannot be extended"
    });
  }

  const extraHours = Math.min(
    12,
    Math.max(1, Number(req.body.hours) || 1)
  );

  const lot = await ParkingLot.findById(booking.lot);
  const vehicle = await Vehicle.findById(booking.vehicle);

  if (!lot || !vehicle) {
    return res.status(404).json({
      message: "Parking lot or vehicle not found"
    });
  }

  const rate =
    vehicle.category === "two-wheeler"
      ? lot.hourlyRates.twoWheeler
      : vehicle.category === "ev"
      ? lot.hourlyRates.ev
      : lot.hourlyRates.fourWheeler;

  const conflict = await Booking.findOne({
    _id: { $ne: booking._id },
    lot: booking.lot,
    slot: booking.slot,
    status: { $in: ["booked", "active"] },
    startAt: {
      $lt: new Date(
        booking.endAt.getTime() + extraHours * 3600000
      )
    },
    endAt: { $gt: booking.endAt }
  });

  if (conflict) {
    return res.status(409).json({
      message: "The slot is reserved after your current end time"
    });
  }

  booking.endAt = new Date(
    booking.endAt.getTime() + extraHours * 3600000
  );

  booking.amount += calculateAmount(rate, extraHours);

  // Additional amount is pending until separately paid.
  await booking.save();

  res.json(booking);
}));

export default router;