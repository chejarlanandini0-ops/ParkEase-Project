import { Router } from "express";
import ParkingLot from "../models/ParkingLot.js";
import Booking from "../models/Booking.js";
import User from "../models/User.js";
import { protect, adminOnly } from "../middleware/auth.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { verifyQrPayload } from "../utils/qr.js";

const router = Router();
router.use(protect, adminOnly);

router.get("/stats", asyncHandler(async (req, res) => {
  const bookings = await Booking.find();
  const lots = await ParkingLot.find();
  const users = await User.countDocuments();
  const revenue = bookings.filter(b => b.paymentStatus === "paid").reduce((sum, b) => sum + b.amount, 0);
  const totalSlots = lots.reduce((sum, l) => sum + l.slots.length, 0);
  const activeBookings = bookings.filter(b => ["booked", "active"].includes(b.status)).length;
  const cancelledBookings = bookings.filter(b => b.status === "cancelled").length;
  const occupied = activeBookings;
  res.json({
    users,
    lots: lots.length,
    slots: totalSlots,
    bookings: bookings.length,
    activeBookings,
    cancelledBookings,
    revenue,
    totalSlots,
    occupied,
    occupancy: totalSlots ? Math.round(occupied / totalSlots * 100) : 0
  });
}));

router.get("/analytics", asyncHandler(async (req, res) => {
  const [daily, monthly, popular, lots] = await Promise.all([
    Booking.aggregate([
      { $match: { status: { $ne: "cancelled" } } },
      { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, bookings: { $sum: 1 }, revenue: { $sum: "$amount" } } },
      { $sort: { _id: 1 } },
      { $limit: 30 }
    ]),
    Booking.aggregate([
      { $match: { status: { $ne: "cancelled" } } },
      { $group: { _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } }, bookings: { $sum: 1 }, revenue: { $sum: "$amount" } } },
      { $sort: { _id: 1 } },
      { $limit: 12 }
    ]),
    Booking.aggregate([
      { $match: { status: { $ne: "cancelled" } } },
      { $group: { _id: "$lot", bookings: { $sum: 1 } } },
      { $sort: { bookings: -1 } },
      { $limit: 5 }
    ]),
    ParkingLot.find().select("name slots")
  ]);
  const lotMap = new Map(lots.map(lot => [String(lot._id), lot]));
  const popularLots = popular.map(row => ({
    name: lotMap.get(String(row._id))?.name || "Parking lot",
    bookings: row.bookings
  }));
  res.json({
    daily: daily.map(r => ({ date: r._id, bookings: r.bookings, revenue: r.revenue })),
    monthly: monthly.map(r => ({ month: r._id, bookings: r.bookings, revenue: r.revenue })),
    popularLots
  });
}));

router.get("/users", asyncHandler(async (req, res) => {
  res.json(await User.find().select("-password").sort({ createdAt: -1 }));
}));

router.patch("/users/:id/role", asyncHandler(async (req, res) => {
  if (!["user", "admin"].includes(req.body.role))
    return res.status(400).json({ message: "Role must be user or admin" });
  const user = await User.findByIdAndUpdate(req.params.id, { role: req.body.role }, { new: true, runValidators: true }).select("-password");
  if (!user) return res.status(404).json({ message: "User not found" });
  res.json(user);
}));

router.get("/lots", asyncHandler(async (req, res) => res.json(await ParkingLot.find().sort({ createdAt: -1 }))));

router.post("/lots", asyncHandler(async (req, res) => {
  const {
    name, address, slots = [], hourlyRates = {}, description = "",
    latitude, longitude, evCharging = false, facilities = [], images = []
  } = req.body;
  if (!name || !address) return res.status(400).json({ message: "Lot name and address are required" });
  const lot = await ParkingLot.create({
    name, address, slots, hourlyRates, description, latitude, longitude,
    evCharging, facilities, images
  });
  req.app.get("io").emit("availability:update", { lotId: String(lot._id) });
  res.status(201).json(lot);
}));

router.put("/lots/:id", asyncHandler(async (req, res) => {
  const {
    name, address, description, latitude, longitude, hourlyRates,
    slots, active, evCharging, facilities, images
  } = req.body;
  const updates = { name, address, description, latitude, longitude, hourlyRates, slots, active, evCharging, facilities, images };
  Object.keys(updates).forEach(key => updates[key] === undefined && delete updates[key]);
  const lot = await ParkingLot.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
  if (!lot) return res.status(404).json({ message: "Parking lot not found" });
  req.app.get("io").emit("availability:update", { lotId: String(lot._id) });
  res.json(lot);
}));

router.delete("/lots/:id", asyncHandler(async (req, res) => {
  const lot = await ParkingLot.findByIdAndDelete(req.params.id);
  if (!lot) return res.status(404).json({ message: "Parking lot not found" });
  res.json({ message: "Parking lot deleted" });
}));

router.patch("/verify", asyncHandler(async (req, res) => {
  const { qrToken, action } = req.body;
  const verified = verifyQrPayload(qrToken);
  const booking = verified
    ? await Booking.findOne({ _id: verified.bookingId, qrToken: verified.token }).populate("lot vehicle user")
    : await Booking.findOne({ qrToken }).populate("lot vehicle user");
  if (!booking) return res.status(404).json({ message: "QR booking not found" });
  if (!booking.paid || booking.paymentStatus !== "paid")
    return res.status(400).json({ message: "Booking payment is not confirmed" });
  if (action === "check-in") {
    if (booking.status !== "booked") return res.status(400).json({ message: "Booking is not awaiting check-in" });
    booking.status = "active"; booking.checkedInAt = new Date();
  } else if (action === "check-out") {
    if (booking.status !== "active") return res.status(400).json({ message: "Vehicle is not checked in" });
    booking.status = "completed"; booking.checkedOutAt = new Date();
  } else return res.status(400).json({ message: "Action must be check-in or check-out" });
  await booking.save();
  req.app.get("io").emit("availability:update", { lotId: String(booking.lot._id) });
  res.json({ message: `Successful ${action}`, booking });
}));

router.get("/bookings", asyncHandler(async (req, res) => {
  res.json(await Booking.find().populate("user vehicle lot").sort({ createdAt: -1 }));
}));
export default router;
