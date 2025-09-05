import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import logo from "../assets/logo.png";
import background from "../assets/background.png";
import logo_rh from "../assets/logo_rh.png";
const Home = () => {
  const navigate = useNavigate();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [loggedInUser, setLoggedInUser] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeLink, setActiveLink] = useState("home");
  const [isHovered, setIsHovered] = useState(null);

  useEffect(() => {
    const username = localStorage.getItem("username") || "Utilisateur";
    setLoggedInUser(username);
  }, []);

  const getInitials = (name) => {
  if (!name || typeof name !== "string") return "??";

  const words = name.trim().split(" ").filter(Boolean);
  if (words.length === 0) return "??";
  if (words.length === 1) return words[0][0]?.toUpperCase() || "?";

  return (words[0][0] + words[1][0]).toUpperCase();
};

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    navigate("/login");
  };

  const handleDropdownToggle = () => {
    setIsDropdownOpen(!isDropdownOpen);
  };

  const handleChangePassword = () => {
    navigate("/change-password");
  };

  const handleProfile = () => {
    navigate("/profile");
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      alert("Veuillez entrer une requête de recherche.");
      return;
    }

    try {
      const response = await axios.post("http://localhost:5000/api/search", {
        question: searchQuery,
      });

      if (response.data.success) {
        if (response.data.results.length === 0) {
          alert("Aucun employé trouvé.");
        } else {
          navigate("/gestion-employees", { state: { searchResults: response.data.results } });
        }
      } else {
        alert("Aucune correspondance trouvée.");
      }
    } catch (error) {
      console.error("Erreur lors de la recherche:", error);
      alert("Une erreur s'est produite lors de la recherche.");
    }
  };

  return (
  <div 
  className="min-h-screen flex"
  style={{
    backgroundImage: `url(${background})`,
    backgroundSize: "cover",
    backgroundPosition: "center",
    backgroundRepeat: "no-repeat"
  }}
>
  

      {/* Vertical Navbar */}
      <nav className="w-64 bg-white/90 backdrop-blur-lg fixed h-screen border-r border-gray-200/50 shadow-sm z-50">
        <div className="p-6 border-b border-gray-200/50 flex items-center">
         <img src={logo} alt="TT Logo" className="w-14 h-11" />
          <span className="text-xl font-semibold text-blue-800">Tunisie Telecom</span>
        </div>

        <ul className="p-4 flex flex-col gap-1">
          {[
            { path: "/home", name: "Accueil", key: "home", icon: "🏠" },
            { path: "/dashboard", name: "Tableau de bord", key: "dashboard", icon: "📊" },
            { path: "/gestion-employees", name: "Gestion d'employés", key: "employees", icon: "👥" },
            { path: "/gestion-documents", name: "Gérer les documents", key: "documents", icon: "📂" },
          ].map((item) => (
            <li key={item.key}>
              <Link
                to={item.path}
                className={`flex items-center p-3 rounded-lg transition-all duration-200 ${
                  activeLink === item.key
                    ? "bg-blue-600/10 text-blue-800 font-medium border-l-4 border-blue-600"
                    : "text-gray-600 hover:bg-blue-50 hover:text-blue-700"
                }`}
                onClick={() => setActiveLink(item.key)}
                onMouseEnter={() => setIsHovered(item.key)}
                onMouseLeave={() => setIsHovered(null)}
              >
                <span className="mr-3 text-lg">{item.icon}</span>
                {item.name}
                {isHovered === item.key && (
                  <span className="ml-auto text-blue-500 transform translate-x-1 transition-transform">→</span>
                )}
              </Link>
            </li>
          ))}

          <li className="relative mt-2">
            <button
              className={`w-full flex items-center justify-between p-3 rounded-lg transition-all duration-200 ${
                isDropdownOpen
                  ? "bg-blue-600/10 text-blue-800 font-medium"
                  : "text-gray-600 hover:bg-blue-50 hover:text-blue-700"
              }`}
              onClick={handleDropdownToggle}
            >
              <div className="flex items-center">
                <span className="mr-3 text-lg">👤</span>
                Gestion d'utilisateur
              </div>
              <span className={`transition-transform duration-200 ${isDropdownOpen ? "rotate-180" : ""}`}>▼</span>
            </button>

            {isDropdownOpen && (
              <div className="mt-1 bg-white/80 backdrop-blur-sm rounded-lg shadow-sm overflow-hidden transition-all duration-200 ml-8 border-l border-gray-200/50">
                <button
                  className="w-full text-left p-3 text-gray-600 hover:bg-blue-50 hover:text-blue-700 transition-all duration-200 flex items-center"
                  onClick={handleProfile}
                >
                  <span className="mr-2">👤</span> Mon Profil
                </button>
                <button
                  className="w-full text-left p-3 text-gray-600 hover:bg-blue-50 hover:text-blue-700 transition-all duration-200 flex items-center"
                  onClick={handleChangePassword}
                >
                  <span className="mr-2">🔒</span> Changer mot de passe
                </button>
              </div>
            )}
          </li>
        </ul>

        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200/50 bg-white/80 backdrop-blur-sm">
          <button
            className="w-full text-white py-3 rounded-lg font-semibold transition duration-300 bg-gradient-to-r from-[#8e2de2] via-[#4b00e0] to-[#1e3c72] hover:brightness-110"
            onClick={handleLogout}
          >
            <span>🚪</span> Déconnexion
          </button>
        </div>
      </nav>

      {/* Main Content Area */}
      <div className="ml-64 flex-1">
        {/* Top Navbar */}
        <div className="fixed top-0 left-64 right-0 bg-white/90 backdrop-blur-lg p-4 z-40 shadow-sm border-b border-gray-200/50">
          <div className="flex justify-between items-center max-w-7xl mx-auto">
            {/* Search Bar */}
            <div className="flex items-center gap-2 w-full max-w-xl">
              <div className="relative flex-grow">
                <input
                  type="text"
                  placeholder="Rechercher un employé par poste..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="px-4 py-2 pl-10 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent w-full transition-all duration-200"
                  onKeyPress={(e) => e.key === "Enter" && handleSearch()}
                />
                <svg
                  className="absolute left-3 top-2.5 h-5 w-5 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
              </div>
              <button
                onClick={handleSearch}
                className="px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-semibold rounded-lg hover:shadow-md transform hover:scale-[1.02] transition-all duration-200 flex items-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                Rechercher
              </button>
            </div>

            {/* User Info */}
            <div className="flex items-center gap-3">
              <div className="text-right hidden md:block">
                <p className="text-sm text-gray-500">Bienvenue</p>
                <p className="text-blue-600 font-semibold">{loggedInUser}</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 text-white font-bold flex items-center justify-center shadow-inner">
                {getInitials(loggedInUser)}
              </div>
            </div>
          </div>
        </div>

      {/* Contenu principal avec titre RH */}
    <div className="pt-24 px-6 flex items-center justify-center h-screen">
  <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center max-w-7xl w-full">
    
    {/* Image à gauche */}
    <div className="flex justify-center">
      <img
        src={require("../assets/logo_rh.png")}
        alt="Logo RH"
        className="w-[600px] h-[500px] object-contain drop-shadow-2xl mt-[-90px] "
      />
    </div>

    {/* Contenu à droite */}
    <div className="text-center md:text-left space-y-6  mt-[-0px]  ml-[-60px]" >
      <h1 className="text-5xl font-extrabold bg-gradient-to-r from-purple-600 via-blue-600 to-indigo-600 text-transparent bg-clip-text">
        Ressources Humaines
      </h1>
      <p className="text-gray-700 text-lg leading-relaxed">
        Bienvenue dans l'espace dédié à la gestion des ressources humaines. Consultez, gérez et améliorez les performances RH grâce à notre plateforme moderne et intuitive.
      </p>
      <a
        href="https://www.celge.fr/article-conseil/importance-gestion-ressources-humaines-entreprise"
        className="inline-block px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-md font-semibold rounded-xl shadow-lg hover:brightness-110 transition-all duration-300"
      >
        Apprendre plus
      </a>
    </div>
  </div>
</div>

      </div>
    </div>
  );
};

export default Home;