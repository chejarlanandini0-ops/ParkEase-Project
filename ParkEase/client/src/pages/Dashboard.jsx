import React from 'react';
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { MapPin, RefreshCw, Search } from "lucide-react";
import api from "../lib/api";
import { socket } from "../lib/socket";
import ParkingMap from "../components/ParkingMap";

export default function Dashboard() {
  const [params] = useSearchParams();
  const [lots, setLots] = useState([]);
  const [search, setSearch] = useState(params.get("search") || "");
  const [category, setCategory] = useState("four-wheeler");
  const [availability, setAvailability] = useState("");
  const [evCharging, setEvCharging] = useState(false);
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState("name");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const load = async () => {
    try {
      const r = await api.get("/lots", { params: { search, category, availability, evCharging, minPrice, maxPrice, sort } });
      setLots(r.data);
      setError("");
    } catch (e) {
      setError(e.response?.data?.message || "Could not load parking data");
    }
  };
  useEffect(() => { load(); }, [search, category, availability, evCharging, minPrice, maxPrice, sort]);
  useEffect(() => {
    const update = () => load();
    socket.on("availability:update", update);
    return () => socket.off("availability:update", update);
  }, [search, category, availability, evCharging, minPrice, maxPrice, sort]);
  const rateKey = category === "two-wheeler" ? "twoWheeler" : category === "ev" ? "ev" : "fourWheeler";
  return (
    <main className="container">
      <section className="hero compact"><div><div className="eyebrow">SMART PARKING, MADE SIMPLE</div><h1>Find your parking,<br /><span>without the hassle.</span></h1></div></section>
      <section className="search-panel card">
        <div className="search-field"><Search size={19} /><input placeholder="Search location or parking name" value={search} onChange={e => setSearch(e.target.value)} /></div>
        <select value={category} onChange={e => setCategory(e.target.value)}><option value="two-wheeler">Two-wheeler</option><option value="four-wheeler">Four-wheeler</option><option value="ev">Electric vehicle</option></select>
        <select value={availability} onChange={e => setAvailability(e.target.value)}><option value="">Any availability</option><option value="available">Available</option><option value="full">Full</option></select>
        <select value={sort} onChange={e => setSort(e.target.value)}><option value="name">Sort: Name</option><option value="price-low">Price: Low to high</option><option value="price-high">Price: High to low</option><option value="availability">Most available</option></select>
        <input type="number" min="0" placeholder="Minimum price" value={minPrice} onChange={e => setMinPrice(e.target.value)} />
        <input type="number" min="0" placeholder="Maximum price" value={maxPrice} onChange={e => setMaxPrice(e.target.value)} />
        <label className="check-label"><input type="checkbox" checked={evCharging} onChange={e => setEvCharging(e.target.checked)} /> EV charging</label>
      </section>
      {error && <div className="error">{error}</div>}
      <ParkingMap lots={lots} onSelect={lot => navigate(`/lots/${lot._id}`)} />
      <div className="section-heading"><div><div className="eyebrow">PARKING NEAR YOU</div><h2>Available parking lots</h2></div><button className="outline-btn" onClick={load}><RefreshCw size={16} /> Refresh</button></div>
      <div className="lot-grid">
        {lots.map(lot => (
          <article className="card lot-card" key={lot._id}>
            <div className="lot-top"><div className="lot-icon"><MapPin /></div><span className="available">{lot.availableSlots} available</span></div>
            <h3>{lot.name}</h3><p className="muted"><MapPin size={14} /> {lot.address}</p><p>{lot.description}</p>
            <div className="lot-bottom"><div><small>Starting from</small><strong>₹{lot.hourlyRates[rateKey]}/hr</strong></div><button className="btn" disabled={!lot.availableSlots} onClick={() => navigate(`/lots/${lot._id}`)}>{lot.availableSlots ? "Select slot" : "Full"}</button></div>
          </article>
        ))}
      </div>
      {!lots.length && <div className="empty card">No matching parking lots found.</div>}
    </main>
  );
}
