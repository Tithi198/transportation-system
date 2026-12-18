import mongoose from "mongoose";
const { Schema, model } = mongoose;

export const User = model("User", new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  role: { type: String, enum: ["dispatcher", "driver", "customer"], default: "customer" },
}, { timestamps: true }));

export const Vehicle = model("Vehicle", new Schema({
  plate: { type: String, required: true, unique: true },
  type: { type: String, enum: ["van", "truck"], default: "van" },
  lat: Number, lng: Number, updatedAt: Date,
}));

export const Trip = model("Trip", new Schema({
  customer: { type: Schema.Types.ObjectId, ref: "User", required: true },
  from: { type: String, required: true },
  to: { type: String, required: true },
  date: { type: Date, required: true },
  driver: { type: Schema.Types.ObjectId, ref: "User" },
  vehicle: { type: Schema.Types.ObjectId, ref: "Vehicle" },
  status: { type: String, enum: ["Pending", "Assigned", "Moving", "Delivered"], default: "Pending" },
  progress: { type: Number, default: 0 },
}, { timestamps: true }));
