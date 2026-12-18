import "dotenv/config";
import express from "express";
import cors from "cors";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { User, Vehicle, Trip } from "./models.js";
import { sign, requireAuth, allow } from "./auth.js";
import { connectDb } from "./db.js";
import { seedData } from "./seedData.js";

process.env.JWT_SECRET ||= "dev-secret-change-me";

const app = express();
app.use(cors(), express.json());
const wrap = (fn) => (req, res) => fn(req, res).catch((e) => res.status(400).json({ error: e.message }));
const pub = (u) => ({ id: u._id, name: u.name, email: u.email, role: u.role });

// ---- auth ----
app.post("/api/auth/register", wrap(async (req, res) => {
  const { name, email, password, role } = req.body;
  if (!name || !email || (password || "").length < 6) throw new Error("Name, email and a 6+ character password are required.");
  const u = await User.create({ name, email, password: await bcrypt.hash(password, 10), role: role === "driver" ? "driver" : "customer" });
  res.status(201).json({ token: sign(u), user: pub(u) });
}));
app.post("/api/auth/login", wrap(async (req, res) => {
  const u = await User.findOne({ email: (req.body.email || "").toLowerCase() });
  if (!u || !(await bcrypt.compare(req.body.password || "", u.password))) return res.status(401).json({ error: "Wrong email or password." });
  res.json({ token: sign(u), user: pub(u) });
}));

app.use("/api", requireAuth);

app.get("/api/me", (req, res) => res.json(pub(req.user)));

// ---- trips (role-scoped) ----
const scope = (u) => (u.role === "customer" ? { customer: u._id } : u.role === "driver" ? { driver: u._id } : {});
const populate = (q) => q.populate("customer", "name").populate("driver", "name").populate("vehicle", "plate type lat lng");

app.get("/api/trips", wrap(async (req, res) => {
  const f = scope(req.user);
  if (req.query.status) f.status = req.query.status;
  if (req.query.q) { const r = new RegExp(req.query.q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"); f.$or = [{ from: r }, { to: r }]; }
  res.json(await populate(Trip.find(f).sort({ date: 1 })));
}));
app.post("/api/trips", allow("customer", "dispatcher"), wrap(async (req, res) => {
  const { from, to, date } = req.body;
  if (!from || !to || from === to) throw new Error("Choose different pickup and drop-off places.");
  const customer = req.user.role === "customer" ? req.user._id : req.body.customer;
  res.status(201).json(await Trip.create({ customer, from, to, date }));
}));
app.patch("/api/trips/:id/assign", allow("dispatcher"), wrap(async (req, res) => {
  const t = await Trip.findById(req.params.id);
  if (!t || t.status !== "Pending") throw new Error("Only pending trips can be assigned.");
  Object.assign(t, { driver: req.body.driver, vehicle: req.body.vehicle, status: "Assigned" });
  res.json(await t.save());
}));
const next = { Assigned: "Moving", Moving: "Delivered" };
app.patch("/api/trips/:id/status", allow("driver", "dispatcher"), wrap(async (req, res) => {
  const t = await Trip.findById(req.params.id);
  if (!t || !next[t.status]) throw new Error("This trip cannot move forward.");
  if (req.user.role === "driver" && String(t.driver) !== String(req.user._id)) throw new Error("This is not your trip.");
  t.status = next[t.status];
  if (t.status === "Moving") t.progress = 0;
  res.json(await t.save());
}));

// ---- dashboards, fleet ----
app.get("/api/stats", wrap(async (req, res) => {
  const rows = await Trip.aggregate([{ $match: scope(req.user) }, { $group: { _id: "$status", n: { $sum: 1 } } }]);
  res.json(Object.fromEntries(["Pending", "Assigned", "Moving", "Delivered"].map((s) => [s, rows.find((r) => r._id === s)?.n || 0])));
}));
app.get("/api/vehicles", allow("dispatcher"), wrap(async (_, res) => res.json(await Vehicle.find())));
app.get("/api/drivers", allow("dispatcher"), wrap(async (_, res) => res.json(await User.find({ role: "driver" }, "name"))));
app.post("/api/vehicles/:id/location", allow("driver"), wrap(async (req, res) => {
  const { lat, lng } = req.body;
  res.json(await Vehicle.findByIdAndUpdate(req.params.id, { lat, lng, updatedAt: new Date() }, { new: true }));
}));

await connectDb();
await seedData();
app.listen(process.env.PORT || 5000, () => console.log("API ready"));

// Simulated fleet movement: every 3s each Moving trip advances along its route until the driver marks it delivered.
setInterval(() => Trip.updateMany({ status: "Moving" },
  [{ $set: { progress: { $min: [1, { $add: [{ $ifNull: ["$progress", 0] }, 0.03] }] } } }]).catch(() => {}), 3000);
