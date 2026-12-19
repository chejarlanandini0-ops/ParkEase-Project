import { Router } from "express";
import ParkingLot from "../models/ParkingLot.js";
import Booking from "../models/Booking.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();

router.get("/", asyncHandler(async (req, res) => {
  const {
    search = "",
    category = "",
    availability = "",
    minPrice = "",
    maxPrice = "",
    evCharging = "",
    sort = "name"
  } = req.query;
  const filter = { active: true };
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: "i" } },
      { address: { $regex: search, $options: "i" } }
    ];
  }
  if (evCharging === "true") filter.evCharging = true;

  const min = Number(minPrice);
  const max = Number(maxPrice);
  const priceField = category === "two-wheeler"
    ? "hourlyRates.twoWheeler"
    : category === "ev"
      ? "hourlyRates.ev"
      : category === "four-wheeler"
        ? "hourlyRates.fourWheeler"
        : "";
  const priceFields = priceField
    ? [priceField]
    : ["hourlyRates.twoWheeler", "hourlyRates.fourWheeler", "hourlyRates.ev"];
  if (Number.isFinite(min) && minPrice !== "") {
    filter.$and = filter.$and || [];
    filter.$and.push({ $or: priceFields.map(field => ({ [field]: { $gte: min } })) });
  }
  if (Number.isFinite(max) && maxPrice !== "") {
    filter.$and = filter.$and || [];
    filter.$and.push({ $or: priceFields.map(field => ({ [field]: { $lte: max } })) });
  }

  const lots = await ParkingLot.find(filter).sort({ name: 1 });
  const now = new Date();
  const activeBookings = await Booking.find({
    status: { $in: ["booked", "active"] },
    startAt: { $lte: now },
    endAt: { $gt: now }
  }).select("lot slot");
  const booked = new Set(activeBookings.map(b => `${b.lot}:${b.slot}`));
  let rows = lots.map(lot => {
    const slots = lot.slots.filter(s => (!category || s.category === category) && s.status === "available");
    const available = slots.filter(s => !booked.has(`${lot._id}:${s._id}`));
    return { ...lot.toObject(), availableSlots: available.length, matchingSlots: available };
  });

  if (availability === "available") rows = rows.filter(lot => lot.availableSlots > 0);
  if (availability === "full") rows = rows.filter(lot => lot.availableSlots === 0);
  if (sort === "price-low" || sort === "price-high" || sort === "availability") {
    const key = category === "two-wheeler" ? "twoWheeler" : category === "ev" ? "ev" : "fourWheeler";
    rows.sort((a, b) => {
      if (sort === "availability") return b.availableSlots - a.availableSlots;
      return sort === "price-low" ? a.hourlyRates[key] - b.hourlyRates[key] : b.hourlyRates[key] - a.hourlyRates[key];
    });
  }
  res.json(rows);
}));

router.get("/:id", asyncHandler(async (req, res) => {
  const lot = await ParkingLot.findById(req.params.id);
  if (!lot || !lot.active) return res.status(404).json({ message: "Parking lot not found" });
  const activeBookings = await Booking.find({
    lot: lot._id,
    status: { $in: ["booked", "active"] },
    startAt: { $lte: new Date() },
    endAt: { $gt: new Date() }
  }).select("slot");
  const booked = new Set(activeBookings.map(b => String(b.slot)));
  const slots = lot.slots.map(slot => ({
    ...slot.toObject(),
    available: slot.status === "available" && !booked.has(String(slot._id))
  }));
  res.json({ ...lot.toObject(), slots });
}));

export default router;
