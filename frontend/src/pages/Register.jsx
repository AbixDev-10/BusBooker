import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Auth.css";

const Register = () => {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleClose = () => {
    navigate("/");
  };

  const onSubmit = async (e) => {
    e.preventDefault();

    if (loading) return; // prevents double submit

    setError("");
    setLoading(true);

    try {
      await register(form.name, form.email, form.password);

      navigate("/");
    } catch (err) {
      console.log(err);

      // safer error handling
      setError(
        err?.response?.data?.message ||
        err?.message ||
        "Registration failed. Try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-overlay">
      <div className="auth-modal">

        {/* CLOSE */}
        <button className="close-btn" onClick={handleClose}>
          ×
        </button>

        <h2>Create Account</h2>

        {error && <p className="error">{error}</p>}

        <form onSubmit={onSubmit} className="auth-form">

          <input
            placeholder="Name"
            value={form.name}
            onChange={(e) =>
              setForm({ ...form, name: e.target.value })
            }
            required
          />

          <input
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={(e) =>
              setForm({ ...form, email: e.target.value })
            }
            required
          />

          <input
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={(e) =>
              setForm({ ...form, password: e.target.value })
            }
            required
          />

          <button className="auth-btn" type="submit">
            {loading ? "Creating Account..." : "Create Account"}
          </button>

        </form>

        <p className="switch-auth">
          Already registered? <Link to="/login">Login</Link>
        </p>

      </div>
    </div>
  );
};

export default Register;
