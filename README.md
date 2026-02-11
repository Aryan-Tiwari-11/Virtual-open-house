# 🏠 Virtual Open House - Interactive Showcase Platform

## 📌 Overview
**Showcase** is a real-time web application that enables real estate agents to host live virtual property tours with interactive features. Buyers can join scheduled live events, watch the property tour, ask questions in real time, and instantly express their interest.

The platform is built using the **MERN Stack (MongoDB, Express, React, Node.js)**, with **Socket.io** for real-time communication and **WebRTC** for secure, low-latency live video streaming.

<img src="https://github.com/Aryan-Tiwari-11/Virtual-open-house/blob/main/frontend/public/open%20house.png" alt="">
<img src="https://github.com/Aryan-Tiwari-11/Virtual-open-house/blob/main/frontend/public/create%20showcase.png" alt="">
<img src="https://github.com/Aryan-Tiwari-11/Virtual-open-house/blob/main/frontend/public/signup.png" alt="">
---

## 🚀 Key Features

### 👨‍💼 Agent Dashboard
- View live questions from buyers  
- Respond to questions in real time  
- See an automatically updated list of interested buyers (qualified leads)  

### 🧑‍💻 Buyer Experience
- Browse available properties  
- Register for scheduled live showcase events  
- Watch live video property tours  
- Submit questions during the live session  
- Click **“Show Interest”** to connect directly with the agent  

---

## 🛠️ Tech Stack

- **Frontend:** React.js  
- **Backend:** Node.js, Express.js  
- **Database:** MongoDB  
- **Real-Time Communication:** Socket.io  
- **Video Streaming:** WebRTC  

## 🎯 Key Features

### For Agents
- ✅ **Create & Manage Showcases** - Schedule property tours
- ✅ **Live Broadcasting** - Stream to multiple buyers simultaneously
- ✅ **Real-time Q&A** - Receive and answer buyer questions instantly
- ✅ **Lead Capture** - Collect interested buyers with one click
- ✅ **Dashboard Analytics** - Track viewers and engagement

### For Buyers
- ✅ **Browse Showcases** - Find live property tours
- ✅ **Live Q&A** - Ask agents questions in real-time
- ✅ **Express Interest** - One-click interest notification
- ✅ **Property Details** - Full property information and features
- ✅ **Real-time Updates** - Instant answers and notifications

## 🛠️ Tech Stack

### Backend
- **Node.js & Express** - REST API server
- **MongoDB** - Database with Mongoose ODM
- **Socket.io** - Real-time bidirectional communication
- **JWT** - Secure authentication
- **LiveKit** - WebRTC video streaming (optional)
- **bcryptjs** - Password hashing

### Frontend
- **React 18** - UI library
- **React Router** - Navigation
- **Socket.io Client** - Real-time events
- **Axios** - HTTP requests
- **Vite** - Build tool
- **CSS3** - Styling with gradients and animations

## 📁 Project Structure

```
Virtual open house/
├── backend/
│   ├── models/
│   │   ├── User.js          (Agent/Buyer users)
│   │   ├── Property.js      (Real estate listings)
│   │   └── Showcase.js      (Live event details)
│   ├── routes/
│   │   ├── auth.js          (Registration & Login)
│   │   └── properties.js    (Property & Showcase APIs)
│   ├── socket.js            (Real-time event handlers)
│   ├── server.js            (Express app setup)
│   ├── .env                 (Configuration)
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx              (Navigation)
│   │   │   ├── Login.jsx               (Auth)
│   │   │   ├── Register.jsx            (Auth)
│   │   │   ├── PropertyList.jsx        (Browse showcases & properties)
│   │   │   ├── BuyerDashboard.jsx      (Buyer experience)
│   │   │   ├── AgentDashboard.jsx      (Agent control panel)
│   │   │   └── CreateShowcase.jsx      (Create new showcase)
│   │   ├── context/
│   │   │   └── AuthContext.jsx         (Global auth state)
│   │   ├── styles/
│   │   │   ├── index.css               (Global styles)
│   │   │   ├── Auth.css                (Auth forms)
│   │   │   ├── PropertyList.css        (Property cards)
│   │   │   └── Dashboard.css           (Dashboard layouts)
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env                 (API configuration)
│   └── package.json
│
├── TESTING_GUIDE.md         (Complete workflow testing)
└── README.md               (This file)
```

## 🚀 Quick Start

### Prerequisites
- Node.js (v16+)
- MongoDB (local or Atlas)
- npm or yarn

### Backend Setup

```bash
cd backend
npm install

# Create .env file
MONGO_URI=mongodb://localhost:27017/virtual-open-house
PORT=
FRONTEND_URL=http://localhost:5173
JWT_SECRET=
LIVEKIT_API_KEY=
LIVEKIT_API_SECRET=
LIVEKIT_URL=
```

```bash
# Start backend
npm run dev
```

Backend runs on `http://localhost:5000`

### Frontend Setup

```bash
cd frontend
npm install

# Create .env file
VITE_API_URL=http://localhost:5000
VITE_SOCKET_URL=http://localhost:5000
```

```bash
# Start frontend
npm run dev
```

Frontend runs on `http://localhost:5174` (or next available port)

## 📚 API Endpoints

