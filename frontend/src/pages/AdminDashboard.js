import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import UserManagement from "../components/UserManagement";
import AdminLogs from "../components/AdminLogs";
import { FiLogOut, FiUsers, FiClock, FiDatabase, FiChevronRight } from "react-icons/fi";

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState("pending");
  const [isScrolled, setIsScrolled] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (localStorage.getItem("isAdmin") !== "true") {
      navigate("/admin/login");
    }

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("isAdmin");
    navigate("/admin/login");
  };

  const tabs = [
    { id: "pending", label: "Utilisateurs en attente", icon: <FiClock className="mr-2" /> },
    { id: "all", label: "Tous les utilisateurs", icon: <FiUsers className="mr-2" /> },
    { id: "logs", label: "Historique", icon: <FiDatabase className="mr-2" /> },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      {/* Header */}
      <header className={`fixed top-0 w-full z-50 transition-all duration-300 ${isScrolled ? "bg-white shadow-lg py-3" : "bg-blue-800 py-4"}`}>
        <div className="container mx-auto px-4 flex justify-between items-center">
          <h1 className={`text-xl md:text-2xl font-semibold tracking-wide transition-colors ${isScrolled ? "text-blue-800" : "text-white"}`}>
            Tableau de bord Administrateur
          </h1>
          <button
            onClick={handleLogout}
            className={`flex items-center text-sm px-4 py-2 rounded-md transition ${isScrolled ? "bg-blue-800 text-white hover:bg-blue-700" : "bg-white text-blue-800 hover:bg-blue-50"}`}
          >
            <FiLogOut className="mr-2" />
            Déconnexion
          </button>
        </div>
      </header>

      {/* Content */}
      <main className="container mx-auto px-4 pt-24 pb-8">
        {/* Tabs */}
        <div className="flex flex-col sm:flex-row gap-2 mb-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center justify-between px-6 py-3 rounded-lg transition-all duration-200 ${
                activeTab === tab.id
                  ? "bg-blue-600 text-white shadow-md"
                  : "bg-white text-gray-600 hover:bg-gray-100 shadow-sm"
              }`}
            >
              <div className="flex items-center">
                {tab.icon}
                <span className="text-sm sm:text-base">{tab.label}</span>
              </div>
              <FiChevronRight className={`ml-2 transition-transform ${activeTab === tab.id ? "rotate-90" : ""}`} />
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="bg-white rounded-xl shadow-lg p-6 transition-all duration-300 hover:shadow-xl">
          {activeTab === "pending" ? (
            <UserManagement type="pending" />
          ) : activeTab === "all" ? (
            <UserManagement type="all" />
          ) : (
            <AdminLogs />
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t py-4 mt-8">
        <div className="container mx-auto px-4 text-center text-gray-500 text-sm">
          © {new Date().getFullYear()} Administration Panel. Tous droits réservés.
        </div>
      </footer>
    </div>
  );
};

export default AdminDashboard;