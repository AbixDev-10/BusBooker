import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import "./Payment.css";

const loadRazorpayScript = () =>
  new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

const Payment = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadRazorpayScript();
  }, []);

  if (!state?.bus || !state?.selectedSeats || !state?.passengers) {
    return <p>Invalid booking flow. Please start again.</p>;
  }

  const totalAmount = state.bus.price * state.selectedSeats.length;

  const handlePayment = async () => {
    try {
      console.log("USER DATA:", user);
      setLoading(true);
      setError("");

      // 🔒 1. Validate Razorpay key
      const razorpayKey = import.meta.env.VITE_RAZORPAY_KEY_ID;
      if (!razorpayKey) {
        throw new Error("Razorpay key missing");
      }

      // 🔒 2. Ensure SDK loaded
      const isLoaded = await loadRazorpayScript();
      if (!isLoaded) {
        throw new Error("Razorpay SDK failed to load");
      }

      // 🔒 3. Create order
      const res = await api.post(
  "/bookings/create-order",
  {
    busId: state.bus._id,
    seats: state.selectedSeats,
    passengers: state.passengers,
  },
  {
    headers: {
      Authorization: `Bearer ${user?.token}`,
    },
  }
);

      const { order, bookingId } = res.data;

      if (!order || !order.id) {
        throw new Error("Invalid order response from server");
      }

      // 🔒 4. Razorpay options
      const options = {
        key: razorpayKey,
        amount: order.amount,
        currency: order.currency,
        name: "BusBooker",
        description: "Bus Ticket Booking",
        order_id: order.id,

        handler: async (response) => {
          try {
            const verifyRes = await api.post(
  "/bookings/verify-payment",
  {
    bookingId,
    razorpay_order_id: response.razorpay_order_id,
    razorpay_payment_id: response.razorpay_payment_id,
    razorpay_signature: response.razorpay_signature,
  },
  {
    headers: {
      Authorization: `Bearer ${user?.token}`,
    },
  }
);

            navigate("/confirmation", {
              state: { booking: verifyRes.data.booking },
            });
          } catch (verifyErr) {
            setError(
              verifyErr.response?.data?.message ||
                "Payment verification failed"
            );
          }
        },

        prefill: {
          name: user?.name || "",
          email: user?.email || "",
        },

        theme: {
          color: "#D84E55",
        },

        modal: {
          ondismiss: () => {
            setError("Payment cancelled");
          },
        },
      };

      // 🔒 5. Open Razorpay
      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (err) {
      console.error("Payment Error:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to initiate payment"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="payment-page">
      <div className="payment-card">
        <h2>Payment</h2>

        <p className="amount">
          Total Amount: <strong>INR {totalAmount}</strong>
        </p>

        {error && <p className="error">{error}</p>}

        <button
          className="pay-btn"
          onClick={handlePayment}
          disabled={loading}
        >
          {loading ? "Processing..." : "Pay with Razorpay"}
        </button>
      </div>
    </div>
  );
};

export default Payment;
