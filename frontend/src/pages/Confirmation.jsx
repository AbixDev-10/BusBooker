import { useLocation } from "react-router-dom";

const Confirmation = () => {
  const { state } = useLocation();
  const booking = state?.booking;

  if (!booking) {
    return <p>No booking found. Please complete payment first.</p>;
  }

  const downloadTicket = () => {
    const content = `
Booking Confirmed
PNR: ${booking.pnr}
Bus: ${booking.bus?.name}
Route: ${booking.bus?.fromCity} -> ${booking.bus?.toCity}
Journey Date: ${new Date(booking.journeyDate).toDateString()}
Seats: ${booking.seats.join(", ")}
Passengers: ${booking.passengers.map((p) => `${p.name} (${p.seatNumber})`).join(", ")}
Amount: INR ${booking.totalAmount}
Status: ${booking.status}
`;
    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ticket-${booking.pnr}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="page">
      <h2>Booking Confirmed</h2>
      <p>PNR: {booking.pnr}</p>
      <p>Bus: {booking.bus?.name}</p>
      <p>
        Route: {booking.bus?.fromCity} to {booking.bus?.toCity}
      </p>
      <p>Seats: {booking.seats.join(", ")}</p>
      <p>Amount Paid: INR {booking.totalAmount}</p>
      <button className="btn" onClick={downloadTicket}>
        Download Ticket
      </button>
    </div>
  );
};

export default Confirmation;
