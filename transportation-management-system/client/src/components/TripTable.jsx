import React from "react";
import { api } from "../api.js";
import { Button, Card, Input, Select, StatusBadge } from "./ui.jsx";

export default function TripTable({ user, trips, filters, setFilters, drivers, vehicles, reload }) {
  const act = (fn) => async () => { try { await fn(); reload(); } catch (e) { alert(e.message); } };
  const assign = (id, driver) => act(() => api(`/trips/${id}/assign`, { method: "PATCH", body: { driver, vehicle: vehicles[drivers.findIndex((d) => d._id === driver) % vehicles.length]?._id } }))();
  const advance = (id) => act(() => api(`/trips/${id}/status`, { method: "PATCH" }))();
  const title = { dispatcher: "Dispatch board", driver: "My jobs", customer: "My bookings" }[user.role];
  const actions = (t) => (<>
    {user.role === "dispatcher" && t.status === "Pending" &&
      <Select defaultValue="" onChange={(e) => e.target.value && assign(t._id, e.target.value)} aria-label="Assign driver">
        <option value="">Assign driver</option>{drivers.map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}</Select>}
    {user.role !== "customer" && ["Assigned", "Moving"].includes(t.status) &&
      <Button onClick={() => advance(t._id)}>{t.status === "Assigned" ? "Start trip" : "Mark delivered"}</Button>}
  </>);
  const empty = <p className="p-4 text-slate-600">No trips match these filters.</p>;
  return (
    <Card title={title}>
      <div className="mb-3 flex flex-wrap gap-2">
        <Input className="min-w-0 flex-1 rounded border border-slate-300 px-2 py-1.5" placeholder="Search city" value={filters.q} onChange={(e) => setFilters({ ...filters, q: e.target.value })} aria-label="Search" />
        <Select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })} aria-label="Status">
          <option value="">All statuses</option>{["Pending", "Assigned", "Moving", "Delivered"].map((s) => <option key={s}>{s}</option>)}
        </Select>
      </div>
      {/* phones: one card per trip */}
      <div className="grid gap-3 md:hidden">
        {trips.map((t) => (
          <div key={t._id} className="grid gap-1 rounded border border-slate-200 p-3">
            <div className="flex items-center justify-between gap-2"><b>{t.from} to {t.to}</b><StatusBadge status={t.status} /></div>
            <div className="text-sm text-slate-600">{t.date.slice(0, 10)} · {t.customer?.name} · {t.driver?.name || "Unassigned"}</div>
            <div className="mt-1 flex flex-wrap gap-2">{actions(t)}</div>
          </div>))}
        {!trips.length && empty}
      </div>
      {/* tablets and desktops: table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full whitespace-nowrap text-left">
          <thead className="text-slate-500"><tr>{["Route", "Date", "Customer", "Driver", "Status", "Action"].map((h) => <th key={h} className="p-2">{h}</th>)}</tr></thead>
          <tbody>
            {trips.map((t) => (
              <tr key={t._id} className="border-t">
                <td className="p-2">{t.from} to {t.to}</td><td className="p-2">{t.date.slice(0, 10)}</td>
                <td className="p-2">{t.customer?.name}</td><td className="p-2">{t.driver?.name || "Unassigned"}</td>
                <td className="p-2"><StatusBadge status={t.status} /></td><td className="p-2">{actions(t)}</td>
              </tr>))}
          </tbody>
        </table>
        {!trips.length && empty}
      </div>
    </Card>
  );
}
