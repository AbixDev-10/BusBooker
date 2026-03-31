import { useEffect, useState } from "react";
import api from "../services/api";
import "./Dashboard.css";

const Dashboard = () => {
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState("");

  const fetchBookings = async () => {
    try {
      const { data } = await api.get("/bookings/my");
      setBookings(data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch bookings");
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  // ============ SCROLL-UP ANIMATION =============
  useEffect(() => {
    const elements = document.querySelectorAll(".card");

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("show");
          }
        });
      },
      { threshold: 0.2 }
    );

    elements.forEach((el) => observer.observe(el));
  }, [bookings]);
  // ==============================================

  const cancelBooking = async (id) => {
    try {
      await api.put(`/bookings/${id}/cancel`);
      fetchBookings();
    } catch (err) {
      setError(err.response?.data?.message || "Cancellation failed");
    }
  };

  return (
    <div className="page">
      <h2>My Bookings</h2>
      {error && <p className="error">{error}</p>}
      {bookings.length === 0 ? (
        <p>No bookings found.</p>
      ) : (
        bookings.map((booking, index) => (
          <div
            className="card"
            key={booking._id}
            style={{ transitionDelay: `${index * 0.1}s` }} // stagger effect
          >
            <p>PNR: {booking.pnr || "Pending"}</p>
            <p>Bus: {booking.bus?.name}</p>
            <p>Status: {booking.status}</p>
            <p>Seats: {booking.seats.join(", ")}</p>
            {(booking.status === "CONFIRMED" || booking.status === "PENDING") && (
              <button
                className="btn btn-danger"
                onClick={() => cancelBooking(booking._id)}
              >
                Cancel
              </button>
            )}
          </div>
        ))
      )}
    </div>
  );
};

export default Dashboard;