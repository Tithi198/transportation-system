import React from "react";
export const Card = ({ title, children, className = "" }) => (
  <section className={`min-w-0 rounded-lg border border-slate-200 bg-white p-4 ${className}`}>
    {title && <h2 className="mb-3 text-lg font-bold">{title}</h2>}{children}
  </section>
);
export const Button = ({ className = "", ...p }) => (
  <button className={`rounded bg-amber-400 px-3 py-1.5 font-semibold text-slate-900 hover:bg-amber-300 focus:outline-none focus:ring-2 focus:ring-emerald-700 ${className}`} {...p} />
);
export const Input = ({ className = "rounded border border-slate-300 px-2 py-1.5", ...p }) => <input className={className} {...p} />;
export const Select = ({ children, ...p }) => <select className="rounded border border-slate-300 px-2 py-1.5" {...p}>{children}</select>;
const colors = { Pending: "border-slate-400", Assigned: "border-amber-400", Moving: "border-blue-500", Delivered: "border-emerald-500" };
export const StatusBadge = ({ status }) => <span className={`border-l-4 pl-2 ${colors[status]}`}>{status}</span>;
export const Stat = ({ label, value }) => (
  <div><div className="text-3xl font-extrabold leading-none">{value}</div><StatusBadge status={label} /></div>
);
