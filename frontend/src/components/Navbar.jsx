import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Navbar.css";

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <div className="nav-container">

        {/* LOGO */}
        <Link to="/" className="logo">
          BusBooker
        </Link>

        {/* LINKS */}
        <div className="nav-links">
          <Link to="/">Home</Link>

          {user && <Link to="/dashboard">Dashboard</Link>}

          {user?.role === "admin" && (
            <Link to="/admin">Admin</Link>
          )}

          {!user ? (
            <>
              <Link to="/login">Login</Link>

              <Link to="/register" className="register-btn">
                Register
              </Link>
            </>
          ) : (
            <button onClick={handleLogout} className="logout-btn">
              Logout
            </button>
          )}
        </div>

      </div>
    </nav>
  );
};

export default Navbar;
