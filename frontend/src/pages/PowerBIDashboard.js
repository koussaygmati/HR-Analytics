import React, { useState } from "react";
import { useNavigate } from 'react-router-dom';

const PowerBIDashboard = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const navigate = useNavigate();

  const powerBISrc ="https://app.powerbi.com/view?r=eyJrIjoiZWMyZWZmYmMtZjViYS00NTkxLTk3ZTEtYjhkMjdlOTM0MjA0IiwidCI6ImRiZDY2NjRkLTRlYjktNDZlYi05OWQ4LTVjNDNiYTE1M2M2MSIsImMiOjl9";
  const imageGroups = {
    1: [
      { src: "/assets/turnover_3.png", alt: "Prediction Turnover" },
      { src: "/assets/rotation_3.png", alt: "Rotation Interne" },
      { src: "/assets/retraite_3.png", alt: "Retraite Aprés 5 Ans" },
    ],
    2: [
      { src: "/assets/turnover_2.png", alt: "Prediction Turnover" },
      { src: "/assets/rotation_2.png", alt: "Rotation Interne" },
      { src: "/assets/retraite_2.png", alt: "Retraite Aprés 5 Ans" },
    ],
    3: [
      { src: "/assets/turnover_1.png", alt: "Prediction Turnover" },
      { src: "/assets/rotation_1.png", alt: "Rotation Interne" },
      { src: "/assets/retraite_1.png", alt: "Retraite Aprés 5 Ans" },
    ],
    4: [
      { src: "/assets/eff_future.png", alt: "Prediction Effectif Futur" },
    ],
    6: [
      { src: "/assets/age.png", alt: "Prediction Âge Moyen" },
      { src: "/assets/anciennete.png", alt: "Prediction Ancienneté Moyenne" },
    ],
  };

  const images = imageGroups[currentPage] || [];

  return (
    <div className="p-8 bg-white min-h-screen">
      {/* En-tête avec bouton Retour et Titre */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center bg-gradient-to-r from-purple-800 to-blue-600 text-white px-5 py-3 rounded-lg shadow-md hover:shadow-lg transition-all hover:from-purple-900 hover:to-blue-700"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
          </svg>
          Retour
        </button>
        
        <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-700 to-blue-600 text-white py-3 px-6 rounded-lg shadow-md mx-4">
          Tableau de Bord RH
        </h2>
        
        <div className="w-24"></div> {/* Espace équilibrant */}
      </div>

      {/* Navigation */}
      <div className="flex gap-4 mb-6 flex-wrap justify-center">
        {[1, 2, 3, 4, 5, 6, 7].map((page) => (
          <button
            key={page}
            onClick={() => setCurrentPage(page)}
            className={`px-4 py-2 rounded-lg transition-colors ${
              currentPage === page 
                ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-md" 
                : "bg-gray-200 text-gray-700 hover:bg-gray-300"
            }`}
          >
            Page {page}
          </button>
        ))}
      </div>

      {/* Tableau + Images côte à côte */}
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Power BI Iframe */}
        <div className="flex-1 h-[600px] shadow-lg border rounded-xl overflow-hidden">
          <iframe
            title="Power BI RH Dashboard"
            width="100%"
            height="100%"
            src={powerBISrc}
            frameBorder="0"
            allowFullScreen
          />
        </div>

        {/* Images associées */}
        {images.length > 0 && (
          <div className="flex flex-col gap-4 w-full lg:w-[400px]">
            {images.map((img, index) => (
              <div key={index} className="w-full">
                <img
                  src={img.src}
                  alt={img.alt}
                  className="rounded shadow w-full object-contain max-h-48"
                />
                <p className="text-sm text-center mt-1 text-gray-600">{img.alt}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default PowerBIDashboard;