import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import logo from "../assets/logo.png";

const AdminLogin = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleAdminLogin = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch("http://localhost:5000/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (data.success) {
        localStorage.setItem("isAdmin", "true");
        navigate("/admin/dashboard");
      } else {
        setError(data.message || "Échec de la connexion admin");
      }
    } catch (error) {
      setError("Erreur serveur. Réessayez plus tard.");
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-gray-100 to-blue-100">
      <div className="bg-white shadow-xl rounded-2xl p-8 sm:p-10 w-full max-w-md">
        <div className="flex justify-center">
          <img src={logo} alt="Logo Tunisie Telecom" className="w-24 h-24 mb-6" />
        </div>

        <h2 className="text-2xl sm:text-3xl font-bold text-center text-gray-800 mb-6">
          Connexion Administrateur
        </h2>

        {error && (
          <div className="bg-red-100 text-red-700 px-4 py-2 rounded-lg mb-4 text-sm text-center border border-red-300">
            ⚠ {error}
          </div>
        )}

        <form onSubmit={handleAdminLogin} className="space-y-5">
          <input
            type="text"
            placeholder="Nom d'utilisateur admin"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            className="w-full p-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
          />
          <input
            type="password"
            placeholder="Mot de passe admin"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full p-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
          />
          <button
            type="submit"
            className="w-full text-white py-3 rounded-lg font-semibold transition duration-300 bg-gradient-to-r from-[#8e2de2] via-[#4b00e0] to-[#1e3c72] hover:brightness-110"
          >
            Se connecter
          </button>
        </form>

        <p className="text-center text-gray-500 text-sm mt-6">
          <a href="/login" className="text-blue-600 hover:underline font-medium">
            ← Retour à la connexion utilisateur
          </a>
        </p>
      </div>
    </div>
  );
};

export default AdminLogin;
