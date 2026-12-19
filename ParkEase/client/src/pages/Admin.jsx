import React from 'react';
 import { useEffect, useState } from "react";
import { Html5QrcodeScanner } from "html5-qrcode";
import { BarChart3, ParkingCircle, IndianRupee, TicketCheck, Users } from "lucide-react";
import { BarChart, Bar, CartesianGrid, Legend, LineChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import api from "../lib/api";

const empty = { name: "", address: "", description: "", evCharging: false, facilities: "", latitude: "", longitude: "", hourlyRates: { twoWheeler: 20, fourWheeler: 40, ev: 50 }, slots: [] };

function QrScanner({ onResult }) {
  useEffect(() => {
    const scanner = new Html5QrcodeScanner("qr-reader", { fps: 10, qrbox: 240 });
    scanner.render(text => { onResult(text); scanner.clear().catch(() => {}); });
    return () => scanner.clear().catch(() => {});
  }, [onResult]);
  return <div id="qr-reader" />;
}

export default function Admin() {
  const [stats, setStats] = useState({});
  const [lots, setLots] = useState([]);
  const [users, setUsers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [analytics, setAnalytics] = useState({ daily: [], monthly: [], popularLots: [] });
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);
  const [slotCount, setSlotCount] = useState({ "two-wheeler": 4, "four-wheeler": 6, ev: 2 });
  const [token, setToken] = useState("");
  const [action, setAction] = useState("check-in");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const load = async () => {
    try {
      const [s, l, u, b, a] = await Promise.all([
        api.get("/admin/stats"), api.get("/admin/lots"), api.get("/admin/users"),
        api.get("/admin/bookings"), api.get("/admin/analytics")
      ]);
      setStats(s.data); setLots(l.data); setUsers(u.data); setBookings(b.data); setAnalytics(a.data);
    } catch (e) { setError(e.response?.data?.message || "Could not load admin data"); }
  };
  useEffect(() => { load(); }, []);
  const saveLot = async e => {
    e.preventDefault(); setError(""); setNotice("");
    try {
      const payload = {
        ...form,
        facilities: typeof form.facilities === "string" ? form.facilities.split(",").map(s => s.trim()).filter(Boolean) : form.facilities,
        latitude: form.latitude === "" ? undefined : Number(form.latitude),
        longitude: form.longitude === "" ? undefined : Number(form.longitude)
      };
      if (editing) {
        await api.put(`/admin/lots/${editing}`, payload);
        setNotice("Parking lot updated");
      } else {
        const slots = [];
        Object.entries(slotCount).forEach(([category, count]) => {
          for (let i = 1; i <= Number(count); i++) slots.push({ number: `${category === "two-wheeler" ? "T" : category === "ev" ? "E" : "C"}${i}`, category });
        });
        await api.post("/admin/lots", { ...payload, slots });
        setNotice("Parking lot created");
      }
      setForm(empty); setEditing(null); load();
    } catch (e) { setError(e.response?.data?.message || "Could not save parking lot"); }
  };
  const editLot = lot => {
    setEditing(lot._id);
    setForm({ ...lot, facilities: (lot.facilities || []).join(", "), latitude: lot.latitude ?? "", longitude: lot.longitude ?? "" });
  };
  const toggleSlot = async (lot, slot) => {
    const nextStatus = slot.status === "available" ? "maintenance" : "available";
    await api.put(`/admin/lots/${lot._id}`, { ...lot, slots: lot.slots.map(s => s._id === slot._id ? { ...s, status: nextStatus } : s) });
    load();
  };
  const removeLot = async id => {
    if (!confirm("Delete this parking lot?")) return;
    await api.delete(`/admin/lots/${id}`); load();
  };
  const verify = async e => {
    e.preventDefault(); setError(""); setNotice("");
    try { const r = await api.patch("/admin/verify", { qrToken: token, action }); setNotice(r.data.message); setToken(""); load(); }
    catch (e) { setError(e.response?.data?.message || "QR verification failed"); }
  };
  const changeRole = async (id, role) => {
    await api.patch(`/admin/users/${id}/role`, { role }); load();
  };
  return (
    <main className="container admin-page">
      <div className="eyebrow">CONTROL CENTRE</div><h1>Administrator dashboard</h1>
      <div className="stats-grid">
        <div className="card stat"><Users /><small>Total users</small><strong>{stats.users ?? 0}</strong></div>
        <div className="card stat"><ParkingCircle /><small>Parking lots / slots</small><strong>{stats.lots ?? 0} / {stats.slots ?? 0}</strong></div>
        <div className="card stat"><TicketCheck /><small>Bookings / active</small><strong>{stats.bookings ?? 0} / {stats.activeBookings ?? 0}</strong></div>
        <div className="card stat"><IndianRupee /><small>Revenue</small><strong>₹{stats.revenue ?? 0}</strong></div>
      </div>
      {error && <div className="error">{error}</div>}{notice && <div className="success">{notice}</div>}
      <section className="card analytics-card"><h2>Booking and revenue trends</h2><div className="charts-grid">
        <div><h3>Daily bookings</h3><ResponsiveContainer width="100%" height={240}><LineChart data={analytics.daily}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="date" /><YAxis /><Tooltip /><Legend /><Line dataKey="bookings" stroke="#1769e0" /></LineChart></ResponsiveContainer></div>
        <div><h3>Monthly revenue</h3><ResponsiveContainer width="100%" height={240}><BarChart data={analytics.monthly}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="month" /><YAxis /><Tooltip /><Bar dataKey="revenue" fill="#20a36a" /></BarChart></ResponsiveContainer></div>
      </div></section>
      <div className="admin-grid">
        <form className="card form-card" onSubmit={saveLot}>
          <h2>{editing ? "Edit parking lot" : "Add parking lot"}</h2>
          <label>Lot name<input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></label>
          <label>Address<input required value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} /></label>
          <label>Description<textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} /></label>
          <div className="form-grid"><label>Latitude<input type="number" step="any" value={form.latitude} onChange={e => setForm({ ...form, latitude: e.target.value })} /></label><label>Longitude<input type="number" step="any" value={form.longitude} onChange={e => setForm({ ...form, longitude: e.target.value })} /></label></div>
          <label>Facilities (comma separated)<input value={form.facilities} onChange={e => setForm({ ...form, facilities: e.target.value })} /></label>
          <label className="check-label"><input type="checkbox" checked={form.evCharging} onChange={e => setForm({ ...form, evCharging: e.target.checked })} /> EV charging available</label>
          <h3>Hourly rates (₹)</h3><div className="form-grid">{[["twoWheeler", "Two-wheeler"], ["fourWheeler", "Four-wheeler"], ["ev", "EV"]].map(([key, label]) => <label key={key}>{label}<input type="number" min="0" value={form.hourlyRates[key]} onChange={e => setForm({ ...form, hourlyRates: { ...form.hourlyRates, [key]: Number(e.target.value) } })} /></label>)}</div>
          {!editing && <><h3>Number of slots</h3><div className="form-grid">{Object.keys(slotCount).map(k => <label key={k}>{k}<input type="number" min="0" value={slotCount[k]} onChange={e => setSlotCount({ ...slotCount, [k]: Number(e.target.value) })} /></label>)}</div></>}
          <button className="btn">{editing ? "Save changes" : "Create parking lot"}</button>
        </form>
        <div>
          <form className="card form-card" onSubmit={verify}><h2>QR check-in / check-out</h2><QrScanner onResult={setToken} /><label>QR token<input required value={token} onChange={e => setToken(e.target.value)} /></label><label>Action<select value={action} onChange={e => setAction(e.target.value)}><option value="check-in">Check-in</option><option value="check-out">Check-out</option></select></label><button className="btn">Verify booking</button></form>
        </div>
      </div>
      <section className="card table-card"><h2>Parking lot management</h2>{lots.map(l => <div className="manage-block" key={l._id}><div className="manage-row"><div><strong>{l.name}</strong><p className="muted">{l.address} · {l.slots.length} slots</p></div><div><button className="outline-btn" onClick={() => editLot(l)}>Edit</button><button className="outline-btn danger-text" onClick={() => removeLot(l._id)}>Delete</button></div></div><div className="slot-status-grid">{l.slots.map(s => <button key={s._id} className={`slot-status ${s.status}`} onClick={() => toggleSlot(l, s)}>{s.number}<small>{s.status}</small></button>)}</div></div>)}</section>
      <section className="card table-card"><h2>User management</h2>{users.map(u => <div className="manage-row" key={u._id}><div><strong>{u.name}</strong><p className="muted">{u.email}</p></div><select value={u.role} onChange={e => changeRole(u._id, e.target.value)}><option value="user">User</option><option value="admin">Admin</option></select></div>)}</section>
      <section className="card table-card"><h2>Booking management</h2>{bookings.map(b => <div className="manage-row" key={b._id}><div><strong>{b.lot?.name}</strong><p className="muted">{b.user?.name} · {b.vehicle?.registrationNumber} · {b.status} · ₹{b.amount}</p></div><span className={`status ${b.status}`}>{b.paymentStatus}</span></div>)}</section>
    </main>
  );
}
