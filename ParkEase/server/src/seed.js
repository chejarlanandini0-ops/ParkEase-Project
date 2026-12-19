import "dotenv/config";
import connectDB from "./config/db.js";
import User from "./models/User.js";
import ParkingLot from "./models/ParkingLot.js";

await connectDB();
let admin = await User.findOne({ email: "admin@parkease.com" });
if (!admin) {
  admin = await User.create({ name: "ParkEase Admin", email: "admin@parkease.com", password: "Admin@12345", role: "admin" });
  console.log("Created admin account");
}
if (await ParkingLot.countDocuments() === 0) {
  await ParkingLot.create([
    { name: "Central Plaza Parking", address: "MG Road, Hyderabad", description: "Covered parking near the city centre", latitude: 17.3850, longitude: 78.4867, evCharging: true, facilities: ["Covered", "CCTV", "EV charging"], hourlyRates: { twoWheeler: 15, fourWheeler: 30, ev: 40 }, slots: [
      ...Array.from({ length: 8 }, (_, i) => ({ number: `B${i+1}`, category: "two-wheeler" })),
      ...Array.from({ length: 12 }, (_, i) => ({ number: `C${i+1}`, category: "four-wheeler" })),
      ...Array.from({ length: 3 }, (_, i) => ({ number: `E${i+1}`, category: "ev" }))
    ] },
    { name: "Tech Park Garage", address: "HITEC City, Hyderabad", description: "Parking facility for office commuters", latitude: 17.4435, longitude: 78.3772, evCharging: true, facilities: ["Covered", "CCTV", "EV charging", "24/7 access"], hourlyRates: { twoWheeler: 20, fourWheeler: 40, ev: 50 }, slots: [
      ...Array.from({ length: 10 }, (_, i) => ({ number: `T${i+1}`, category: "two-wheeler" })),
      ...Array.from({ length: 15 }, (_, i) => ({ number: `F${i+1}`, category: "four-wheeler" })),
      ...Array.from({ length: 5 }, (_, i) => ({ number: `EV${i+1}`, category: "ev" }))
    ] }
  ]);
  console.log("Created sample parking lots");
}
await ParkingLot.findOneAndUpdate(
  { name: "Central Plaza Parking" },
  { $set: { latitude: 17.3850, longitude: 78.4867, evCharging: true, facilities: ["Covered", "CCTV", "EV charging"] } }
);
await ParkingLot.findOneAndUpdate(
  { name: "Tech Park Garage" },
  { $set: { latitude: 17.4435, longitude: 78.3772, evCharging: true, facilities: ["Covered", "CCTV", "EV charging", "24/7 access"] } }
);
console.log("Seed complete");
process.exit(0);
