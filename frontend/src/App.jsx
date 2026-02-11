import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext.jsx";
import Navbar from "./components/Navbar.jsx";
import Login from "./components/Login.jsx";
import Register from "./components/Register.jsx";
import PropertyList from "./components/PropertyList.jsx";
import BuyerDashboard from "./components/BuyerDashboard.jsx";
import AgentDashboard from "./components/AgentDashboard.jsx";
import CreateShowcase from "./components/CreateShowcase.jsx";

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Navbar />
        <Routes>
          <Route path="/" element={<PropertyList />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/create-showcase" element={<CreateShowcase />} />
          <Route path="/buyer/:id" element={<BuyerDashboard />} />
          <Route path="/agent/:id" element={<AgentDashboard />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}
