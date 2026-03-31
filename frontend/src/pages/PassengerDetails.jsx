import { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./PassengerDetails.css";

const PassengerDetails = () => {
  const navigate = useNavigate();
  const { state } = useLocation();
  const [error, setError] = useState("");

  const selectedSeats = useMemo(
    () => state?.selectedSeats || [],
    [state?.selectedSeats]
  );

  const [passengers, setPassengers] = useState(
    selectedSeats.map((seat) => ({
      name: "",
      age: "",
      gender: "Male",
      seatNumber: seat,
    }))
  );

  if (!state?.bus || selectedSeats.length === 0) {
    return <p className="error">Invalid flow. Please select seats first.</p>;
  }

  const updatePassenger = (index, field, value) => {
    const next = [...passengers];
    next[index] = { ...next[index], [field]: value };
    setPassengers(next);
  };

  const onContinue = () => {
    const invalid = passengers.some(
      (p) => !p.name || !p.age || Number(p.age) <= 0
    );

    if (invalid) {
      setError("Please fill valid details for all passengers.");
      return;
    }

    navigate("/payment", {
      state: {
        bus: state.bus,
        selectedSeats,
        passengers: passengers.map((p) => ({
          ...p,
          age: Number(p.age),
        })),
      },
    });
  };

  return (
    <div className="passenger-page">
      <div className="passenger-wrapper">
        <h2 className="title">Passenger Details</h2>

        {error && <p className="error">{error}</p>}

        {passengers.map((passenger, index) => (
          <div className="passenger-card" key={passenger.seatNumber}>
            <h4>Seat {passenger.seatNumber}</h4>

            <input
              type="text"
              placeholder="Name"
              value={passenger.name}
              onChange={(e) =>
                updatePassenger(index, "name", e.target.value)
              }
            />

            <input
              type="number"
              placeholder="Age"
              value={passenger.age}
              onChange={(e) =>
                updatePassenger(index, "age", e.target.value)
              }
            />

            <select
              value={passenger.gender}
              onChange={(e) =>
                updatePassenger(index, "gender", e.target.value)
              }
            >
              <option>Male</option>
              <option>Female</option>
              <option>Other</option>
            </select>
          </div>
        ))}

        <button className="pay-btn" onClick={onContinue}>
          Proceed to Payment
        </button>
      </div>
    </div>
  );
};

export default PassengerDetails;
