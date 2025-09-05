// src/App.js
import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Home from "./pages/Home";
import Signup from "./pages/Signup";
import ChangePassword from "./pages/ChangePassword";
import GestionDocuments from "./pages/GestionDocuments";
import GestionEmployees from "./pages/GestionEmployees";
import AdminLogin from "./pages/AdminLogin"; // New
import AdminDashboard from "./pages/AdminDashboard"; // New
import Profile from './components/Profile';
import PowerBIDashboard from "./pages/PowerBIDashboard"; // New

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/Home" element={<Home />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/change-password" element={<ChangePassword />} />
        <Route path="/gestion-documents" element={<GestionDocuments />} />
        <Route path="/gestion-employees" element={<GestionEmployees />} />
        
        {/* New Admin Routes */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/profile" element={<Profile />} />
       <Route path="/dashboard" element={<PowerBIDashboard  />} />
      </Routes>
    </Router>
  );
}

export default App;