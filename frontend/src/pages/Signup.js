import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import logo from "../assets/logo.png";
import PasswordStrengthChecker from "../components/PasswordStrengthChecker";
import bcrypt from "bcryptjs";


const Signup = () => {
  const [matricule, setMatricule] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSignup = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    setSuccessMessage("");

    // Validation (keep your existing validation logic)
    if (!matricule || !username || !password || !confirmPassword) {
      setError("❗ Tous les champs sont requis.");
      setIsLoading(false);
      return;
    }

    if (!/^\d{5}$/.test(matricule)) {
      setError("❗ Le matricule doit contenir exactement 5 chiffres.");
      setIsLoading(false);
      return;
    }

    if (password.length < 6) {
      setError("❗ Le mot de passe doit contenir au moins 6 caractères.");
      setIsLoading(false);
      return;
    }

    if (password !== confirmPassword) {
      setError("❗ Les mots de passe ne correspondent pas.");
      setIsLoading(false);
      return;
    }

    try {
      // Remove client-side hashing completely
      const response = await fetch("http://localhost:5000/api/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          matricule, 
          username, 
          password // Send plain password (server will hash it)
        }),
      });

      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

      const data = await response.json();

      if (data.success) {
        setSuccessMessage("✅ " + (data.message || "Inscription réussie !"));
        setMatricule("");
        setUsername("");
        setPassword("");
        setConfirmPassword("");
        setTimeout(() => navigate("/login"), 3000);
      } else {
        setError("❗ " + (data.message || "Erreur lors de l'inscription."));
      }
    } catch (error) {
      console.error("Signup error:", error);
      setError("❗ Erreur serveur. Veuillez réessayer plus tard.");
    } finally {
      setIsLoading(false);
    }
  };
  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Left Panel */}
         <div
  className="hidden md:flex w-1/2 text-white items-center justify-center p-12 bg-cover bg-center"
  style={{
    background: "linear-gradient( #4b00e0, #1e3c72)"
  }}
>
        <div className="space-y-6 text-center">
          <img src={logo} alt="TT Logo" className="h-64 mx-auto drop-shadow-xl transition-transform duration-300 hover:scale-110 hover:drop-shadow-2xl" />
          <h1 className="text-4xl font-extrabold">Bienvenue chez Tunisie Telecom</h1>
          <p className="text-lg font-light">Créez votre compte pour accéder à l’espace RH.</p>
        </div>
      </div>

      {/* Signup Form */}
      <div className="flex flex-col justify-center w-full md:w-1/2 bg-white px-8 py-16 sm:px-16 shadow-xl">
        <div className="flex justify-center mb-8 md:hidden">
          <img src={logo} alt="Logo" className="h-20" />
        </div>

        <h2 className="text-3xl font-bold text-center text-gray-800 mb-6">Créer un compte</h2>

        {error && (
          <div className="bg-red-100 border border-red-300 text-red-700 px-4 py-3 rounded-lg mb-4">
            {error}
          </div>
        )}

        {successMessage && (
          <div className="bg-green-100 border border-green-300 text-green-700 px-4 py-3 rounded-lg mb-4">
            <p>{successMessage}</p>
            <p className="text-sm mt-1">Un administrateur vous contactera une fois votre compte approuvé.</p>
          </div>
        )}

        <form onSubmit={handleSignup} className="space-y-5">
          <input
            type="text"
            placeholder="Matricule (5 chiffres)"
            value={matricule}
            onChange={(e) => setMatricule(e.target.value)}
            pattern="\d{5}"
            required
            className="w-full p-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
          />

          <input
            type="text"
            placeholder="Nom d'utilisateur"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            className="w-full p-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
          />

          <input
            type="password"
            placeholder="Mot de passe (6+ caractères)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full p-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
          />

          <input
            type="password"
            placeholder="Confirmez le mot de passe"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            className="w-full p-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
          />

          <PasswordStrengthChecker password={password} />

          <button
            type="submit"
            className="w-full text-white py-3 rounded-lg font-semibold transition duration-300 bg-gradient-to-r from-[#8e2de2] via-[#4b00e0] to-[#1e3c72] hover:brightness-110"
          >
            S'inscrire
          </button>
        </form>

        <p className="text-center text-gray-500 text-sm mt-6">
          Vous avez déjà un compte ?{" "}
          <a href="/login" className="text-blue-600 hover:underline font-medium">
            Connectez-vous
          </a>
        </p>
      </div>
    </div>
  );
};

export default Signup;

