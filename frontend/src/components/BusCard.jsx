import { useNavigate } from "react-router-dom";
import "./BusCard.css";

const busImages = {
  "KSRTC Non-AC": "/images/ksrtc.jpg",
  "SETC AC Sleeper": "/images/setc.jpg",
  "Private Semi-Sleeper": "/images/private.jpg",
  "Volvo AC Sleeper": "/images/volvo.jpg",
};

const BusCard = ({ bus }) => {
  const navigate = useNavigate();

  // ✅ Correct image selection
  const imageSrc = busImages[bus.name] || "/images/ksrtc.jpg";

  return (
    <div className="bus-card">
      {/* Bus Image */}
      <img
        src={imageSrc}
        alt={bus.name}
        className="bus-image"
      />

      {/* Bus Details */}
      <h3 className="bus-name">{bus.name}</h3>

      <p className="route">
        {bus.fromCity} → {bus.toCity}
      </p>

      <p className="time">
        Departure: {bus.departureTime} | Arrival: {bus.arrivalTime}
      </p>

      <p className="price">Price: INR {bus.price}</p>

      <p className="seats">Available Seats: {bus.availableSeats}</p>

      <button
        className="book-btn"
        onClick={() => navigate(`/seat-selection/${bus._id}`)}
        disabled={bus.availableSeats <= 0}
      >
        Select Seats
      </button>
    </div>
  );
};

export default BusCard;
