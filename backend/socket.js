import { Server } from "socket.io";
import Showcase from "./models/Showcase.js";

let io;

// Store active rooms and their data
const showcaseRooms = {};

export function initSocket(server) {
  io = new Server(server, { 
    cors: { 
      origin: process.env.FRONTEND_URL || "*",
      methods: ["GET", "POST"]
    }
  });

  io.on("connection", (socket) => {
    console.log("Socket connected: " + socket.id);

    // Join showcase room
    socket.on("join_showcase", async (data) => {
      const { showcaseId, userId, userName, userRole } = data;
      socket.join(showcaseId);

      // Initialize room if not exists
      if (!showcaseRooms[showcaseId]) {
        showcaseRooms[showcaseId] = {
          viewers: [],
          questions: [],
          interestedBuyers: [],
          agentId: null
        };
      }

      // Add viewer to room
      showcaseRooms[showcaseId].viewers.push({
        userId,
        userName,
        userRole,
        socketId: socket.id,
        joinedAt: new Date()
      });

      // Broadcast updated viewer count
      const viewerCount = showcaseRooms[showcaseId].viewers.length;
      io.to(showcaseId).emit("viewer_count_updated", { count: viewerCount });

      console.log(`User ${userName} joined showcase ${showcaseId}. Total viewers: ${viewerCount}`);
    });

    // Submit question
    socket.on("submit_question", async (data) => {
      const { showcaseId, userId, userName, question } = data;

      const questionData = {
        userId,
        userName,
        question,
        timestamp: new Date(),
        answered: false
      };

      // Store question in memory
      if (showcaseRooms[showcaseId]) {
        showcaseRooms[showcaseId].questions.push(questionData);
      }

      // Save to database
      try {
        await Showcase.findByIdAndUpdate(
          showcaseId,
          { $push: { questions: questionData } },
          { new: true }
        );
      } catch (err) {
        console.error("Error saving question:", err);
      }

      // Broadcast question to all in room
      io.to(showcaseId).emit("new_question", questionData);
      console.log(`Question from ${userName} in showcase ${showcaseId}: ${question}`);
    });

    // Answer question
    socket.on("answer_question", async (data) => {
      const { showcaseId, questionIndex, answer } = data;

      // Broadcast answer
      io.to(showcaseId).emit("question_answered", {
        questionIndex,
        answer,
        answeredAt: new Date()
      });

      // Mark as answered in DB
      try {
        const showcase = await Showcase.findById(showcaseId);
        if (showcase && showcase.questions[questionIndex]) {
          showcase.questions[questionIndex].answered = true;
          await showcase.save();
        }
      } catch (err) {
        console.error("Error updating question:", err);
      }
    });

    // Show interest
    socket.on("show_interest", async (data) => {
      const { showcaseId, userId, buyerName, buyerEmail, buyerPhone } = data;

      const interestData = {
        userId,
        buyerName,
        buyerEmail,
        buyerPhone,
        timestamp: new Date()
      };

      // Store interest
      if (showcaseRooms[showcaseId]) {
        showcaseRooms[showcaseId].interestedBuyers.push(interestData);
      }

      // Save to database
      try {
        await Showcase.findByIdAndUpdate(
          showcaseId,
          { $push: { interestedBuyers: interestData } },
          { new: true }
        );
      } catch (err) {
        console.error("Error saving interest:", err);
      }

      // Emit only to agent's socket in this room
      io.to(showcaseId).emit("new_interest", interestData);
      console.log(`Interest from ${buyerName} in showcase ${showcaseId}`);
    });

    // Update viewer count on disconnect
    socket.on("disconnect", () => {
      console.log("Socket disconnected: " + socket.id);

      // Remove from all showcases
      Object.keys(showcaseRooms).forEach(showcaseId => {
        showcaseRooms[showcaseId].viewers = showcaseRooms[showcaseId].viewers.filter(
          v => v.socketId !== socket.id
        );

        const viewerCount = showcaseRooms[showcaseId].viewers.length;
        io.to(showcaseId).emit("viewer_count_updated", { count: viewerCount });
      });
    });

    // Heartbeat to keep connection alive
    socket.on("ping", () => {
      socket.emit("pong");
    });

    // Video call signaling - Agent sends offer
    socket.on("video_offer", (data) => {
      const { showcaseId, offer } = data;
      io.to(showcaseId).emit("video_offer", { offer });
      console.log("Video offer sent for showcase:", showcaseId);
    });

    // Video call signaling - Buyer sends answer
    socket.on("video_answer", (data) => {
      const { showcaseId, answer } = data;
      io.to(showcaseId).emit("video_answer", { answer });
      console.log("Video answer sent for showcase:", showcaseId);
    });

    // Video call signaling - ICE candidates
    socket.on("video_ice_candidate", (data) => {
      const { showcaseId, candidate } = data;
      socket.to(showcaseId).emit("video_ice_candidate", { candidate });
    });

    // Video call ended
    socket.on("video_call_ended", (data) => {
      const { showcaseId } = data;
      io.to(showcaseId).emit("video_call_ended");
      console.log("Video call ended for showcase:", showcaseId);
    });
  });

  return io;
}

export function getIO() {
  return io;
}
