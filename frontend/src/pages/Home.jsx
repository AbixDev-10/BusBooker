import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import bg from "../assets/bus.jpg";
import travelers from "../assets/baner.png";

import superhit from "../assets/superhit.jpeg";
import cash from "../assets/cash.jpeg";
import axis from "../assets/axis.jpeg";
import aubank from "../assets/au.jpeg";
import { Facebook, Instagram, Twitter, Linkedin } from "lucide-react";

import "./Home.css";

const Home = () => {
  const navigate = useNavigate();
  const carouselRef = useRef(null);

  const [form, setForm] = useState({
    fromCity: "",
    toCity: "",
    journeyDate: "",
  });

  // ================= SCROLL ANIMATION LOGIC =================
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
  // ==========================================================

  const cities = [
    "Chennai",
    "Bangalore",
    "Hyderabad",
    "Coimbatore",
    "Madurai",
    "Salem",
    "Trichy",
    "Tirunelveli"
  ];

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const onSubmit = (e) => {
    e.preventDefault();
    if (!form.fromCity || !form.toCity || !form.journeyDate) {
      alert("Please fill all fields");
      return;
    }
    navigate(`/buses?${new URLSearchParams(form).toString()}`);
  };

  const scrollLeft = () => {
    carouselRef.current.scrollBy({ left: -320, behavior: "smooth" });
  };

  const scrollRight = () => {
    carouselRef.current.scrollBy({ left: 320, behavior: "smooth" });
  };

  return (
    <div className="home">

      {/* HERO */}
      <div className="hero" style={{ backgroundImage: `url(${bg})` }}>
        <div className="overlay" />
        <div className="hero-content">
          <h1>
            India's No.1 Online <br /> Bus Ticket Booking Site
          </h1>

          <form onSubmit={onSubmit} className="search-box">
            <select name="fromCity" value={form.fromCity} onChange={handleChange}>
              <option value="">From City</option>
              {cities.map((city, index) => (
                <option key={index} value={city}>{city}</option>
              ))}
            </select>

            <select name="toCity" value={form.toCity} onChange={handleChange}>
              <option value="">To City</option>
              {cities.map((city, index) => (
                <option key={index} value={city}>{city}</option>
              ))}
            </select>

            <input name="journeyDate" type="date" value={form.journeyDate} onChange={handleChange} />
            <button type="submit">Search Buses</button>
          </form>
        </div>
      </div>

      {/* TRUST */}
      <div className="trust-section scroll-animate">
        <div className="wave wave-top" />
        <div className="trust-banner">
          <div className="trust-content">
            <div>
              <h2>25,000+ people booked from Chennai</h2>
              <p>on BusBooker last month</p>
            </div>
            <div className="trust-image">
              <img src={travelers} alt="travelers" />
            </div>
          </div>
        </div>
        <div className="wave wave-bottom" />
      </div>

      {/* OFFERS CAROUSEL */}
      <div className="offers-section scroll-animate">
        <h2 className="offers-title">Trending Bus Offers </h2>

        <div className="carousel-wrapper">
          <button className="arrow left" onClick={scrollLeft}>❮</button>

          <div className="offers-carousel" ref={carouselRef}>
            <div className="offers-track">
              {[superhit, cash, axis, aubank, superhit, cash, axis, aubank].map((img, i) => (
                <div
                  key={i}
                  className={`offer-card ${["pink","purple","red","blue"][i % 4]}`}
                >
                  <span className="tag">Bus</span>
                  <h3>
                    Save up to Rs.{i % 4 === 2 ? 500 : i % 4 === 3 ? 200 : 300}
                  </h3>
                  <p>
                    {i % 4 === 0 && "AP, Telangana routes"}
                    {i % 4 === 1 && "Karnataka, Tamil Nadu"}
                    {i % 4 === 2 && "with Axis Bank Cards"}
                    {i % 4 === 3 && "with AU Bank Cards"}
                  </p>
                  <button>
                    {["SUPERHIT", "CASH300", "AXIS500", "AUBUS200"][i % 4]}
                  </button>
                  <img src={img} alt="offer" />
                </div>
              ))}
            </div>
          </div>

          <button className="arrow right" onClick={scrollRight}>❯</button>
        </div>
      </div>

      {/* FAQ SECTION */}
      <div className="faq-section scroll-animate">
        <h2 className="faq-title">Frequently Asked Questions</h2>

        <div className="faq-list">
          <details className="faq-item">
            <summary>How can I book bus tickets on BusBooker?</summary>
            <p>
              Enter your source, destination and travel date, choose a bus,
              select seats and complete payment securely.
            </p>
          </details>

          <details className="faq-item">
            <summary>Can I cancel my bus ticket?</summary>
            <p>
              Yes, bus ticket cancellation is allowed as per the cancellation
              policy of the bus operator.
            </p>
          </details>

          <details className="faq-item">
            <summary>Will I get a refund if I cancel my ticket?</summary>
            <p>
              Refunds are processed based on the cancellation time and operator
              rules. Amount will be credited to your original payment method.
            </p>
          </details>

          <details className="faq-item">
            <summary>Is it safe to book tickets online?</summary>
            <p>
              Absolutely. BusBooker uses secure payment gateways and encrypted
              transactions for safety.
            </p>
          </details>

          <details className="faq-item">
            <summary>Do I need to carry a printed ticket?</summary>
            <p>
              No. You can show the SMS or e-ticket on your mobile while boarding.
            </p>
          </details>
        </div>
      </div>

      {/* FOOTER */}
      <footer className="footer scroll-animate">
        <div className="footer-top">
          <div className="footer-col">
            <h3>BusBooker</h3>
            <p>
              India's trusted online bus ticket booking platform.
              Book safe, affordable and comfortable journeys.
            </p>
          </div>

          <div className="footer-col">
            <h4>Quick Links</h4>
            <ul>
              <li>Home</li>
              <li>About Us</li>
              <li>Offers</li>
              <li>FAQ</li>
              <li>Contact</li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Popular Routes</h4>
            <ul>
              <li>Chennai → Bangalore</li>
              <li>Madurai → Chennai</li>
              <li>Coimbatore → Hyderabad</li>
              <li>Bangalore → Kochi</li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Support</h4>
            <ul>
              <li>Help Center</li>
              <li>Cancellation</li>
              <li>Refund Policy</li>
              <li>Terms & Conditions</li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© 2026 BusBooker. All Rights Reserved.</p>

          <div className="social-icons">
            <a href="#" aria-label="Facebook"><Facebook size={20} /></a>
            <a href="#" aria-label="Instagram"><Instagram size={20} /></a>
            <a href="#" aria-label="Twitter"><Twitter size={20} /></a>
            <a href="#" aria-label="LinkedIn"><Linkedin size={20} /></a>
          </div>
        </div>
      </footer>

    </div>
  );
};

export default Home;