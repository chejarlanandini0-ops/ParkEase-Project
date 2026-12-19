import React from 'react';
import { useEffect, useState } from "react";
import { Trash2, CarFront, Pencil } from "lucide-react";
import api from "../lib/api";

const blank = { registrationNumber: "", category: "four-wheeler", model: "", nickname: "" };

export default function Vehicles() {
  const [rows, setRows] = useState([]);
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState("");
  const load = () => api.get("/vehicles").then(r => setRows(r.data)).catch(e => setError(e.response?.data?.message || "Could not load vehicles"));
  useEffect(() => { load(); }, []);
  const submit = async e => {
    e.preventDefault();
    setError("");
    try {
      if (editing) await api.put(`/vehicles/${editing}`, form);
      else await api.post("/vehicles", form);
      setEditing(null);
      setForm(blank);
      load();
    } catch (e) {
      setError(e.response?.data?.message || "Could not save vehicle");
    }
  };
  const edit = vehicle => {
    setEditing(vehicle._id);
    setForm({ registrationNumber: vehicle.registrationNumber, category: vehicle.category, model: vehicle.model || "", nickname: vehicle.nickname || "" });
  };
  const remove = async id => {
    if (!confirm("Delete this vehicle?")) return;
    try { await api.delete(`/vehicles/${id}`); load(); } catch (e) { setError(e.response?.data?.message || "Could not delete vehicle"); }
  };
  return (
    <main className="container narrow">
      <div className="section-heading"><div><div className="eyebrow">YOUR GARAGE</div><h1>Manage vehicles</h1></div></div>
      <form className="card form-card" onSubmit={submit}>
        <h3>{editing ? "Edit vehicle" : "Add a vehicle"}</h3>{error && <div className="error">{error}</div>}
        <div className="form-grid">
          <label>Registration number<input required value={form.registrationNumber} onChange={e => setForm({ ...form, registrationNumber: e.target.value })} placeholder="TS09AB1234" /></label>
          <label>Vehicle category<select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}><option value="two-wheeler">Two-wheeler</option><option value="four-wheeler">Four-wheeler</option><option value="ev">Electric vehicle</option></select></label>
          <label>Model<input value={form.model} onChange={e => setForm({ ...form, model: e.target.value })} placeholder="e.g. Honda City" /></label>
          <label>Nickname<input value={form.nickname} onChange={e => setForm({ ...form, nickname: e.target.value })} placeholder="Optional" /></label>
        </div>
        <button className="btn">{editing ? "Save changes" : "Add vehicle"}</button>{editing && <button type="button" className="outline-btn" onClick={() => { setEditing(null); setForm(blank); }}>Cancel</button>}
      </form>
      <div className="vehicle-list">{rows.map(v => <div className="card vehicle-row" key={v._id}><CarFront /><div><strong>{v.registrationNumber}</strong><p className="muted">{v.model || v.nickname || "Vehicle"} · {v.category}</p></div><button className="icon-btn" onClick={() => edit(v)}><Pencil size={18} /></button><button className="icon-btn danger" onClick={() => remove(v._id)}><Trash2 size={18} /></button></div>)}</div>
    </main>
  );
}
