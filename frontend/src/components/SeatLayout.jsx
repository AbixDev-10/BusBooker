const SeatLayout = ({ totalSeats, bookedSeats, lockedSeats, selectedSeats, onSelectSeat }) => {

  const seats = Array.from({ length: totalSeats }, (_, i) => `S${i + 1}`);

  const renderSeat = (seat) => {
    const isBooked = bookedSeats.includes(seat);
    const isLocked = lockedSeats.includes(seat);
    const isSelected = selectedSeats.includes(seat);

    return (
      <button
        key={seat}
        className={`seat 
        ${isBooked ? "booked" : ""} 
        ${isLocked ? "locked" : ""} 
        ${isSelected ? "selected" : ""}`}
        disabled={isBooked || isLocked}
        onClick={() => onSelectSeat(seat)}
      >
        🪑
      </button>
    );
  };

  return (
    <div className="seat-grid">
      {seats.map((seat) => renderSeat(seat))}
    </div>
  );
};

export default SeatLayout;