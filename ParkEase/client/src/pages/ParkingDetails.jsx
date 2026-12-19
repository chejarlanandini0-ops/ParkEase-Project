import React from 'react';
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { MapPin, Zap } from "lucide-react";
import api from "../lib/api";

export default function ParkingDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [lot, setLot] = useState(null);
  const [vehicles, setVehicles] = useState([]);
  const [vehicleId, setVehicleId] = useState("");
  const [slotId, setSlotId] = useState("");
  const [startAt, setStartAt] = useState(new Date(Date.now() + 30 * 60000).toISOString().slice(0, 16));
  const [hours, setHours] = useState(1);
  const [error, setError] = useState("");
  useEffect(() => {
    Promise.all([api.get(`/lots/${id}`), api.get("/vehicles")])
      .then(([l, v]) => {
        setLot(l.data);
        setVehicles(v.data);
        if (v.data.length) setVehicleId(v.data[0]._id);
      })
      .catch(e => setError(e.response?.data?.message || "Could not load parking details"));
  }, [id]);
  const vehicle = vehicles.find(v => v._id === vehicleId);
  const slots = lot?.slots.filter(s => s.available && (!vehicle || s.category === vehicle.category)) || [];
  const rateKey = vehicle?.category === "two-wheeler" ? "twoWheeler" : vehicle?.category === "ev" ? "ev" : "fourWheeler";
  const reserve = async e => {
    e.preventDefault();
    setError("");
    if (!vehicleId || !slotId) return setError("Select a vehicle and available slot");
    try {
      const r = await api.post("/bookings", { vehicleId, lotId: id, slotId, startAt: new Date(startAt).toISOString(), hours });
      navigate(`/payment/${r.data._id}`);
    } catch (e) {
      setError(e.response?.data?.message || "Reservation failed");
    }
  };
  if (!lot) return <main className="container"><div className="empty card">{error || "Loading parking details..."}</div></main>;
  return (
    <main className="container">
      <section className="card details-hero">
        <div><div className="eyebrow">PARKING DETAILS</div><h1>{lot.name}</h1><p className="muted"><MapPin size={15} /> {lot.address}</p><p>{lot.description}</p><div className="facility-row">{lot.evCharging && <span><Zap /> EV charging</span>} {(lot.facilities || []).map(f => <span key={f}>{f}</span>)}</div></div>
      </section>
      <form className="details-grid" onSubmit={reserve}>
        <section className="card form-card">
          <h2>Select a slot</h2>
          <div className="slot-grid">{slots.map(s => <button type="button" key={s._id} className={`slot-btn ${slotId === s._id ? "selected" : ""}`} onClick={() => setSlotId(s._id)}>{s.number}<small>{s.category}</small></button>)}</div>
          {!slots.length && <div className="empty">No available slots for this vehicle category.</div>}
        </section>
        <section className="card form-card">
          <h2>Reservation details</h2>
          {error && <div className="error">{error}</div>}
          <label>Vehicle<select required value={vehicleId} onChange={e => { setVehicleId(e.target.value); setSlotId(""); }}><option value="">Select vehicle</option>{vehicles.map(v => <option key={v._id} value={v._id}>{v.registrationNumber} · {v.category}</option>)}</select></label>
          <label>Start date and time<input type="datetime-local" required value={startAt} onChange={e => setStartAt(e.target.value)} /></label>
          <label>Duration<select value={hours} onChange={e => setHours(Number(e.target.value))}>{[1,2,3,4,5,6,8,12,24].map(h => <option key={h} value={h}>{h} hour(s)</option>)}</select></label>
          <div className="charge-summary"><span>Rate</span><strong>₹{lot.hourlyRates[rateKey] || 0}/hr</strong><span>Estimated total</span><strong>₹{(lot.hourlyRates[rateKey] || 0) * hours}</strong></div>
          <button className="btn full" disabled={!slotId}>Confirm reservation</button>
        </section>
      </form>
    </main>
  );
}
