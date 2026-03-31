import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import api from "../services/api";
import BusCard from "../components/BusCard";
import "./BusList.css";


const BusList = () => {
  const location = useLocation();
  const [buses, setBuses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

   useEffect(() => {
    const elements = document.querySelectorAll(".scroll-animate");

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
  }, []);

  useEffect(() => {
    const fetchBuses = async () => {
      try {
        setLoading(true);
        const { data } = await api.get(`/buses${location.search}`);
        setBuses(data);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to fetch buses");
      } finally {
        setLoading(false);
      }
    };

    fetchBuses();
  }, [location.search]);

  if (loading) return <p className="status-text">Loading buses...</p>;
  if (error) return <p className="status-text">{error}</p>;

  return (
    <div className="buslist-page">
      <h2 className="buslist-title">Available Buses</h2>

      {buses.length === 0 ? (
        <p className="status-text">No buses found for this route/date.</p>
      ) : (
        <div className="bus-grid">
          {buses.map((bus) => (
            <BusCard key={bus._id} bus={bus} />
          ))}
        </div>
      )}
    </div>
  );
};

export default BusList;
