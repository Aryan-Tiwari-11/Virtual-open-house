import { useState, useContext, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import axios from "axios";
import { AuthContext } from "../context/AuthContext";
import "../styles/Auth.css";

export default function CreateShowcase() {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = localStorage.getItem("token");

  const [properties, setProperties] = useState([]);
  const [propertyId, setPropertyId] = useState(searchParams.get("property") || "");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [scheduledTime, setScheduledTime] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (!token || user?.role !== "Agent") {
      navigate("/login");
      return;
    }

    // Fetch properties
    const fetchProperties = async () => {
      try {
        const res = await axios.get("http://localhost:8000/api/properties/");
        setProperties(res.data);
      } catch (err) {
        console.error("Failed to load properties");
      }
    };

    fetchProperties();
  }, [token, user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await axios.post(
        "http://localhost:8000/api/properties/showcases",
        {
          propertyId,
          title,
          description,
          scheduledTime
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      setSuccess("Showcase created successfully!");
      setTimeout(() => {
        navigate(`/agent/${res.data._id}`);
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to create showcase");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <form className="auth-form" onSubmit={handleSubmit} style={{ maxWidth: "600px" }}>
        <h2>✨ Create Showcase</h2>
        {error && (
          <div
            style={{
              color: "#f44336",
              marginBottom: "15px",
              padding: "10px",
              background: "#ffebee",
              borderRadius: "6px"
            }}
          >
            {error}
          </div>
        )}
        {success && (
          <div
            style={{
              color: "#4CAF50",
              marginBottom: "15px",
              padding: "10px",
              background: "#e8f5e9",
              borderRadius: "6px"
            }}
          >
            {success}
          </div>
        )}

        <label style={{ color: "#333", fontWeight: "bold", marginBottom: "8px", display: "block" }}>
          Select Property
        </label>
        <select
          value={propertyId}
          onChange={(e) => setPropertyId(e.target.value)}
          required
          style={{
            width: "100%",
            padding: "12px",
            marginBottom: "15px",
            border: "2px solid #e0e0e0",
            borderRadius: "8px",
            fontSize: "16px"
          }}
        >
          <option value="">-- Choose a property --</option>
          {properties.map((prop) => (
            <option key={prop._id} value={prop._id}>
              {prop.title} - ${prop.price?.toLocaleString()}
            </option>
          ))}
        </select>

        <input
          type="text"
          placeholder="Showcase Title (e.g., 'Sunday Open House Tour')"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />

        <textarea
          placeholder="Showcase Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          style={{
            width: "100%",
            padding: "12px",
            marginBottom: "15px",
            border: "2px solid #e0e0e0",
            borderRadius: "8px",
            fontFamily: "inherit",
            fontSize: "16px",
            minHeight: "100px"
          }}
        />

        <label style={{ color: "#333", fontWeight: "bold", marginBottom: "8px", display: "block" }}>
          Scheduled Time
        </label>
        <input
          type="datetime-local"
          value={scheduledTime}
          onChange={(e) => setScheduledTime(e.target.value)}
          required
          style={{
            width: "100%",
            padding: "12px",
            marginBottom: "15px",
            border: "2px solid #e0e0e0",
            borderRadius: "8px",
            fontSize: "16px"
          }}
        />

        <button type="submit" disabled={loading || !propertyId}>
          {loading ? "Creating..." : "Create Showcase"}
        </button>
      </form>
    </div>
  );
}
