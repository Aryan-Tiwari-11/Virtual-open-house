import { useEffect, useState, useContext } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import "../styles/PropertyList.css";

export default function PropertyList() {
  const [properties, setProperties] = useState([]);
  const [showcases, setShowcases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [view, setView] = useState("showcases"); // showcases or properties
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const showcasesRes = await axios.get("http://localhost:8000/api/properties/showcases/all");
        const propertiesRes = await axios.get("http://localhost:8000/api/properties/");
        
        setShowcases(showcasesRes.data);
        setProperties(propertiesRes.data);
        setLoading(false);
      } catch (err) {
        setError("Failed to load data");
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const createShowcase = () => {
    if (!token) {
      navigate("/login");
      return;
    }
    if (user?.role !== "Agent") {
      alert("Only agents can create showcases");
      return;
    }
    navigate("/create-showcase");
  };

  if (loading) return <div className="property-container"><p>Loading...</p></div>;

  return (
    <div className="property-container">
      <div className="property-header">
        <h2>🏠 Virtual Open House Showcase</h2>
        <p>Join live showcases or browse properties</p>
        <div style={{ marginTop: '20px' }}>
          <button
            onClick={() => setView("showcases")}
            style={{
              padding: '10px 20px',
              margin: '0 10px',
              background: view === "showcases" ? '#667eea' : 'white',
              color: view === "showcases" ? 'white' : '#667eea',
              border: '2px solid #667eea',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: 'bold'
            }}
          >
            📺 Live Showcases ({showcases.length})
          </button>
          <button
            onClick={() => setView("properties")}
            style={{
              padding: '10px 20px',
              margin: '0 10px',
              background: view === "properties" ? '#667eea' : 'white',
              color: view === "properties" ? 'white' : '#667eea',
              border: '2px solid #667eea',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: 'bold'
            }}
          >
            🏘️ All Properties ({properties.length})
          </button>
          {user?.role === "Agent" && (
            <button
              onClick={createShowcase}
              style={{
                padding: '10px 20px',
                margin: '0 10px',
                background: '#4CAF50',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: 'bold'
              }}
            >
              ✨ Create Showcase
            </button>
          )}
        </div>
      </div>

      {error && <p style={{ color: '#f44336', textAlign: 'center' }}>{error}</p>}

      {view === "showcases" ? (
        <div className="properties-grid">
          {showcases.length === 0 ? (
            <p style={{ gridColumn: '1/-1', textAlign: 'center', color: '#999' }}>
              No live showcases yet. Check back soon!
            </p>
          ) : (
            showcases.map((showcase) => (
              <div className="property-card" key={showcase._id}>
                <div className="property-content">
                  <div style={{
                    background: showcase.isLive ? '#4CAF50' : '#f44336',
                    color: 'white',
                    padding: '5px 10px',
                    borderRadius: '4px',
                    display: 'inline-block',
                    marginBottom: '10px',
                    fontSize: '12px',
                    fontWeight: 'bold'
                  }}>
                    {showcase.isLive ? '🔴 LIVE' : '⏱️ SCHEDULED'}
                  </div>
                  <h3>{showcase.propertyId?.title || 'Showcase'}</h3>
                  <p style={{ color: '#666', marginBottom: '10px' }}>
                    📍 {showcase.propertyId?.location}
                  </p>
                  <p style={{ color: '#999', fontSize: '14px', marginBottom: '10px' }}>
                    🕐 {new Date(showcase.scheduledTime).toLocaleString()}
                  </p>
                  <p style={{ color: '#333', marginBottom: '10px' }}>
                    {showcase.description}
                  </p>
                  <p className="property-price" style={{ marginBottom: '10px' }}>
                    ${showcase.propertyId?.price?.toLocaleString()}
                  </p>
                  <p style={{ fontSize: '14px', color: '#666', marginBottom: '15px' }}>
                    👤 Agent: {showcase.agentId?.name}
                  </p>
                  <div className="property-actions">
                    <Link className="buyer-btn" to={`/buyer/${showcase._id}`}>
                      Join as Buyer
                    </Link>
                    {user?.role === "Agent" && user?.id === showcase.agentId?._id && (
                      <Link className="agent-btn" to={`/agent/${showcase._id}`}>
                        Agent View
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        <div className="properties-grid">
          {properties.length === 0 ? (
            <p style={{ gridColumn: '1/-1', textAlign: 'center', color: '#999' }}>
              No properties available
            </p>
          ) : (
            properties.map((property) => (
              <div className="property-card" key={property._id}>
                <div className="property-content">
                  <h3>{property.title}</h3>
                  <p style={{ color: '#666', marginBottom: '10px' }}>
                    📍 {property.location}
                  </p>
                  <p className="property-price">${property.price?.toLocaleString()}</p>
                  <p style={{ color: '#666', marginBottom: '10px', minHeight: '60px' }}>
                    {property.description}
                  </p>
                  {property.features && property.features.length > 0 && (
                    <div style={{ marginBottom: '15px' }}>
                      <small style={{ color: '#999' }}>
                        {property.features.slice(0, 2).join(' • ')}
                      </small>
                    </div>
                  )}
                  <p style={{ fontSize: '14px', color: '#666', marginBottom: '15px' }}>
                    👤 {property.agentId?.name || 'Agent'}
                  </p>
                  <div className="property-actions">
                    {user?.role === "Agent" && (
                      <button
                        onClick={() => navigate(`/create-showcase?property=${property._id}`)}
                        style={{
                          flex: 1,
                          padding: '10px',
                          background: '#4CAF50',
                          color: 'white',
                          border: 'none',
                          borderRadius: '8px',
                          cursor: 'pointer',
                          fontWeight: 'bold'
                        }}
                      >
                        Create Showcase
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
