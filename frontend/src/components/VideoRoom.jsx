import { useEffect, useRef, useState, useCallback } from "react";
import io from "socket.io-client";
import "../styles/VideoRoom.css";

let videoSocket;

export default function VideoRoom({ showcaseId, userRole, token, userName }) {
  const videoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const peerConnectionRef = useRef(null);
  const localStreamRef = useRef(null);
  
  const [isVideoOn, setIsVideoOn] = useState(false);
  const [isMicOn, setIsMicOn] = useState(false);
  const [remoteStream, setRemoteStream] = useState(null);
  const [callActive, setCallActive] = useState(false);
  const [debugInfo, setDebugInfo] = useState("");

  const ICE_SERVERS = {
    iceServers: [
      { urls: "stun:stun.l.google.com:19302" },
      { urls: "stun:stun1.l.google.com:19302" },
    ],
  };

  // Create peer connection
  const createPeerConnection = useCallback(() => {
    const pc = new RTCPeerConnection(ICE_SERVERS);
    
    // Add local stream if available
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach(track => {
        pc.addTrack(track, localStreamRef.current);
      });
    }

    // Handle remote tracks
    pc.ontrack = (event) => {
      console.log("📹 Remote track received:", event.track.kind);
      setRemoteStream(event.streams[0]);
      
      if (remoteVideoRef.current && event.streams[0]) {
        remoteVideoRef.current.srcObject = event.streams[0];
        remoteVideoRef.current.play().catch(e => console.error("Remote play error:", e));
      }
    };

    // ICE candidates
    pc.onicecandidate = (event) => {
      if (event.candidate) {
        videoSocket?.emit("video_ice_candidate", {
          showcaseId,
          candidate: event.candidate
        });
      }
    };

    return pc;
  }, [showcaseId]);

  // Initialize Socket.io
  useEffect(() => {
    videoSocket = io("http://localhost:8000", {
      auth: { token }
    });

    videoSocket.on("connect", () => {
      console.log("✅ Video socket connected");
    });

    // Handle offer
    videoSocket.on("video_offer", async (offer) => {
      console.log("📨 Received video offer");
      try {
        const pc = createPeerConnection();
        peerConnectionRef.current = pc;

        await pc.setRemoteDescription(new RTCSessionDescription(offer));
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);

        videoSocket.emit("video_answer", {
          showcaseId,
          answer: answer
        });

        setCallActive(true);
      } catch (err) {
        console.error("❌ Error handling offer:", err);
      }
    });

    // Handle answer
    videoSocket.on("video_answer", async (answer) => {
      console.log("📨 Received video answer");
      try {
        if (peerConnectionRef.current) {
          await peerConnectionRef.current.setRemoteDescription(
            new RTCSessionDescription(answer)
          );
        }
      } catch (err) {
        console.error("❌ Error handling answer:", err);
      }
    });

    // Handle ICE candidates
    videoSocket.on("video_ice_candidate", async (data) => {
      try {
        if (peerConnectionRef.current && data.candidate) {
          await peerConnectionRef.current.addIceCandidate(
            new RTCIceCandidate(data.candidate)
          );
        }
      } catch (err) {
        console.error("❌ ICE candidate error:", err);
      }
    });

    // Handle call ended
    videoSocket.on("video_call_ended", () => {
      console.log("📞 Call ended by remote");
      endCall();
    });

    return () => {
      videoSocket?.disconnect();
    };
  }, [token, showcaseId, createPeerConnection]);

  // Start local video
  const startVideo = async () => {
    try {
      setDebugInfo("🎬 Requesting camera...");
      console.log("🎬 Starting video - ref exists:", !!videoRef.current);
      
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { 
          width: { ideal: 1280 }, 
          height: { ideal: 720 },
          facingMode: "user"
        },
        audio: true
      });

      console.log("✅ Stream obtained:", stream);
      console.log("Video tracks:", stream.getVideoTracks().length);
      
      setDebugInfo("✅ Got camera stream");
      
      localStreamRef.current = stream;

      // CRITICAL: Attach stream to video element
      if (videoRef.current) {
        console.log("📹 Video element found, attaching stream...");
        console.log("Video element dimensions:", videoRef.current.offsetWidth, "x", videoRef.current.offsetHeight);
        
        videoRef.current.srcObject = stream;
        setDebugInfo("📹 Stream attached to video");
        
        // Immediate play attempt
        setTimeout(async () => {
          try {
            if (videoRef.current) {
              await videoRef.current.play();
              setDebugInfo("✅ Video playing!");
              console.log("✅ Video playing");
            }
          } catch (err) {
            console.error("Play error:", err);
            setDebugInfo("⚠️ Play error: " + err.message);
          }
        }, 100);
      } else {
        console.error("❌ Video ref is NULL!");
        setDebugInfo("❌ Video element not found");
      }

      setIsVideoOn(true);
      setIsMicOn(true);

      // Initiate call if agent
      if (userRole === "Agent") {
        await initiateCall();
      }
    } catch (err) {
      console.error("❌ Camera error:", err);
      setDebugInfo("❌ Error: " + err.message);
      alert("Camera denied: " + err.message);
    }
  };

  // Initiate call (Agent only)
  const initiateCall = async () => {
    try {
      console.log("📞 Agent initiating call...");
      const pc = createPeerConnection();
      peerConnectionRef.current = pc;

      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);

      videoSocket?.emit("video_offer", {
        showcaseId,
        offer: offer
      });

      setCallActive(true);
      console.log("✅ Offer sent");
    } catch (err) {
      console.error("❌ Error initiating call:", err);
    }
  };

  // Toggle microphone
  const toggleMic = () => {
    if (localStreamRef.current) {
      localStreamRef.current.getAudioTracks().forEach(track => {
        track.enabled = !track.enabled;
      });
      setIsMicOn(!isMicOn);
    }
  };

  // Toggle video
  const toggleVideo = () => {
    if (localStreamRef.current) {
      localStreamRef.current.getVideoTracks().forEach(track => {
        track.enabled = !track.enabled;
      });
      setIsVideoOn(!isVideoOn);
    }
  };

  // End call
  const endCall = () => {
    console.log("📞 Ending call...");

    // Stop local stream
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach(track => track.stop());
      localStreamRef.current = null;
    }

    // Clear video elements
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    if (remoteVideoRef.current) {
      remoteVideoRef.current.srcObject = null;
    }

    // Close peer connection
    if (peerConnectionRef.current) {
      peerConnectionRef.current.close();
      peerConnectionRef.current = null;
    }

    setIsVideoOn(false);
    setIsMicOn(false);
    setCallActive(false);
    setRemoteStream(null);

    // Notify remote
    videoSocket?.emit("video_call_ended", { showcaseId });
  };

  return (
    <div className="video-room">
      {/* Debug Info */}
      {debugInfo && (
        <div style={{
          position: "absolute",
          top: 10,
          left: 10,
          background: "rgba(0,0,0,0.8)",
          color: "#0f0",
          padding: "8px 12px",
          borderRadius: "4px",
          fontSize: "12px",
          zIndex: 100,
          fontFamily: "monospace"
        }}>
          {debugInfo}
        </div>
      )}

      {/* Local Video - MOST IMPORTANT */}
      <div className="video-container local-video" style={{ position: "absolute", bottom: "20px", right: "20px", width: "250px", height: "180px", zIndex: 50 }}>
        <video
          ref={videoRef}
          autoPlay={true}
          playsInline={true}
          muted={true}
          className="video-stream"
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            background: "#000",
            display: "block",
            transform: "scaleX(-1)",
            visibility: "visible",
            opacity: 1
          }}
        />
        <div className="video-label">
          {userRole === "Agent" ? "📹 You (Agent)" : "📹 You (Buyer)"}
        </div>
      </div>

      {/* Remote Video */}
      {remoteStream && (
        <div className="video-container remote-video">
          <video
            ref={remoteVideoRef}
            autoPlay={true}
            playsInline={true}
            className="video-stream"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              background: "#000",
              display: "block"
            }}
          />
          <div className="video-label">
            {userRole === "Agent" ? "👤 Buyer" : "👤 Agent Live"}
          </div>
        </div>
      )}

      {/* Controls */}
      <div className="video-controls">
        {!callActive && userRole === "Agent" && (
          <button className="btn-start" onClick={startVideo}>
            📹 Start Video Call
          </button>
        )}

        {callActive && (
          <>
            <button 
              className={`btn-control ${isMicOn ? "on" : "off"}`}
              onClick={toggleMic}
            >
              {isMicOn ? "🎤" : "🔇"}
            </button>
            <button 
              className={`btn-control ${isVideoOn ? "on" : "off"}`}
              onClick={toggleVideo}
            >
              {isVideoOn ? "📹" : "❌"}
            </button>
            <button className="btn-end" onClick={endCall}>
              📞 End Call
            </button>
          </>
        )}
      </div>

      {/* Waiting status for buyers */}
      {userRole === "Buyer" && !callActive && (
        <div className="waiting-status">
          ⏳ Waiting for agent to start video...
        </div>
      )}
    </div>
  );
}
