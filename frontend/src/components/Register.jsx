import { useState, useContext } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import "../styles/Auth.css";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("Buyer");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    
    // Validate inputs
    if (!name.trim() || !email.trim() || !password.trim()) {
      setError("All fields are required");
      return;
    }
    
    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }
    
    setLoading(true);

    try {
      const registerRes = await axios.post(
        "http://localhost:8000/api/auth/register",
        {
          name: name.trim(),
          email: email.trim(),
          password,
          role,
          phone: phone.trim()
        },
        {
          headers: {
            "Content-Type": "application/json"
          }
        }
      );

      // Auto-login after successful registration
      const loginRes = await axios.post(
        "http://localhost:8000/api/auth/login",
        {
          email: email.trim(),
          password
        },
        {
          headers: {
            "Content-Type": "application/json"
          }
        }
      );

      login(loginRes.data.token, loginRes.data.name, loginRes.data.role, loginRes.data.userId, loginRes.data.email);
      navigate("/");
      setLoading(false);
    } catch (err) {
      console.error("Register/Login error:", err.response?.data || err.message);
      setError(err.response?.data?.error || "Registration failed. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <form className="auth-form" onSubmit={handleSubmit}>
        <h2>Register</h2>
        {error && <div style={{ color: '#f44336', marginBottom: '15px', padding: '10px', background: '#ffebee', borderRadius: '6px' }}>{error}</div>}
        <input
          placeholder="Full Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <input
          type="tel"
          placeholder="Phone Number (Optional)"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
        <select value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="Buyer">👨‍💼 Buyer (Looking for properties)</option>
          <option value="Agent">🏠 Agent (Selling properties)</option>
        </select>
        <button type="submit" disabled={loading}>
          {loading ? "Creating account..." : "Register & Login"}
        </button>
        <div className="auth-link">
          Already have an account? <Link to="/login">Login</Link>
        </div>
      </form>
    </div>
  );
}
