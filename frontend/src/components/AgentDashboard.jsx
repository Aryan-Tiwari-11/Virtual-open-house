import { useEffect, useState, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { io } from "socket.io-client";
import axios from "axios";
import { AuthContext } from "../context/AuthContext";
import VideoRoom from "./VideoRoom";
import "../styles/Dashboard.css";
import "../styles/VideoRoom.css";

let socket;

export default function AgentDashboard() {
  const { id: showcaseId } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  
  const [showcase, setShowcase] = useState(null);
  const [property, setProperty] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [interestedBuyers, setInterestedBuyers] = useState([]);
  const [viewerCount, setViewerCount] = useState(0);
  const [answerInput, setAnswerInput] = useState("");
  const [selectedQuestionIndex, setSelectedQuestionIndex] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showcaseStarted, setShowcaseStarted] = useState(false);

  const token = localStorage.getItem("token");
  const agentName = localStorage.getItem("name");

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
        setInterestedBuyers(res.data.interestedBuyers || []);
        setShowcaseStarted(res.data.isLive);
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
      console.log("Agent connected to socket server");
      socket.emit("join_showcase", {
        showcaseId,
        userId: user?.id || localStorage.getItem("userId"),
        userName: agentName,
        userRole: "Agent"
      });
    });

    socket.on("new_question", (questionData) => {
      setQuestions(prev => [...prev, questionData]);
    });

    socket.on("new_interest", (interestData) => {
      setInterestedBuyers(prev => [...prev, interestData]);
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

  const startShowcase = async () => {
    try {
      await axios.put(`http://localhost:8000/api/properties/showcases/${showcaseId}/start`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setShowcaseStarted(true);
      socket.emit("showcase_started", { showcaseId });
    } catch (err) {
      alert("Failed to start showcase");
    }
  };

  const endShowcase = async () => {
    try {
      await axios.put(`http://localhost:8000/api/properties/showcases/${showcaseId}/end`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setShowcaseStarted(false);
      socket.emit("showcase_ended", { showcaseId });
    } catch (err) {
      alert("Failed to end showcase");
    }
  };

  const answerQuestion = () => {
    if (!answerInput.trim() || selectedQuestionIndex === null) {
      alert("Please enter an answer");
      return;
    }

    socket.emit("answer_question", {
      showcaseId,
      questionIndex: selectedQuestionIndex,
      answer: answerInput
    });

    setAnswerInput("");
    setSelectedQuestionIndex(null);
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
          {showcaseStarted ? ' 🔴 LIVE' : ' ⏱️ SCHEDULED'}
        </div>
        <div style={{ marginTop: '15px' }}>
          {!showcaseStarted ? (
            <button
              onClick={startShowcase}
              style={{
                padding: '10px 20px',
                background: '#4CAF50',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: 'bold',
                marginRight: '10px'
              }}
            >
              ▶️ Start Showcase
            </button>
          ) : (
            <button
              onClick={endShowcase}
              style={{
                padding: '10px 20px',
                background: '#f44336',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: 'bold',
                marginRight: '10px'
              }}
            >
              ⏹️ End Showcase
            </button>
          )}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '20px', marginBottom: '20px' }}>
        {/* Main content */}
        <div>
          {/* Video Room Component */}
          {showcaseStarted && (
            <VideoRoom 
              showcaseId={showcaseId}
              userRole="Agent"
              token={token}
              userName={agentName}
            />
          )}

          {/* Video player */}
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
            🎥 Your Live Stream (Publishing)
          </div>

          {/* Property details */}
          <div className="dashboard-content">
            <h3>Property Details</h3>
            <div className="dashboard-info">
              <div className="info-card">
                <h4>Price</h4>
                <p>${property.price?.toLocaleString()}</p>
              </div>
              <div className="info-card">
                <h4>Location</h4>
                <p>{property.location}</p>
              </div>
              <div className="info-card">
                <h4>Viewers</h4>
                <p>{viewerCount}</p>
              </div>
            </div>
            <p>{property.description}</p>
          </div>
        </div>

        {/* Sidebar */}
        <div>
          {/* Interested Buyers */}
          <div className="dashboard-content" style={{ marginBottom: '20px' }}>
            <h3>❤️ Interested Buyers ({interestedBuyers.length})</h3>
            <div style={{
              maxHeight: '300px',
              overflowY: 'auto',
              background: '#f9f9f9',
              borderRadius: '8px',
              padding: '10px'
            }}>
              {interestedBuyers.length === 0 ? (
                <p style={{ color: '#999' }}>No interested buyers yet</p>
              ) : (
                interestedBuyers.map((buyer, i) => (
                  <div
                    key={i}
                    style={{
                      padding: '10px',
                      background: 'white',
                      borderRadius: '6px',
                      marginBottom: '8px',
                      borderLeft: '4px solid #4CAF50'
                    }}
                  >
                    <div style={{ fontWeight: 'bold', color: '#333' }}>
                      {buyer.buyerName}
                    </div>
                    <small style={{ color: '#666' }}>{buyer.buyerEmail}</small>
                    {buyer.buyerPhone && (
                      <div><small style={{ color: '#666' }}>{buyer.buyerPhone}</small></div>
                    )}
                    <small style={{ color: '#999' }}>
                      {new Date(buyer.timestamp).toLocaleTimeString()}
                    </small>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Live Q&A with Answer Section */}
      <div className="dashboard-content">
        <h3>💬 Live Q&A ({questions.length} questions)</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '20px' }}>
          {/* Questions list */}
          <div style={{
            maxHeight: '500px',
            overflowY: 'auto',
            background: '#f9f9f9',
            borderRadius: '8px',
            padding: '15px'
          }}>
            {questions.length === 0 ? (
              <p style={{ color: '#999' }}>No questions yet</p>
            ) : (
              questions.map((q, i) => (
                <div
                  key={i}
                  onClick={() => setSelectedQuestionIndex(i)}
                  style={{
                    padding: '12px',
                    background: selectedQuestionIndex === i ? '#e3f2fd' : 'white',
                    borderRadius: '6px',
                    marginBottom: '10px',
                    borderLeft: `4px solid ${q.answered ? '#4CAF50' : '#667eea'}`,
                    cursor: 'pointer',
                    transition: 'background 0.2s'
                  }}
                >
                  <div style={{ fontWeight: 'bold', color: '#333', marginBottom: '5px' }}>
                    {q.userName} {q.answered && ' ✓'}
                  </div>
                  <div style={{ color: '#666' }}>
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
                      Your answer: {q.answer}
                    </div>
                  )}
                  <small style={{ color: '#999' }}>
                    {new Date(q.timestamp).toLocaleTimeString()}
                  </small>
                </div>
              ))
            )}
          </div>

          {/* Answer section */}
          {selectedQuestionIndex !== null && (
            <div style={{
              background: '#f0f0f0',
              borderRadius: '8px',
              padding: '15px',
              height: 'fit-content'
            }}>
              <h4>Answer Selected Question</h4>
              <div style={{
                background: 'white',
                padding: '10px',
                borderRadius: '6px',
                marginBottom: '10px',
                maxHeight: '150px',
                overflowY: 'auto',
                fontSize: '14px'
              }}>
                <strong>Q:</strong> {questions[selectedQuestionIndex]?.question}
              </div>
              <textarea
                value={answerInput}
                onChange={(e) => setAnswerInput(e.target.value)}
                placeholder="Type your answer here..."
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '2px solid #e0e0e0',
                  borderRadius: '6px',
                  minHeight: '100px',
                  fontFamily: 'inherit',
                  marginBottom: '10px'
                }}
              />
              <button
                onClick={answerQuestion}
                style={{
                  width: '100%',
                  padding: '10px',
                  background: '#667eea',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: 'bold'
                }}
              >
                Send Answer
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
