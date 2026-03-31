import { useEffect, useState } from "react";
import api from "../services/api";

const initialBus = {
  name: "",
  fromCity: "",
  toCity: "",
  journeyDate: "",
  departureTime: "",
  arrivalTime: "",
  totalSeats: 40,
  price: 500,
};

const AdminPanel = () => {
  const [buses, setBuses] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [form, setForm] = useState(initialBus);
  const [editingId, setEditingId] = useState("");
  const [error, setError] = useState("");

  const fetchData = async () => {
    try {
      const [busRes, bookingRes] = await Promise.all([
        api.get("/buses/admin/all"),
        api.get("/bookings/all"),
      ]);
      setBuses(busRes.data || []);
      setBookings(bookingRes.data || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch admin data");
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const onSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/buses/${editingId}`, form);
      } else {
        await api.post("/buses", form);
      }
      setForm(initialBus);
      setEditingId("");
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save bus");
    }
  };

  const onEdit = (bus) => {
    setEditingId(bus._id);
    setForm({
      ...bus,
      journeyDate: new Date(bus.journeyDate).toISOString().slice(0, 10),
    });
  };

  const onDelete = async (id) => {
    try {
      await api.delete(`/buses/${id}`);
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete bus");
    }
  };

  return (
    <div className="page">
      <h2>Admin Panel</h2>
      {error && <p className="error">{error}</p>}

      <form className="form-grid" onSubmit={onSubmit}>
        <input placeholder="Bus Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        <input placeholder="From City" value={form.fromCity} onChange={(e) => setForm({ ...form, fromCity: e.target.value })} required />
        <input placeholder="To City" value={form.toCity} onChange={(e) => setForm({ ...form, toCity: e.target.value })} required />
        <input type="date" value={form.journeyDate} onChange={(e) => setForm({ ...form, journeyDate: e.target.value })} required />
        <input placeholder="Departure Time (HH:mm)" value={form.departureTime} onChange={(e) => setForm({ ...form, departureTime: e.target.value })} required />
        <input placeholder="Arrival Time (HH:mm)" value={form.arrivalTime} onChange={(e) => setForm({ ...form, arrivalTime: e.target.value })} required />
        <input type="number" placeholder="Total Seats" value={form.totalSeats} onChange={(e) => setForm({ ...form, totalSeats: Number(e.target.value) })} required />
        <input type="number" placeholder="Price" value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} required />
        <button className="btn" type="submit">
          {editingId ? "Update Bus" : "Add Bus"}
        </button>
      </form>

      <h3>All Bookings</h3>
      {bookings.map((booking) => (
        <div className="card" key={booking._id}>
          <p>User: {booking.user?.name}</p>
          <p>Bus: {booking.bus?.name}</p>
          <p>PNR: {booking.pnr || "Pending"}</p>
          <p>Status: {booking.status}</p>
          <p>Seats: {booking.seats.join(", ")}</p>
        </div>
      ))}

      <h3>Manage Buses</h3>
      {buses.map((bus) => (
        <div className="card" key={bus._id}>
          <p>
            {bus.name} | {bus.fromCity} to {bus.toCity}
          </p>
          <button className="btn btn-sm" onClick={() => onEdit(bus)}>
            Edit
          </button>
          <button className="btn btn-danger btn-sm" onClick={() => onDelete(bus._id)}>
            Delete
          </button>
        </div>
      ))}
    </div>
  );
};

export default AdminPanel;
