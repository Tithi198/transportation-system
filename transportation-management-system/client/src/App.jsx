import React, { useCallback, useEffect, useState } from "react";
import { api } from "./api.js";
import Login from "./components/Login.jsx";
import BookingForm from "./components/BookingForm.jsx";
import FleetMap from "./components/FleetMap.jsx";
import TripTable from "./components/TripTable.jsx";
import { Button, Card, Stat } from "./components/ui.jsx";

export default function App() {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const [trips, setTrips] = useState([]);
  const [stats, setStats] = useState({});
  const [drivers, setDrivers] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [filters, setFilters] = useState({ q: "", status: "" });

  const reload = useCallback(async () => {
    const qs = new URLSearchParams(filters).toString();
    const [t, s] = await Promise.all([api("/trips?" + qs), api("/stats")]);
    setTrips(t); setStats(s);
  }, [filters]);

  useEffect(() => { // restore session from a saved token
    if (!localStorage.getItem("token")) return setReady(true);
    api("/me").then(setUser).catch(() => localStorage.removeItem("token")).finally(() => setReady(true));
  }, []);
  useEffect(() => { if (user) reload(); }, [user, reload]);
  useEffect(() => {
    if (user?.role === "dispatcher") { api("/drivers").then(setDrivers); api("/vehicles").then(setVehicles); }
  }, [user]);
  useEffect(() => { // poll for live fleet updates
    if (!user) return; const id = setInterval(reload, 3000); return () => clearInterval(id);
  }, [user, reload]);
  if (!ready) return null;
  if (!user) return <Login onAuth={setUser} />;
  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-2 border-b-4 border-amber-400 bg-emerald-800 px-5 py-3 text-white">
        <h1 className="text-lg font-extrabold sm:text-xl">Transportation Management System</h1>
        <div className="flex flex-wrap items-center gap-3">{user.name} ({user.role})
          <Button onClick={() => { localStorage.removeItem("token"); setUser(null); }}>Sign out</Button></div>
      </header>
      <main className="mx-auto grid max-w-5xl gap-4 p-3 sm:p-4">
        <Card><div className="grid grid-cols-2 gap-4 sm:flex sm:flex-wrap sm:gap-8">{["Pending", "Assigned", "Moving", "Delivered"].map((s) => <Stat key={s} label={s} value={stats[s] ?? 0} />)}</div></Card>
        <div className="grid gap-4 md:grid-cols-2">
          <FleetMap trips={trips} />
          {user.role !== "driver" && <BookingForm onBooked={reload} />}
        </div>
        <TripTable {...{ user, trips, filters, setFilters, drivers, vehicles, reload }} />
      </main>
    </>
  );
}
