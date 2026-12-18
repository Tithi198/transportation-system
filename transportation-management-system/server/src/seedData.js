import bcrypt from "bcryptjs";
import { User, Vehicle, Trip } from "./models.js";

// Creates sample users, vehicles and trips. Without wipe, it only runs on an empty database.
export async function seedData({ wipe = false } = {}) {
  if (wipe) await Promise.all([User.deleteMany(), Vehicle.deleteMany(), Trip.deleteMany()]);
  else if (await User.countDocuments()) return false;
  const password = await bcrypt.hash("password123", 10);
  const [, driver, driver2, customer] = await User.create([
    { name: "Dina Dispatcher", email: "dispatcher@tms.com", password, role: "dispatcher" },
    { name: "Rahim Driver", email: "driver@tms.com", password, role: "driver" },
    { name: "Salma Driver", email: "driver2@tms.com", password, role: "driver" },
    { name: "Meghna Traders", email: "customer@tms.com", password, role: "customer" },
  ]);
  const [v1, v2] = await Vehicle.create([
    { plate: "DHK-12", type: "truck", lat: 23.8, lng: 90.4 }, { plate: "KHL-07", type: "van", lat: 22.8, lng: 89.55 }]);
  const date = new Date();
  await Trip.create([
    { customer: customer._id, from: "Dhaka", to: "Chattogram", date, status: "Moving", progress: 0.3, driver: driver._id, vehicle: v1._id },
    { customer: customer._id, from: "Khulna", to: "Dhaka", date, status: "Moving", progress: 0.6, driver: driver2._id, vehicle: v2._id },
    { customer: customer._id, from: "Rajshahi", to: "Khulna", date, status: "Assigned", driver: driver._id, vehicle: v1._id },
    { customer: customer._id, from: "Sylhet", to: "Dhaka", date }]);
  console.log("Sample data created.");
  return true;
}
