import { useRef } from "react";
import "./BusCarousel.css";

import bus1 from "../assets/bus.jpg";
import travelers from "../assets/baner.png";

const offers = [
  {
    title: "Save up to Rs.300 in AP, Telangana routes",
    code: "SUPERHIT",
    img: bus1,
    color: "#ffe5e5",
  },
  {
    title: "Save up to Rs 300 on Karnataka routes",
    code: "CASH300",
    img: travelers,
    color: "#e6e6ff",
  },
  {
    title: "Save upto Rs 500 with Axis Bank",
    code: "AXIS500",
    img: bus1,
    color: "#ffe6f2",
  },
  {
    title: "Save upto Rs 200 with AU Bank",
    code: "AUBUS200",
    img: travelers,
    color: "#efe6ff",
  },
];

const BusCarousel = () => {
  const scrollRef = useRef();

  const scroll = (direction) => {
    const amount = 320;

    if (direction === "left") {
      scrollRef.current.scrollBy({
        left: -amount,
        behavior: "smooth",
      });
    } else {
      scrollRef.current.scrollBy({
        left: amount,
        behavior: "smooth",
      });
    }
  };

  return (
    <div className="carousel-wrapper">

      <h2 className="offer-title">🔥 Trending Bus Offers</h2>

      <div className="carousel-container">

        <button
          className="arrow left"
          onClick={() => scroll("left")}
        >
          ❮
        </button>

        <div className="carousel" ref={scrollRef}>
          {offers.map((offer, i) => (
            <div
              key={i}
              className="offer-card"
              style={{ background: offer.color }}
            >
              <span className="bus-tag">Bus</span>

              <h3>{offer.title}</h3>

              <p className="valid">Valid till 28 Feb</p>

              <div className="card-bottom">
                <button className="code">
                  🏷 {offer.code}
                </button>

                <img src={offer.img} alt="" />
              </div>
            </div>
          ))}
        </div>

        <button
          className="arrow right"
          onClick={() => scroll("right")}
        >
          ❯
        </button>

      </div>
    </div>
  );
};

export default BusCarousel;
