import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../services/api";
import SeatLayout from "../components/SeatLayout";
import { useAuth } from "../context/AuthContext";
import "./SeatSelection.css";

const SeatSelection = () => {
  const { busId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [bus, setBus] = useState(null);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [error, setError] = useState("");
  const [lockExpiresAt, setLockExpiresAt] = useState("");

  useEffect(() => {
    const loadBus = async () => {
      try {
        const { data } = await api.get(`/buses/${busId}`);
        setBus(data);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load bus");
      }
    };
    loadBus();
  }, [busId]);

  const lockedByOthers = useMemo(() => {
    if (!bus) return [];
    return bus.seatLocks
      .filter((lock) => String(lock.user) !== String(user?.id))
      .map((lock) => lock.seatNumber);
  }, [bus, user?.id]);

  const onSelectSeat = (seat) => {
    setSelectedSeats((prev) =>
      prev.includes(seat)
        ? prev.filter((s) => s !== seat)
        : [...prev, seat]
    );
  };

  const onContinue = async () => {
    if (!user) {
      navigate("/login");
      return;
    }

    if (selectedSeats.length === 0) {
      setError("Please select at least one seat");
      return;
    }

    try {
      const { data } = await api.post("/bookings/lock-seats", {
        busId,
        seats: selectedSeats,
      });

      setLockExpiresAt(data.lockExpiresAt);

      navigate("/passenger-details", {
        state: {
          bus,
          selectedSeats,
          lockExpiresAt: data.lockExpiresAt,
        },
      });
    } catch (err) {
      setError(err.response?.data?.message || "Seat locking failed");
    }
  };

  if (!bus) return <p>Loading seat layout...</p>;

  return (
    <div className="seat-page">
      <div className="seat-card">
        <h2 className="seat-title">Seat Selection – {bus.name}</h2>

        {error && <p className="error">{error}</p>}

        {lockExpiresAt && (
          <p className="lock-time">
            Seats locked till:{" "}
            {new Date(lockExpiresAt).toLocaleTimeString()}
          </p>
        )}

        <SeatLayout
          totalSeats={bus.totalSeats}
          bookedSeats={bus.bookedSeats}
          lockedSeats={lockedByOthers}
          selectedSeats={selectedSeats}
          onSelectSeat={onSelectSeat}
        />

        <div className="seat-footer">
          <p>
            <strong>Selected:</strong>{" "}
            {selectedSeats.join(", ") || "None"}
          </p>

          <button className="continue-btn" onClick={onContinue}>
            Continue
          </button>
        </div>
      </div>
    </div>
  );
};

export default SeatSelection;