### Authentication
```
POST   /api/auth/register     - Register new user
POST   /api/auth/login        - Login user
GET    /api/auth/profile      - Get user profile
PUT    /api/auth/profile      - Update profile
POST   /api/auth/logout       - Logout
```

### Properties
```
GET    /api/properties/       - Get all properties
POST   /api/properties/       - Create property (agent)
GET    /api/properties/:id    - Get property by ID
PUT    /api/properties/:id    - Update property (agent)
DELETE /api/properties/:id    - Delete property (agent)
```

### Showcases
```
GET    /api/properties/showcases/all              - Get all showcases
POST   /api/properties/showcases                  - Create showcase (agent)
GET    /api/properties/showcases/:id              - Get showcase details
PUT    /api/properties/showcases/:id/start        - Start showcase (agent)
PUT    /api/properties/showcases/:id/end          - End showcase (agent)
GET    /api/properties/showcases/:id/livekit-token - Get video token
```

## 🔌 Socket.io Events

### Client → Server
```javascript
// Join showcase room
socket.emit('join_showcase', {
  showcaseId, userId, userName, userRole
});

// Submit question
socket.emit('submit_question', {
  showcaseId, userId, userName, question
});

// Answer question (agent only)
socket.emit('answer_question', {
  showcaseId, questionIndex, answer
});

// Show interest
socket.emit('show_interest', {
  showcaseId, userId, buyerName, buyerEmail, buyerPhone
});
```

### Server → Client
```javascript
// New question added
socket.on('new_question', (questionData) => {...});

// Question answered
socket.on('question_answered', ({questionIndex, answer}) => {...});

// Interest registered
socket.on('new_interest', (interestData) => {...});

// Viewer count updated
socket.on('viewer_count_updated', ({count}) => {...});
```

## 📝 User Workflows

### Agent Workflow
1. Register as Agent
2. Create Property listing
3. Create Showcase event (schedule time)
4. Start showcase when ready
5. Receive real-time Q&A from buyers
6. Answer questions to maintain engagement
7. View all interested buyers with contact info
8. End showcase when done

### Buyer Workflow
1. Register as Buyer
2. Browse available showcases
3. Join showcase (click "Join as Buyer")
4. Watch property video stream
5. Submit questions to agent
6. Read agent's answers
7. Click "Show Interest" if interested
8. Provide contact info for agent follow-up

## 🔐 Security Features

- **Password Hashing**: bcryptjs with salt rounds
- **JWT Tokens**: Secure API authentication
- **Token Expiration**: 7-day expiration
- **CORS**: Cross-origin protection
- **Role-Based Access**: Agent vs Buyer restrictions
- **Middleware Validation**: All API requests verified

## 🎨 UI/UX Highlights

- **Modern Gradient Design**: Purple/blue gradient theme
- **Responsive Layout**: Works on desktop & mobile
- **Real-time Indicators**: Live status badges
- **Smooth Animations**: Hover effects and transitions
- **Error Handling**: User-friendly error messages
- **Loading States**: Proper feedback for async operations

## 🧪 Testing Complete Workflow

See [TESTING_GUIDE.md](./TESTING_GUIDE.md) for step-by-step testing instructions:

1. **Register** - Agent & Buyer accounts
2. **Create Property** - Agent creates listing
3. **Create Showcase** - Schedule live event
4. **Start Broadcasting** - Agent goes live
5. **Browse & Join** - Buyer finds and joins
6. **Q&A Exchange** - Real-time questions & answers
7. **Lead Capture** - Buyer shows interest
8. **View Leads** - Agent sees interested buyers

All features are working end-to-end! ✅

## 📊 Database Schema

### User
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  role: "Agent" | "Buyer",
  phone: String,
  bio: String,
  interests: [String],
  verified: Boolean,
  createdAt: Date
}
```

### Property
```javascript
{
  title: String,
  description: String,
  price: Number,
  location: String,
  agentId: ObjectId (ref: User),
  images: [String],
  features: [String],
  createdAt: Date
}
```

### Showcase
```javascript
{
  propertyId: ObjectId (ref: Property),
  agentId: ObjectId (ref: User),
  title: String,
  description: String,
  scheduledTime: Date,
  isLive: Boolean,
  roomId: String,
  questions: [{userId, userName, question, timestamp, answered}],
  interestedBuyers: [{userId, buyerName, buyerEmail, buyerPhone}],
  viewerCount: Number,
  createdAt: Date
}
```

## 🚢 Deployment

### Backend (Heroku/Railway)
```bash
git push heroku main
```

### Frontend (Vercel)
```bash
npm run build
# Deploy dist/ folder to Vercel
```

## 🔮 Future Enhancements

- ✅ Video streaming with LiveKit SDK
- [ ] Payment integration
- [ ] Email notifications
- [ ] Calendar scheduling
- [ ] Advanced analytics
- [ ] Mobile app (React Native)
- [ ] Appointment booking
- [ ] Virtual tours (3D)
- [ ] Review system
- [ ] Admin dashboard

## 🐛 Troubleshooting

### Port already in use
```bash
# Kill process on port 5000
taskkill /PID <PID> /F

# Use different port
PORT=5001 npm run dev
```

### MongoDB connection failed
- Verify MongoDB is running
- Check connection string in .env
- Ensure database name is correct

### Socket.io not connecting
- Check CORS configuration
- Verify Socket.io URL in frontend .env
- Check browser console for errors


