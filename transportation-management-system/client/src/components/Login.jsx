import React, { useState } from "react";
import { api } from "../api.js";
import { Button, Card, Input, Select } from "./ui.jsx";

export default function Login({ onAuth }) {
  const [mode, setMode] = useState("login");
  const [f, setF] = useState({ name: "", email: "", password: "", role: "customer" });
  const [err, setErr] = useState("");
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  async function submit(e) {
    e.preventDefault();
    try {
      const d = await api(`/auth/${mode}`, { method: "POST", body: f });
      localStorage.setItem("token", d.token); onAuth(d.user);
    } catch (e2) { setErr(e2.message); }
  }
  return (
    <div className="mx-auto mt-16 max-w-sm px-4">
      <Card title={mode === "login" ? "Sign in" : "Create account"}>
        <form onSubmit={submit} className="grid gap-3">
          {mode === "register" && <><Input placeholder="Full name" value={f.name} onChange={set("name")} />
            <Select value={f.role} onChange={set("role")}><option value="customer">Customer</option><option value="driver">Driver</option></Select></>}
          <Input type="email" placeholder="Email" value={f.email} onChange={set("email")} />
          <Input type="password" placeholder="Password" value={f.password} onChange={set("password")} />
          <p className="text-xs text-slate-500">Demo: dispatcher@tms.com / password123</p>
          {err && <p role="alert" className="text-red-700">{err}</p>}
          <Button>{mode === "login" ? "Sign in" : "Create account"}</Button>
          <button type="button" className="text-sm underline" onClick={() => { setErr(""); setMode(mode === "login" ? "register" : "login"); }}>
            {mode === "login" ? "New here? Create an account" : "Have an account? Sign in"}
          </button>
        </form>
      </Card>
    </div>
  );
}
