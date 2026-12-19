import React from 'react';
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { MapPin, Search, ShieldCheck, Zap } from "lucide-react";
import api from "../lib/api";

export default function Home() {
  const [lots, setLots] = useState([]);
  const [search, setSearch] = useState("");
  const navigate = useNavigate();
  useEffect(() => {
    api.get("/lots").then(r => setLots(r.data.slice(0, 3))).catch(() => setLots([]));
  }, []);
  const submit = e => {
    e.preventDefault();
    navigate(`/explore${search ? `?search=${encodeURIComponent(search)}` : ""}`);
  };
  return (
    <main>
      <section className="landing-hero">
        <div className="landing-copy">
          <div className="eyebrow">INTELLIGENT PARKING MANAGEMENT</div>
          <h1>Park smarter.<br /><span>Arrive sooner.</span></h1>
          <p>Search verified parking facilities, choose a slot, pay securely and use your booking QR at entry.</p>
          <form className="landing-search" onSubmit={submit}>
            <Search size={20} />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search a location or parking facility" />
            <button className="btn">Explore parking</button>
          </form>
          <div className="trust-row"><span><ShieldCheck /> Secure booking</span><span><Zap /> Real-time availability</span></div>
        </div>
      </section>
      <section className="container landing-section">
        <div className="section-heading"><div><div className="eyebrow">AVAILABLE NOW</div><h2>Popular parking facilities</h2></div></div>
        <div className="lot-grid">
          {lots.map(lot => (
            <article className="card lot-card" key={lot._id}>
              <div className="lot-top"><div className="lot-icon"><MapPin /></div><span className="available">{lot.availableSlots} available</span></div>
              <h3>{lot.name}</h3><p className="muted"><MapPin size={14} /> {lot.address}</p>
              <p>{lot.description}</p>
              <button className="btn" onClick={() => navigate(`/explore`)}>View parking</button>
            </article>
          ))}
        </div>
        {!lots.length && <div className="empty card">Parking facilities will appear here when the database is available.</div>}
      </section>
    </main>
  );
}
