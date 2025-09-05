import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
const fileIcons = {
  pdf: "📄",  // Page facing up
  doc: "📄",  // Page facing up
  docx: "📄", // Page facing up
  xls: "📈",  // Chart increasing
  xlsx: "📈", // Chart increasing
  ppt: "📑",  // Document with page curl
  pptx: "📑", // Document with page curl
  png: "🖼️",   // Framed picture
  jpg: "🖼️",   // Framed picture
  jpeg: "🖼️",  // Framed picture
  gif: "🖼️",   // Framed picture
  txt: "📋",   // Clipboard
  csv: "📋",   // Clipboard
  zip: "📁",   // File folder
  rar: "📁",   // File folder
  mp3: "🎵",   // Musical note
  mp4: "🎬",   // Clapper board
  default: "📂" // Open file folder
};

const GestionDocuments = () => {
  const [file, setFile] = useState(null);
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [notification, setNotification] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchFiles();
  }, []);

  const fetchFiles = async () => {
    try {
      const response = await axios.get("http://localhost:5000/api/files");
      setUploadedFiles(response.data.files);
    } catch (error) {
      console.error("Erreur lors de la récupération des fichiers:", error);
      showNotification("Erreur lors de la récupération des fichiers.", "error");
    }
  };

  const handleDragEnter = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files.length) {
      setFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const showNotification = (message, type = "success") => {
    setNotification({ message, type });
    setTimeout(() => setNotification(""), 3000);
  };

  const handleUpload = async () => {
    if (!file) {
      showNotification("Veuillez choisir un fichier à ajouter.", "error");
      return;
    }

    const formData = new FormData();
    formData.append("document", file);

    try {
      await axios.post("http://localhost:5000/api/upload", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      fetchFiles();
      showNotification("Fichier uploadé avec succès !");
      setFile(null);
      document.getElementById("file-upload").value = "";
    } catch (error) {
      console.error("Erreur lors de l'upload du fichier", error);
      showNotification("Échec de l'upload du fichier.", "error");
    }
  };

  const handleDeleteFile = async (fileId, fileName) => {
    const displayName = cleanFileName(fileName);
    if (!window.confirm(`Êtes-vous sûr de vouloir supprimer "${displayName}" ?`)) {
      return;
    }

    try {
      await axios.delete(`http://localhost:5000/api/delete/${fileId}`);
      fetchFiles();
      showNotification("Fichier supprimé avec succès !");
    } catch (error) {
      console.error("Erreur lors de la suppression du fichier", error);
      showNotification("Échec de la suppression du fichier.", "error");
    }
  };

  const getFileIcon = (fileName) => {
    const extension = fileName.split('.').pop().toLowerCase();
    return fileIcons[extension] || fileIcons.default;
  };

  const cleanFileName = (fileName) => {
    // Remove any numeric prefix (like "123-")
    return fileName.replace(/^\d+-/, "");
  };

  return (
     <div className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-100 p-8 relative">
      {/* 🔹 Home Button */}
      <button
        onClick={() => navigate("/home")}
        className="absolute top-6 right-6 flex items-center px-4 py-2 bg-white border border-blue-300 text-blue-600 rounded-lg shadow hover:bg-blue-50 transition"
      >
        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7m-9 11V9m4 11V9m-4 0H5a2 2 0 00-2 2v9a2 2 0 002 2h4m6 0h4a2 2 0 002-2v-9a2 2 0 00-2-2h-4" />
        </svg>
        Accueil
      </button>
      <h1 className="text-3xl font-bold text-blue-800 mb-8 text-center">Gestion des Documents</h1>
      
      <div className="max-w-6xl mx-auto">
        {/* Upload Section */}
        <div 
          className={`mb-8 p-8 border-2 border-dashed rounded-xl text-center transition-all duration-300 ${
            isDragging ? "border-blue-500 bg-blue-50" : "border-gray-300 hover:border-blue-400"
          }`}
          onDragEnter={handleDragEnter}
          onDragOver={(e) => e.preventDefault()}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <div className="flex flex-col items-center justify-center space-y-4">
            <svg className="w-12 h-12 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
            <p className="text-gray-600">
              {isDragging ? "Déposez votre fichier ici" : "Glissez-déposez un fichier ou cliquez pour sélectionner"}
            </p>
            <input
              type="file"
              onChange={handleFileChange}
              className="hidden"
              id="file-upload"
            />
            <label 
              htmlFor="file-upload"
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all duration-200 shadow-md hover:shadow-lg cursor-pointer"
            >
              Parcourir les fichiers
            </label>
            {file && (
              <div className="mt-4 p-3 bg-blue-100 text-blue-800 rounded-lg flex items-center">
                <span className="mr-2">{getFileIcon(file.name)}</span>
                <span className="truncate max-w-xs">{file.name}</span>
              </div>
            )}
          </div>
        </div>

        {/* Upload Button */}
        <div className="flex justify-center mb-8">
          <button
            onClick={handleUpload}
            disabled={!file}
            className={`px-8 py-3 text-lg font-medium rounded-lg transition-all duration-200 shadow-md ${
              file 
                ? "bg-gradient-to-r from-blue-600 to-blue-800 text-white hover:from-blue-700 hover:to-blue-900 hover:shadow-lg"
                : "bg-gray-300 text-gray-500 cursor-not-allowed"
            }`}
          >
            <svg className="w-5 h-5 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
            Uploader le document
          </button>
        </div>

        {/* Notification */}
        {notification && (
          <div className={`mb-8 p-4 rounded-lg text-center ${
            notification.type === "error" 
              ? "bg-red-100 text-red-800 border border-red-200"
              : "bg-green-100 text-green-800 border border-green-200"
          }`}>
            {notification.message}
          </div>
        )}

        {/* Files Grid */}
        {uploadedFiles.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {uploadedFiles.map((file) => (
              <div 
                key={file.id} 
                className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-200 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1"
              >
                <div className="p-6 flex flex-col items-center">
                  {/* File Icon */}
                  <div className="text-6xl mb-4">
                    {getFileIcon(file.file_name)}
                  </div>

                  {/* File Info */}
                  <div className="text-center w-full">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4 truncate">
                      {cleanFileName(file.file_name)}
                    </h3>
                  </div>

                  {/* Actions */}
                  <div className="flex space-x-3 w-full">
                    <a
                      href={`http://localhost:5000/uploads/${encodeURIComponent(file.file_name)}`}
                      download={file.file_name}
                      className="flex-1 px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition flex items-center justify-center"
                    >
                      <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                      </svg>
                      Télécharger
                    </a>
                    <button
                      onClick={() => handleDeleteFile(file.id, file.file_name)}
                      className="flex-1 px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition flex items-center justify-center"
                    >
                      <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                      Supprimer
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-white rounded-xl shadow-sm border border-gray-200">
            <svg className="w-16 h-16 mx-auto text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 13h6m-3-3v6m-9 1V7a2 2 0 012-2h6l2 2h6a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
            </svg>
            <h3 className="mt-4 text-lg font-medium text-gray-900">Aucun document trouvé</h3>
            <p className="mt-1 text-gray-500">Commencez par uploader vos premiers documents</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default GestionDocuments;