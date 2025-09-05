import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import logo from "../assets/logo.png";
import PasswordStrengthChecker from "../components/PasswordStrengthChecker";
import bcrypt from "bcryptjs";
const Login = () => {
  const [matricule, setMatricule] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
  e.preventDefault();
  setIsLoading(true);
  setError("");

  if (!/^\d{5}$/.test(matricule)) {
    setError(
      <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-4">
        Le matricule doit contenir exactement 5 chiffres.
      </div>
    );
    setIsLoading(false);
    return;
  }

  try {
    // Send plain password over HTTPS (will be hashed on server)
    const response = await fetch("http://localhost:5000/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ 
        matricule, 
        username, 
        password // Send plain password (secured via HTTPS)
      }),
    });

    const data = await response.json();

    if (data.success) {
      localStorage.setItem("username", username);
      localStorage.setItem("matricule", matricule);
      navigate("/Home");
    } else {
      if (data.unapproved) {
        setError(
          <div className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 p-4 mb-4">
            <p className="font-bold">Compte en attente</p>
            <p>Votre compte attend l'approbation de l'administrateur.</p>
          </div>
        );
      } else {
        setError(
          <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-4">
            {data.message || "Identifiants invalides"}
          </div>
        );
      }
    }
  } catch (error) {
    setError(
      <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-4">
        Erreur serveur. Veuillez réessayer.
      </div>
    );
  } finally {
    setIsLoading(false);
  }
};
  return (
    <div className="flex min-h-screen">
      {/* Left: TT Info */}
     <div
  className="hidden md:flex w-1/2 text-white items-center justify-center p-12 bg-cover bg-center"
  style={{
    background: "linear-gradient(135deg, #8e2de2, #6a11cb, #4b00e0, #1e3c72)"
  }}
>
        <div className="space-y-6 text-center">
          <img
            src={logo}
            alt="TT Logo"
            className="h-64 mx-auto drop-shadow-xl transition-transform duration-300 hover:scale-110 hover:drop-shadow-2xl"
          />
          <h1 className="text-4xl font-bold">Bienvenue chez Tunisie Telecom</h1>
          <p className="text-lg">
            Connectez-vous pour accéder à votre espace RH.
          </p>
        </div>
      </div>

      {/* Right: Login */}
      <div className="flex flex-col justify-center w-full md:w-1/2 bg-white px-8 py-12 shadow-lg">
        <div className="flex justify-center mb-6 md:hidden">
          <img
            src={logo}
            alt="Logo"
            className="h-28 drop-shadow-md transition-transform duration-300 hover:scale-105 hover:drop-shadow-xl"
          />
        </div>

        <h2 className="text-3xl font-bold text-gray-800 text-center mb-6">Connexion</h2>

        {error}

        <form onSubmit={handleLogin} className="space-y-5">
          <input
            type="text"
            placeholder="Matricule (5 chiffres)"
            value={matricule}
            onChange={(e) => setMatricule(e.target.value)}
            required
            pattern="\d{5}"
            title="Doit contenir exactement 5 chiffres"
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
          <input
            type="text"
            placeholder="Nom d'utilisateur"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
          <input
            type="password"
            placeholder="Mot de passe"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />

          <PasswordStrengthChecker password={password} />

          <button
            type="submit"
            disabled={isLoading}
            className="w-full text-white py-3 rounded-lg font-semibold transition duration-300 bg-gradient-to-r from-[#8e2de2] via-[#4b00e0] to-[#1e3c72] hover:brightness-110"
>
            {isLoading ? "Chargement..." : "Connexion"}
          </button>
        </form>

        <div className="mt-6 text-center space-y-3">
          <p className="text-gray-600">
            Pas de compte ?{" "}
            <a href="/signup" className="text-blue-600 hover:underline">
              Inscription
            </a>
          </p>
          <p className="text-gray-500">
            <a href="/admin/login" className="hover:underline">
              Espace Admin
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
