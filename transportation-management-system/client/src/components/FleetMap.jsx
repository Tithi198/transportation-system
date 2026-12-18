import React from "react";
import { Card } from "./ui.jsx";
import { CITIES, cityPos } from "../cities.js";

export default function FleetMap({ trips }) {
  const active = trips.filter((t) => ["Assigned", "Moving"].includes(t.status) && cityPos(t.from) && cityPos(t.to));
  return (
    <Card title="Fleet tracking">
      <svg viewBox="0 0 400 260" className="w-full rounded bg-slate-50" role="img" aria-label="Vehicles moving between cities">
        {active.map((t) => {
          const [x1, y1] = cityPos(t.from), [x2, y2] = cityPos(t.to), moving = t.status === "Moving";
          const p = t.progress || 0, x = x1 + (x2 - x1) * p, y = y1 + (y2 - y1) * p;
          return (
            <g key={t._id}>
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={moving ? "#2f7de1" : "#94a3b8"} strokeWidth="3" strokeDasharray="6 5" />
              {moving && <><rect x={x - 9} y={y - 6} width="18" height="12" rx="3" fill="#f2b01e" />
                <text x={x} y={y - 11} textAnchor="middle" fontSize="11">{t.vehicle?.plate || "Truck"}</text></>}
            </g>);
        })}
        {Object.entries(CITIES).map(([n, [x, y]]) => (
          <g key={n}><circle cx={x} cy={y} r="4" fill="#17232f" /><text x={x} y={y + 16} textAnchor="middle" fontSize="11">{n}</text></g>))}
      </svg>
      <p className="mt-2 text-sm text-slate-600">
        {active.some((t) => t.status === "Moving") ? "Yellow trucks are on the road." : "Start an assigned trip to see its truck move along the route."}
      </p>
    </Card>
  );
}
