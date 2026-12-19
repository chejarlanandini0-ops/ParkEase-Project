import { Router } from "express";
import Vehicle from "../models/Vehicle.js";
import { protect } from "../middleware/auth.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();
router.use(protect);

router.get("/", asyncHandler(async (req, res) => {
  res.json(await Vehicle.find({ user: req.user._id }).sort({ createdAt: -1 }));
}));

router.post("/", asyncHandler(async (req, res) => {
  const { registrationNumber, category, model, nickname } = req.body;
  if (!registrationNumber || !["two-wheeler", "four-wheeler", "ev"].includes(category))
    return res.status(400).json({ message: "Registration number and valid vehicle category are required" });
  const vehicle = await Vehicle.create({ user: req.user._id, registrationNumber, category, model, nickname });
  res.status(201).json(vehicle);
}));

router.put("/:id", asyncHandler(async (req, res) => {
  const { registrationNumber, category, model, nickname } = req.body;
  if (!registrationNumber || !["two-wheeler", "four-wheeler", "ev"].includes(category))
    return res.status(400).json({ message: "Registration number and valid vehicle category are required" });
  const vehicle = await Vehicle.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    { registrationNumber, category, model, nickname },
    { new: true, runValidators: true }
  );
  if (!vehicle) return res.status(404).json({ message: "Vehicle not found" });
  res.json(vehicle);
}));

router.delete("/:id", asyncHandler(async (req, res) => {
  const vehicle = await Vehicle.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!vehicle) return res.status(404).json({ message: "Vehicle not found" });
  res.json({ message: "Vehicle deleted" });
}));
export default router;
