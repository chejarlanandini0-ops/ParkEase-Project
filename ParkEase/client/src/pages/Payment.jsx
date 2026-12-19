import React from 'react';
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../lib/api";

const loadRazorpay = () => new Promise(resolve => {
  if (window.Razorpay) return resolve(true);
  const script = document.createElement("script");
  script.src = "https://checkout.razorpay.com/v1/checkout.js";
  script.onload = () => resolve(true);
  script.onerror = () => resolve(false);
  document.body.appendChild(script);
});

export default function Payment() {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    api.get("/bookings").then(r => setBooking(r.data.find(b => b._id === bookingId)))
      .catch(e => setError(e.response?.data?.message || "Could not load booking"));
  }, [bookingId]);
  const pay = async () => {
    setError("");
    setLoading(true);
    try {
      const sdkLoaded = await loadRazorpay();
      if (!sdkLoaded) throw new Error("Razorpay checkout could not load");
      const orderResponse = await api.post(`/bookings/${bookingId}/create-order`);
      const { keyId, order } = orderResponse.data;
      const checkout = new window.Razorpay({
        key: keyId,
        amount: order.amount,
        currency: order.currency,
        name: "ParkEase",
        description: `Parking booking ${bookingId}`,
        order_id: order.id,
        handler: async response => {
          try {
            await api.post(`/bookings/${bookingId}/verify-payment`, response);
            navigate("/bookings");
          } catch (e) {
            setError(e.response?.data?.message || "Payment verification failed");
            setLoading(false);
          }
        },
        theme: { color: "#1769e0" },
        modal: { ondismiss: () => setLoading(false) }
      });
      checkout.open();
    } catch (e) {
      setError(e.response?.data?.message || e.message || "Payment failed");
      setLoading(false);
    }
  };
  if (!booking) return <main className="container"><div className="empty card">{error || "Loading booking..."}</div></main>;
  return (
    <main className="container narrow">
      <section className="card form-card payment-card">
        <div className="eyebrow">SECURE PAYMENT</div><h1>Complete your reservation</h1>
        <p><strong>{booking.lot?.name}</strong></p><p>{booking.lot?.address}</p>
        <p>Vehicle: {booking.vehicle?.registrationNumber}</p><p>Booking time: {new Date(booking.startAt).toLocaleString()}</p>
        <div className="charge-summary"><span>Amount payable</span><strong>₹{booking.amount}</strong></div>
        {error && <div className="error">{error}</div>}
        <button className="btn full" disabled={loading || booking.paid} onClick={pay}>{loading ? "Opening secure checkout..." : booking.paid ? "Payment complete" : "Pay with Razorpay"}</button>
      </section>
    </main>
  );
}
