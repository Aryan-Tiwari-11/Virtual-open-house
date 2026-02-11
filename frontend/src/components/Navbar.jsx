import { useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav
      style={{
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        padding: "15px 30px",
        color: "white",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        boxShadow: "0 2px 10px rgba(0,0,0,0.1)"
      }}
    >
      <Link
        to="/"
        style={{
          color: "white",
          textDecoration: "none",
          fontSize: "22px",
          fontWeight: "bold"
        }}
      >
        🏠 Virtual Open House
      </Link>

      <div style={{ display: "flex", gap: "20px", alignItems: "center" }}>
        {user?.token ? (
          <>
            <span style={{ fontSize: "14px" }}>
              👤 {user?.name} ({user?.role})
            </span>
            <button
              onClick={handleLogout}
              style={{
                padding: "8px 15px",
                background: "rgba(255,255,255,0.2)",
                color: "white",
                border: "2px solid white",
                borderRadius: "6px",
                cursor: "pointer",
                fontWeight: "bold",
                fontSize: "14px"
              }}
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link
              to="/login"
              style={{
                color: "white",
                textDecoration: "none",
                fontWeight: "bold",
                fontSize: "14px"
              }}
            >
              Login
            </Link>
            <Link
              to="/register"
              style={{
                color: "white",
                textDecoration: "none",
                fontWeight: "bold",
                fontSize: "14px",
                padding: "8px 15px",
                background: "rgba(255,255,255,0.2)",
                borderRadius: "6px"
              }}
            >
              Register
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}
