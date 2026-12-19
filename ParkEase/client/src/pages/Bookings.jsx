
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { QRCodeCanvas } from "qrcode.react";
import api from "../lib/api";

export default function Bookings() {
  const [rows, setRows] = useState([]);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const load = () => {
    api.get("/bookings")
      .then((r) => setRows(r.data))
      .catch((e) => {
        setError(e.response?.data?.message || "Unable to load bookings");
      });
  };

  useEffect(() => {
    load();
  }, []);

  const cancel = async (id) => {
    setError("");
    try {
      await api.patch(`/bookings/${id}/cancel`);
      load();
    } catch (e) {
      setError(e.response?.data?.message || "Cancellation failed");
    }
  };

  const extend = async (id) => {
    const hours = Number(
      prompt("How many additional hours? (1–12)", "1")
    );

    if (!hours || hours < 1 || hours > 12) return;

    setError("");
    try {
      await api.patch(`/bookings/${id}/extend`, { hours });
      load();
    } catch (e) {
      setError(e.response?.data?.message || "Extension failed");
    }
  };

  return (
    <main className="container">
      <div className="eyebrow">RESERVATION HISTORY</div>
      <h1>My bookings</h1>

      {error && <div className="error">{error}</div>}

      <div className="booking-list">
        {rows.map((b) => {
          const isPaid =
            b.paid === true || b.paymentStatus === "paid";

          return (
            <article className="card booking-card" key={b._id}>
              <div className="booking-info">
                <span className={`status ${b.status}`}>
                  {b.status}
                </span>

                <h3>{b.lot?.name || "Parking lot"}</h3>

                <p className="muted">{b.lot?.address}</p>

                <p>
                  <strong>Vehicle:</strong>{" "}
                  {b.vehicle?.registrationNumber}
                </p>

                <p>
                  <strong>Slot:</strong>{" "}
                  {b.lot?.slots?.find(
                    (s) => s._id === b.slot
                  )?.number || "Reserved"}
                </p>

                <p>
                  <strong>From:</strong>{" "}
                  {new Date(b.startAt).toLocaleString()}
                </p>

                <p>
                  <strong>Until:</strong>{" "}
                  {new Date(b.endAt).toLocaleString()}
                </p>

                <p>
                  <strong>Amount:</strong> ₹{b.amount}
                </p>

                <p>
                  <strong>Payment:</strong>{" "}
                  {isPaid
                    ? "Paid"
                    : b.paymentStatus || "Pending"}
                </p>

                <div className="button-row">
                  {b.status === "booked" && !isPaid && (
                    <button
                      className="btn"
                      onClick={() =>
                        navigate(`/payment/${b._id}`)
                      }
                    >
                      Pay Now
                    </button>
                  )}

                  {b.status === "booked" && (
                    <button
                      className="outline-btn"
                      onClick={() => cancel(b._id)}
                    >
                      Cancel (within 5 min)
                    </button>
                  )}

                  {["booked", "active"].includes(b.status) &&
                    isPaid && (
                      <button
                        className="btn"
                        onClick={() => extend(b._id)}
                      >
                        Extend booking
                      </button>
                    )}
                </div>
              </div>

              {isPaid && b.status !== "cancelled" && (
                <div className="qr-box">
                  <QRCodeCanvas value={b.qrPayload || b.qrToken} size={132} />
                  <small>Show QR at entry/exit</small>
                </div>
              )}
            </article>
          );
        })}
      </div>

      {!rows.length && (
        <div className="empty card">
          You have no bookings yet. Explore parking lots to reserve a space.
        </div>
      )}
    </main>
  );
}
