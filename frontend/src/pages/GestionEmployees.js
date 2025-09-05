import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import axios from "axios";
import jsPDF from "jspdf";
import logo from "../assets/logo.png";
import * as XLSX from 'xlsx';
import { useNavigate } from "react-router-dom";

const GestionEmployees = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [employees, setEmployees] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [alertMessage, setAlertMessage] = useState(null);
  const [formData, setFormData] = useState({
    cin: "",
    firstName: "",
    lastName: "",
    fatherFirstName: "",
    motherFirstName: "",
    birthDate: "",
    birthPlace: "",
    email: "",
    position: "",
    department: "administratif",
    phone: "",
    matricule: "",
    categorie: "4",
    dateRecrutement: "",
    dateRetraite: "",
    residenceAdministrative: "",
    status: "active"
  });
  const [editMode, setEditMode] = useState(false);
  const [editEmployeeId, setEditEmployeeId] = useState(null);
  const [sortBy, setSortBy] = useState("");
  const [numberOfEmployeesToShow, setNumberOfEmployeesToShow] = useState(10);
  const [errors, setErrors] = useState({});
  const [showForm, setShowForm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (location.state?.searchResults) {
      setEmployees(location.state.searchResults);
    } else {
      fetchEmployees();
    }
  }, [location.state]);

  const fetchEmployees = async () => {
    setIsLoading(true);
    try {
      const response = await axios.get("http://localhost:5000/api/employees");
      setEmployees(response.data.employees);
    } catch (error) {
      console.error("Erreur lors de la récupération des employés:", error);
      alert("Une erreur est survenue lors du chargement des employés");
    } finally {
      setIsLoading(false);
    }
  };

  const checkMatricule = async (matricule) => {
    try {
      const response = await axios.get(
        `http://localhost:5000/api/employees/check-matricule/${matricule}`
      );
      return response.data;
    } catch (error) {
      console.error("Error checking matricule:", error);
      return { exists: false, employeeId: null };
    }
  };

  const validateForm = async () => {
    const errors = {};
    let isValid = true;

    if (!formData.matricule) {
      errors.matricule = "Le matricule est obligatoire";
      isValid = false;
    } else if (!/^\d{5}$/.test(formData.matricule)) {
      errors.matricule = "Le matricule doit contenir exactement 5 chiffres";
      isValid = false;
    } else {
      const { exists, employeeId } = await checkMatricule(formData.matricule);
      if (exists && (!editMode || (editMode && employeeId !== editEmployeeId))) {
        errors.matricule = "Ce matricule existe déjà";
        isValid = false;
      }
    }

    if (!formData.firstName.trim() || !formData.lastName.trim()) {
      errors.name = "Le nom et le prénom sont obligatoires";
      isValid = false;
    }

    if (!/^\d{8}$/.test(formData.cin)) {
      errors.cin = "Le CIN doit contenir exactement 8 chiffres";
      isValid = false;
    }

    if (!/^\d{8}$/.test(formData.phone)) {
      errors.phone = "Le numéro de téléphone doit contenir exactement 8 chiffres";
      isValid = false;
    }

    setErrors(errors);
    return isValid;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    
    if (errors[name]) {
      setErrors({ ...errors, [name]: null });
    }
  };

  const handleSubmit = async (e) => {
  e.preventDefault();

  if (!(await validateForm())) {
    return;
  }

  setIsLoading(true);
  try {
    if (editMode) {
      await axios.put(
        `http://localhost:5000/api/employees/${editEmployeeId}`, 
        formData
      );
      setEditMode(false);
      setEditEmployeeId(null);
      setAlertMessage({ type: 'success', message: 'Employé modifié avec succès!' });
    } else {
      await axios.post(
        "http://localhost:5000/api/employees", 
        formData
      );
      setAlertMessage({ type: 'success', message: 'Employé ajouté avec succès!' });
    }
    
    setFormData({
      cin: "",
      firstName: "",
      lastName: "",
      fatherFirstName: "",
      motherFirstName: "",
      birthDate: "",
      birthPlace: "",
      email: "",
      position: "",
      department: "administratif",
      phone: "",
      matricule: "",
      categorie: "4",
      dateRecrutement: "",
      dateRetraite: "",
      residenceAdministrative: "",
      status: "active"
    });
    setErrors({});
    setShowForm(false);
    fetchEmployees();
  } catch (error) {
    console.error("Erreur lors de l'ajout/modification de l'employé:", error);
    setAlertMessage({ type: 'error', message: 'Une erreur est survenue. Veuillez réessayer.' });
  } finally {
    setIsLoading(false);
    // Clear the alert after 5 seconds
    setTimeout(() => {
      setAlertMessage(null);
    }, 5000);
  }
};

 

  const handleEdit = (employee) => {
    setFormData(employee);
    setEditMode(true);
    setEditEmployeeId(employee.id);
    setShowForm(true);
    setErrors({});
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const sortEmployees = (employees) => {
    const sorted = [...employees];
    switch (sortBy) {
      case "name":
        return sorted.sort((a, b) =>
          `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`)
        );
      case "department":
        return sorted.sort((a, b) => a.department.localeCompare(b.department));
      case "hireDate":
        return sorted.sort((a, b) => new Date(a.dateRecrutement) - new Date(b.dateRecrutement));
      case "status":
        return sorted.sort((a, b) => a.status.localeCompare(b.status));
      default:
        return sorted;
    }
  };

  const generatePDF = (employee) => {
  const pdf = new jsPDF();
  const img = new Image();
  img.src = logo;

  img.onload = () => {
    pdf.addImage(img, "PNG", 20, 10, 30, 15);
    pdf.setFontSize(18);
    pdf.setFont("helvetica", "bold");
    pdf.setTextColor(0, 0, 128);
    pdf.text("FICHE EMPLOYÉ", 105, 20, { align: "center" });
    
    pdf.setDrawColor(0, 0, 128);
    pdf.setLineWidth(0.5);
    pdf.line(20, 25, 190, 25);
    
    pdf.setFontSize(16);
    pdf.text(`${employee.firstName || ""} ${employee.lastName || ""}`, 105, 35, { align: "center" });
    
    pdf.setFontSize(12);
    pdf.setFont("helvetica", "normal");
    
    // Personal Information
    pdf.setTextColor(0, 0, 0);
    pdf.setFont("helvetica", "bold");
    pdf.text("INFORMATIONS PERSONNELLES", 20, 45);
    pdf.setFont("helvetica", "normal");
    
    const personalInfo = [
      { label: "CIN", value: employee.cin || "Non spécifié" },
      { label: "Matricule", value: employee.matricule || "Non spécifié" },
      { label: "Date de Naissance", 
        value: employee.birthDate ? new Date(employee.birthDate).toLocaleDateString('fr-FR') : "Non spécifié" },
      { label: "Lieu de Naissance", value: employee.birthPlace || "Non spécifié" }
    ];
    
    let y = 55;
    personalInfo.forEach((info) => {
      pdf.setTextColor(0, 0, 128);
      pdf.text(`${info.label}:`, 20, y);
      pdf.setTextColor(0, 0, 0);
      pdf.text(info.value.toString(), 70, y); // Ensure value is string
      y += 8;
    });
    
    // Family Information
    y += 5;
    pdf.setFont("helvetica", "bold");
    pdf.text("INFORMATIONS FAMILIALES", 20, y);
    pdf.setFont("helvetica", "normal");
    y += 10;
    
    const familyInfo = [
      { label: "Prénom du Père", value: employee.fatherFirstName || "Non spécifié" },
      { label: "Prénom de la Mère", value: employee.motherFirstName || "Non spécifié" }
    ];
    
    familyInfo.forEach((info) => {
      pdf.setTextColor(0, 0, 128);
      pdf.text(`${info.label}:`, 20, y);
      pdf.setTextColor(0, 0, 0);
      pdf.text(info.value.toString(), 70, y); // Ensure value is string
      y += 8;
    });
    
    // Professional Information
    y += 5;
    pdf.setFont("helvetica", "bold");
    pdf.text("INFORMATIONS PROFESSIONNELLES", 20, y);
    pdf.setFont("helvetica", "normal");
    y += 10;
    
    const statusMap = {
      active: "Actif",
      retired: "Retraité",
      deceased: "Décès",
      work_accident: "Accident de travail",
      congé_maladie: "Congé maladie",
      suspended: "Suspension",
      excluded: "Exclu"
    };

    const professionalInfo = [
      { label: "Statut", value: statusMap[employee.status] || "Non spécifié" },
      { label: "Catégorie", value: employee.categorie ? employee.categorie.toString() : "Non spécifié" }, // Convert to string
      { label: "Date de Recrutement", 
        value: employee.dateRecrutement ? new Date(employee.dateRecrutement).toLocaleDateString('fr-FR') : "Non spécifié" },
      { label: "Date de Retraite", 
        value: employee.dateRetraite ? new Date(employee.dateRetraite).toLocaleDateString('fr-FR') : "Non spécifié" },
      { label: "Résidence Administrative", value: employee.residenceAdministrative || "Non spécifié" },
      { label: "Poste", value: employee.position || "Non spécifié" },
      { label: "Département", value: employee.department || "Non spécifié" }
    ];
    
    professionalInfo.forEach((info) => {
      pdf.setTextColor(0, 0, 128);
      pdf.text(`${info.label}:`, 20, y);
      pdf.setTextColor(0, 0, 0);
      pdf.text(info.value.toString(), 70, y); // Ensure value is string
      y += 8;
    });
    
    // Contact Information
    y += 5;
    pdf.setFont("helvetica", "bold");
    pdf.text("COORDONNÉES", 20, y);
    pdf.setFont("helvetica", "normal");
    y += 10;
    
    const contactInfo = [
      { label: "Email", value: employee.email || "Non spécifié" },
      { label: "Téléphone", value: employee.phone || "Non spécifié" }
    ];
    
    contactInfo.forEach((info) => {
      pdf.setTextColor(0, 0, 128);
      pdf.text(`${info.label}:`, 20, y);
      pdf.setTextColor(0, 0, 0);
      pdf.text(info.value.toString(), 70, y); // Ensure value is string
      y += 8;
    });
    
    // Footer
    pdf.setFontSize(10);
    pdf.setTextColor(100, 100, 100);
    pdf.text("Généré le " + new Date().toLocaleDateString('fr-FR'), 20, 280);
    pdf.text("Page 1/1", 190, 280, { align: "right" });
    
    pdf.save(`Fiche_Employé_${employee.firstName}_${employee.lastName}.pdf`);
  };
  
  img.onerror = (error) => {
    console.error("Failed to load logo:", error);
    alert("Erreur lors du chargement du logo. Veuillez réessayer.");
  };
};
  const exportToExcel = () => {
    const excelData = employees.map(employee => ({
      "Matricule": employee.matricule,
      "Nom": employee.lastName,
      "Prénom": employee.firstName,
      "CIN": employee.cin,
      "Date Naissance": employee.birthDate ? new Date(employee.birthDate).toLocaleDateString('fr-FR') : "",
      "Lieu Naissance": employee.birthPlace,
      "Prénom Père": employee.fatherFirstName,
      "Prénom Mère": employee.motherFirstName,
      "Statut": getStatusDisplay(employee.status).text,
      "Catégorie": employee.categorie,
      "Poste": employee.position,
      "Département": employee.department,
      "Date Recrutement": employee.dateRecrutement ? new Date(employee.dateRecrutement).toLocaleDateString('fr-FR') : "",
      "Date Retraite": employee.dateRetraite ? new Date(employee.dateRetraite).toLocaleDateString('fr-FR') : "",
      "Résidence Administrative": employee.residenceAdministrative,
      "Email": employee.email,
      "Téléphone": employee.phone
    }));

    const worksheet = XLSX.utils.json_to_sheet(excelData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Employés");
    XLSX.writeFile(workbook, "liste_employes.xlsx", { compression: true });
  };

  const getStatusDisplay = (status) => {
    const statusMap = {
      active: { text: "Actif", color: "bg-green-100 text-green-800" },
      retired: { text: "Retraité", color: "bg-blue-100 text-blue-800" },
      deceased: { text: "Décès", color: "bg-gray-100 text-gray-800" },
      work_accident: { text: "Accident de travail", color: "bg-red-100 text-red-800" },
      congé_maladie: { text: " congé Maladie", color: "bg-yellow-100 text-yellow-800" },
      suspended: { text: "Suspendu", color: "bg-orange-100 text-orange-800" },
      excluded: { text: "Exclu", color: "bg-purple-100 text-purple-800" }
    };
    return statusMap[status] || { text: "Inconnu", color: "bg-gray-100 text-gray-800" };
  };

  const filteredAndSortedEmployees = sortEmployees(
    employees.filter(employee =>
      `${employee.firstName} ${employee.lastName} ${employee.matricule} ${employee.cin}`
        .toLowerCase()
        .includes(searchTerm.toLowerCase())
    )
  ).slice(0, numberOfEmployeesToShow === "all" ? employees.length : numberOfEmployeesToShow);

  const resetForm = () => {
    setFormData({
      cin: "",
      firstName: "",
      lastName: "",
      fatherFirstName: "",
      motherFirstName: "",
      birthDate: "",
      birthPlace: "",
      email: "",
      position: "",
      department: "administratif",
      phone: "",
      matricule: "",
      categorie: "4",
      dateRecrutement: "",
      dateRetraite: "",
      residenceAdministrative: "",
      
      status: "active"
    });
    setEditMode(false);
    setEditEmployeeId(null);
    setErrors({});
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Gestion des Employés</h1>
            <p className="text-gray-600 mt-2">Gérez les informations de vos employés</p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4 mt-4 md:mt-0">
            <button
        onClick={() => navigate("/home")}
         className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 shadow-md hover:shadow-lg transition-all duration-300 font-medium flex items-center justify-center gap-2"
      >
        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7m-9 11V9m4 11V9m-4 0H5a2 2 0 00-2 2v9a2 2 0 002 2h4m6 0h4a2 2 0 002-2v-9a2 2 0 00-2-2h-4" />
        </svg>
        Accueil
      </button>
            <button 
              onClick={() => {
                setShowForm(!showForm);
                if (editMode) resetForm();
              }}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 shadow-md hover:shadow-lg transition-all duration-300 font-medium flex items-center justify-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              {showForm ? "Masquer le formulaire" : "Ajouter un employé"}
            </button>
            
            <button
              onClick={exportToExcel}
              className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 shadow-md hover:shadow-lg transition-all duration-300 font-medium flex items-center justify-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Exporter Excel
            </button>
          </div>
        </div>
{alertMessage && (
        <div className={`fixed top-4 right-4 z-50 p-4 rounded-md shadow-lg ${
          alertMessage.type === 'success' 
            ? 'bg-green-100 border border-green-400 text-green-700' 
            : 'bg-red-100 border border-red-400 text-red-700'
        }`}>
          <div className="flex items-center">
            {alertMessage.type === 'success' ? (
              <svg className="w-5 h-5 mr-2 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            ) : (
              <svg className="w-5 h-5 mr-2 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            )}
            <span>{alertMessage.message}</span>
            <button 
              onClick={() => setAlertMessage(null)} 
              className="ml-4 text-gray-500 hover:text-gray-700"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      )}

        {/* Form Section */}
        {(showForm || editMode) && (
          <div className="bg-white rounded-xl shadow-lg mb-8 overflow-hidden border border-gray-200">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
                  {editMode ? (
                    <>
                      <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                      Modifier un Employé
                    </>
                  ) : (
                    <>
                      <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                      </svg>
                      Ajouter un Nouvel Employé
                    </>
                  )}
                </h2>
                {editMode && (
                  <button
                    onClick={resetForm}
                    className="text-gray-500 hover:text-gray-700"
                    title="Annuler"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                )}
              </div>
              
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {/* Personal Information */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-medium text-gray-700 border-b pb-2">Informations Personnelles</h3>
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-gray-700">CIN <span className="text-red-500">*</span></label>
                      <input
                        type="text"
                        name="cin"
                        value={formData.cin}
                        onChange={handleInputChange}
                        className={`w-full p-3 border ${errors.cin ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500`}
                        placeholder="12345678"
                        maxLength="8"
                      />
                      {errors.cin && <p className="mt-1 text-sm text-red-600">{errors.cin}</p>}
                    </div>
                    
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-gray-700">Matricule <span className="text-red-500">*</span></label>
                      <input
                        type="text"
                        name="matricule"
                        value={formData.matricule}
                        onChange={handleInputChange}
                        className={`w-full p-3 border ${errors.matricule ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500`}
                        placeholder="12345"
                        maxLength="5"
                      />
                      {errors.matricule && <p className="mt-1 text-sm text-red-600">{errors.matricule}</p>}
                    </div>
                    
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-gray-700">Prénom <span className="text-red-500">*</span></label>
                      <input
                        type="text"
                        name="firstName"
                        value={formData.firstName}
                        onChange={handleInputChange}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-gray-700">Nom <span className="text-red-500">*</span></label>
                      <input
                        type="text"
                        name="lastName"
                        value={formData.lastName}
                        onChange={handleInputChange}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-gray-700">Date de Naissance <span className="text-red-500">*</span></label>
                      <input
                        type="date"
                        name="birthDate"
                        value={formData.birthDate}
                        onChange={handleInputChange}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-gray-700">Lieu de Naissance</label>
                      <input
                        type="text"
                        name="birthPlace"
                        value={formData.birthPlace}
                        onChange={handleInputChange}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                  </div>

                  {/* Family Information */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-medium text-gray-700 border-b pb-2">Informations Familiales</h3>
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-gray-700">Prénom du Père</label>
                      <input
                        type="text"
                        name="fatherFirstName"
                        value={formData.fatherFirstName}
                        onChange={handleInputChange}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-gray-700">Prénom de la Mère</label>
                      <input
                        type="text"
                        name="motherFirstName"
                        value={formData.motherFirstName}
                        onChange={handleInputChange}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                    
                    <h3 className="text-lg font-medium text-gray-700 border-b pb-2 mt-6">Coordonnées</h3>
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-gray-700">Email <span className="text-red-500">*</span></label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-gray-700">Téléphone <span className="text-red-500">*</span></label>
                      <input
                        type="text"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        className={`w-full p-3 border ${errors.phone ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500`}
                        placeholder="12345678"
                        maxLength="8"
                      />
                      {errors.phone && <p className="mt-1 text-sm text-red-600">{errors.phone}</p>}
                    </div>
                  </div>

                  {/* Professional Information */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-medium text-gray-700 border-b pb-2">Informations Professionnelles</h3>
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-gray-700">Statut <span className="text-red-500">*</span></label>
                      <select
                        name="status"
                        value={formData.status}
                        onChange={handleInputChange}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      >
                        <option value="active">Actif</option>
                        <option value="retired">Retraité</option>
                        <option value="deceased">Décès</option>
                        <option value="work_accident">Accident de travail</option>
                        <option value="congé_maladie">Congé maladie</option>
                        <option value="suspended">Suspension</option>
                        <option value="excluded">Exclu</option>
                      </select>
                    </div>
                    
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-gray-700">Catégorie <span className="text-red-500">*</span></label>
                      <select
                        name="categorie"
                        value={formData.categorie}
                        onChange={handleInputChange}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      >
                        {Array.from({length: 8}, (_, i) => i + 4).map(option => (
                          <option key={option} value={option}>{option}</option>
                        ))}
                      </select>
                    </div>
                    
                   
                    
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-gray-700">Poste <span className="text-red-500">*</span></label>
                      <input
                        type="text"
                        name="position"
                        value={formData.position}
                        onChange={handleInputChange}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-gray-700">Département <span className="text-red-500">*</span></label>
                      <select
                        name="department"
                        value={formData.department}
                        onChange={handleInputChange}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      >
                        <option value="administratif">Administratif</option>
                        <option value="technique">Technique</option>
                        <option value="commercial">Commercial</option>
                        
                      </select>
                    </div>
                    
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-gray-700">Date de Recrutement</label>
                      <input
                        type="date"
                        name="dateRecrutement"
                        value={formData.dateRecrutement}
                        onChange={handleInputChange}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-gray-700">Date de Retraite</label>
                      <input
                        type="date"
                        name="dateRetraite"
                        value={formData.dateRetraite}
                        onChange={handleInputChange}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-gray-700">Résidence Administrative</label>
                      <input
                        type="text"
                        name="residenceAdministrative"
                        value={formData.residenceAdministrative}
                        onChange={handleInputChange}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                  </div>
                </div>
                
                <div className="flex justify-end gap-4 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      resetForm();
                      setShowForm(false);
                    }}
                    className="px-6 py-3 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 shadow-md hover:shadow-lg transition-all duration-300 font-medium"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 shadow-md hover:shadow-lg transition-all duration-300 font-medium flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                  >
                    {isLoading ? (
                      <>
                        <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        En cours...
                      </>
                    ) : (
                      <>
                        {editMode ? "Mettre à jour" : "Ajouter Employé"}
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Search and Filter Section */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-6 border border-gray-200">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="relative w-full md:w-1/3">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <input
                type="text"
                placeholder="Rechercher un employé..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
              />
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white"
              >
                <option value="">Trier par</option>
                <option value="name">Nom</option>
                <option value="department">Département</option>
                <option value="status">Statut</option>
                
              </select>
              
              <select
                value={numberOfEmployeesToShow}
                onChange={(e) => setNumberOfEmployeesToShow(e.target.value === "all" ? "all" : Number(e.target.value))}
                className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white"
              >
                <option value={5}>5 employés</option>
                <option value={10}>10 employés</option>
                <option value={20}>20 employés</option>
                <option value={50}>50 employés</option>
                <option value={100}>100 employés</option>
                <option value="all">Tous</option>
              </select>
            </div>
          </div>
        </div>

        {/* Employees Table */}
        <div className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-200">
          {isLoading ? (
            <div className="flex justify-center items-center p-12">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            </div>
          ) : filteredAndSortedEmployees.length === 0 ? (
            <div className="text-center p-12">
              <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <h3 className="mt-2 text-lg font-medium text-gray-900">Aucun employé trouvé</h3>
              <p className="mt-1 text-gray-500">Essayez de modifier vos critères de recherche</p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gradient-to-r from-blue-800 to-blue-600 text-white">
                    <tr>
                      <th scope="col" className="px-6 py-4 text-left text-sm font-medium uppercase tracking-wider">Matricule</th>
                      <th scope="col" className="px-6 py-4 text-left text-sm font-medium uppercase tracking-wider">Nom Complet</th>
                      <th scope="col" className="px-6 py-4 text-left text-sm font-medium uppercase tracking-wider">Statut</th>
                      <th scope="col" className="px-6 py-4 text-left text-sm font-medium uppercase tracking-wider">Poste</th>
                      <th scope="col" className="px-6 py-4 text-left text-sm font-medium uppercase tracking-wider">Département</th>
                      <th scope="col" className="px-6 py-4 text-right text-sm font-medium uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredAndSortedEmployees.map((employee) => (
                      <tr key={employee.id} className="hover:bg-gray-50 transition-colors duration-150">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{employee.matricule}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="flex-shrink-0 h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center">
                              <span className="text-blue-800 font-medium">
                                {employee.firstName?.charAt(0)}{employee.lastName?.charAt(0)}
                              </span>
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900">{`${employee.firstName} ${employee.lastName}`}</div>
                              <div className="text-sm text-gray-500">{employee.email}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusDisplay(employee.status).color}`}>
                            {getStatusDisplay(employee.status).text}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{employee.position}</div>
                          <div className="text-sm text-gray-500">Cat. {employee.categorie}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                            {employee.department}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <div className="flex justify-end space-x-2">
                            <button
                              onClick={() => handleEdit(employee)}
                              className="text-blue-600 hover:text-blue-900 p-2 rounded-md hover:bg-blue-50 transition-colors"
                              title="Modifier"
                            >
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                              </svg>
                            </button>
                            
                            <button
                              onClick={() => generatePDF(employee)}
                              className="text-green-600 hover:text-green-900 p-2 rounded-md hover:bg-green-50 transition-colors"
                              title="Générer PDF"
                            >
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                              </svg>
                            </button>
                            
                            
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              
              <div className="bg-gray-50 px-6 py-4 flex items-center justify-between border-t border-gray-200">
                <div className="flex-1 flex justify-between items-center">
                  <div className="text-sm text-gray-700">
                    Affichage de <span className="font-medium">1</span> à <span className="font-medium">{Math.min(numberOfEmployeesToShow, filteredAndSortedEmployees.length)}</span> sur <span className="font-medium">{employees.length}</span> employés
                  </div>
                  {numberOfEmployeesToShow < employees.length && (
                    <button
                      onClick={() => setNumberOfEmployeesToShow("all")}
                      className="ml-3 px-4 py-2 bg-white border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50"
                    >
                      Voir tout
                    </button>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default GestionEmployees;