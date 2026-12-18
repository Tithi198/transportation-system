import React, { useState } from "react";
import { api } from "../api.js";
import { CITIES } from "../cities.js";
import { Button, Card, Input, Select } from "./ui.jsx";

const names = Object.keys(CITIES);
export default function BookingForm({ onBooked }) {
  const [f, setF] = useState({ from: names[0], to: names[1], date: "" });
  const [msg, setMsg] = useState("");
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  async function submit(e) {
    e.preventDefault();
    try { await api("/trips", { method: "POST", body: f }); setMsg("Trip booked."); onBooked(); }
    catch (e2) { setMsg(e2.message); }
  }
  return (
    <Card title="Book a trip">
      <form onSubmit={submit} className="grid gap-2 sm:flex sm:flex-wrap">
        <Select aria-label="Pickup" value={f.from} onChange={set("from")}>{names.map((n) => <option key={n}>{n}</option>)}</Select>
        <Select aria-label="Drop-off" value={f.to} onChange={set("to")}>{names.map((n) => <option key={n}>{n}</option>)}</Select>
        <Input required type="date" value={f.date} onChange={set("date")} />
        <Button>Book trip</Button>
      </form>
      <p role="status" className="mt-2 text-sm">{msg}</p>
    </Card>
  );
}
