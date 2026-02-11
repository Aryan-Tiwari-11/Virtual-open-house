import { useEffect, useState, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { io } from "socket.io-client";
import axios from "axios";
import { AuthContext } from "../context/AuthContext";
import VideoRoom from "./VideoRoom";
import "../styles/Dashboard.css";
import "../styles/VideoRoom.css";

let socket;

export default function BuyerDashboard() {
  const { id: showcaseId } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  
  const [showcase, setShowcase] = useState(null);
  const [property, setProperty] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [questionInput, setQuestionInput] = useState("");
  const [viewerCount, setViewerCount] = useState(0);
  const [showInterestConfirm, setShowInterestConfirm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  
  const token = localStorage.getItem("token");
  const buyerName = localStorage.getItem("name");

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }

    // Fetch showcase details
    const fetchShowcase = async () => {
      try {
        const res = await axios.get(`http://localhost:8000/api/properties/showcases/${showcaseId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setShowcase(res.data);
        setProperty(res.data.propertyId);
        setQuestions(res.data.questions || []);
        setLoading(false);
      } catch (err) {
        setError("Failed to load showcase");
        setLoading(false);
      }
    };

    fetchShowcase();

    // Setup Socket.io connection
    socket = io("http://localhost:8000", {
      auth: { token }
    });

    socket.on("connect", () => {
      console.log("Connected to socket server");
      socket.emit("join_showcase", {
        showcaseId,
        userId: user?.id || localStorage.getItem("userId"),
        userName: buyerName,
        userRole: "Buyer"
      });
    });

    socket.on("new_question", (questionData) => {
      setQuestions(prev => [...prev, questionData]);
    });

    socket.on("question_answered", ({ questionIndex, answer }) => {
      setQuestions(prev => {
        const updated = [...prev];
        if (updated[questionIndex]) {
          updated[questionIndex].answer = answer;
          updated[questionIndex].answered = true;
        }
        return updated;
      });
    });

    socket.on("viewer_count_updated", ({ count }) => {
      setViewerCount(count);
    });

    socket.on("error", (err) => {
      console.error("Socket error:", err);
      setError("Connection error. Please refresh.");
    });

    return () => {
      socket?.disconnect();
    };
  }, [showcaseId, token, navigate, user]);

  const sendQuestion = () => {
    if (!questionInput.trim()) {
      alert("Please enter a question");
      return;
    }

    socket.emit("submit_question", {
      showcaseId,
      userId: user?.id || localStorage.getItem("userId"),
      userName: buyerName,
      question: questionInput
    });

    setQuestionInput("");
  };

  const showInterest = () => {
    socket.emit("show_interest", {
      showcaseId,
      userId: user?.id || localStorage.getItem("userId"),
      buyerName,
      buyerEmail: localStorage.getItem("email"),
      buyerPhone: localStorage.getItem("phone")
    });
    setShowInterestConfirm(true);
    setTimeout(() => setShowInterestConfirm(false), 3000);
  };

  if (loading) {
    return <div className="dashboard-container"><p>Loading showcase...</p></div>;
  }

  if (error) {
    return <div className="dashboard-container"><p className="error">{error}</p></div>;
  }

  if (!showcase || !property) {
    return <div className="dashboard-container"><p>Showcase not found</p></div>;
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h2>{property.title}</h2>
        <p>{property.location} • ${property.price?.toLocaleString()}</p>
        <div className="viewer-info">
          👥 {viewerCount} viewer{viewerCount !== 1 ? 's' : ''} | 
          {showcase.isLive ? ' 🔴 LIVE' : ' ⏱️ SCHEDULED'}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '20px', marginBottom: '20px' }}>
        {/* Main content */}
        <div>
          {/* Video Room Component */}
          {showcase.isLive && (
            <VideoRoom 
              showcaseId={showcaseId}
              userRole="Buyer"
              token={token}
              userName={buyerName}
            />
          )}

          {/* Video player placeholder */}
          <div style={{
            background: '#000',
            borderRadius: '12px',
            aspectRatio: '16/9',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            marginBottom: '20px',
            fontSize: '18px'
          }}>
            🎥 Live Video Stream
          </div>

          {/* Property details */}
          <div className="dashboard-content">
            <h3>Property Details</h3>
            <div className="dashboard-info">
              <div className="info-card">
                <h4>Agent</h4>
                <p>{showcase.agentId?.name || 'Unknown'}</p>
              </div>
              <div className="info-card">
                <h4>Location</h4>
                <p>{property.location}</p>
              </div>
              <div className="info-card">
                <h4>Price</h4>
                <p>${property.price?.toLocaleString()}</p>
              </div>
            </div>
            <p>{property.description}</p>
            {property.features && (
              <div style={{ marginTop: '15px' }}>
                <h4>Features:</h4>
                <ul>{property.features.map((f, i) => <li key={i}>{f}</li>)}</ul>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div>
          {/* Show Interest Button */}
          <button
            onClick={showInterest}
            style={{
              width: '100%',
              padding: '15px',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '16px',
              fontWeight: 'bold',
              cursor: 'pointer',
              marginBottom: '20px'
            }}
          >
            ❤️ Show Interest
          </button>
          {showInterestConfirm && (
            <div style={{
              background: '#d4edda',
              color: '#155724',
              padding: '10px',
              borderRadius: '8px',
              marginBottom: '20px',
              textAlign: 'center'
            }}>
              ✓ Interest registered!
            </div>
          )}

          {/* Q&A Section */}
          <div className="dashboard-content">
            <h3>Ask a Question</h3>
            <textarea
              value={questionInput}
              onChange={(e) => setQuestionInput(e.target.value)}
              placeholder="Type your question here..."
              style={{
                width: '100%',
                padding: '10px',
                border: '2px solid #e0e0e0',
                borderRadius: '8px',
                minHeight: '80px',
                fontFamily: 'inherit',
                marginBottom: '10px'
              }}
            />
            <button
              onClick={sendQuestion}
              style={{
                width: '100%',
                padding: '10px',
                background: '#667eea',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: 'bold'
              }}
            >
              Send Question
            </button>
          </div>
        </div>
      </div>

      {/* Live Q&A Feed */}
      <div className="dashboard-content">
        <h3>💬 Live Q&A ({questions.length})</h3>
        <div style={{
          maxHeight: '400px',
          overflowY: 'auto',
          background: '#f9f9f9',
          borderRadius: '8px',
          padding: '15px'
        }}>
          {questions.length === 0 ? (
            <p style={{ color: '#999' }}>No questions yet. Be the first to ask!</p>
          ) : (
            questions.map((q, i) => (
              <div
                key={i}
                style={{
                  padding: '12px',
                  background: 'white',
                  borderRadius: '6px',
                  marginBottom: '10px',
                  borderLeft: '4px solid #667eea'
                }}
              >
                <div style={{ fontWeight: 'bold', color: '#333', marginBottom: '5px' }}>
                  {q.userName}
                </div>
                <div style={{ color: '#666', marginBottom: '5px' }}>
                  {q.question}
                </div>
                {q.answered && (
                  <div style={{
                    background: '#e8f5e9',
                    padding: '8px',
                    borderRadius: '4px',
                    marginTop: '8px',
                    fontSize: '14px',
                    color: '#2e7d32'
                  }}>
                    ✓ Answered: {q.answer}
                  </div>
                )}
                <small style={{ color: '#999' }}>
                  {new Date(q.timestamp).toLocaleTimeString()}
                </small>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
