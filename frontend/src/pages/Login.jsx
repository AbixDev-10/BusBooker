import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Auth.css"; // IMPORTANT

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const closeModal = () => {
    navigate("/");
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      await login(email, password);
      navigate("/");
    } catch (err) {
      setError(
        err?.response?.data?.message || "Invalid email or password"
      );
    }
  };

  return (
    <div className="auth-overlay">
      <div className="auth-modal">

        {/* ❌ CLOSE BUTTON */}
        <button className="close-btn" onClick={closeModal}>
          ×
        </button>

        <h2>Welcome Back </h2>
        <p className="auth-subtitle">
          Login to continue booking your tickets
        </p>

        {error && <p className="error">{error}</p>}

        <form onSubmit={onSubmit} className="auth-form">
          <input
            type="email"
            placeholder="Enter Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Enter Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button className="auth-btn" type="submit">
            Login
          </button>
        </form>

        <p className="switch-auth">
          New user? <Link to="/register">Create Account</Link>
        </p>

      </div>
    </div>
  );
};

export default Login;
