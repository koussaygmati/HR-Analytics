const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const mysql = require("mysql");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const app = express();
const bcrypt = require('bcryptjs');
const saltRounds = 10; 

app.use(cors());
app.use(bodyParser.json());

// Import the search queries
const queries = require("./searchQueries");

// Configure Multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = "uploads/";
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir);
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

const upload = multer({ storage });

// Serve static files from the "uploads" folder
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Database connection
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "", // Add your MySQL password here if needed
  database: "pfe",
});

db.connect((err) => {
  if (err) {
    console.error("❌ Erreur de connexion MySQL:", err);
  } else {
    console.log("✅ Connecté à la base de données MySQL");
  }
});
const logAction = (req, action, username = null) => {
  const user = req.user || { id: null, username: username || 'guest' };
  const ip = req.ip || req.headers['x-forwarded-for'] || req.connection.remoteAddress;
  
  const sql = `
    INSERT INTO logs (user_id, username, action, ip_address, user_agent) 
    VALUES (?, ?, ?, ?, ?)
  `;
  
  db.query(sql, [
    user.id,
    user.username || username || 'unknown', // Use attempted username if available
    action,
    ip,
    req.headers['user-agent'] || 'unknown'
  ], (err) => {
    if (err) console.error('❌ Error logging action:', err);
  });
};

app.post("/api/search", (req, res) => {
  const { question } = req.body;

  if (!question) {
    return res.status(400).json({ success: false, message: "La question est requise." });
  }

  // Normalize the input (trim and lowercase)
  const normalizedQuestion = question.toLowerCase().trim();

  console.log("Search Query Received:", normalizedQuestion); // Debugging

  // Find the query
  const query = queries[normalizedQuestion];

  if (!query) {
    console.log("No matching query found for:", normalizedQuestion); // Debugging
    return res.status(404).json({ success: false, message: "Aucune correspondance trouvée." });
  }

  console.log("Executing Query:", query); // Debugging

  db.query(query, (err, results) => {
    if (err) {
      console.error("❌ Erreur SQL Recherche:", err);
      return res.status(500).json({ success: false, message: "Erreur base de données." });
    }

    console.log("Query Results:", results); // Debugging

    if (results.length === 0) {
      return res.json({ success: true, results: [], message: "Aucun employé trouvé." });
    }

    res.json({ success: true, results });
  });
});
// ====================  ADMIN ROUTES ====================

// ✅ Reject User (DELETE)
app.delete("/api/admin/reject-user/:id", (req, res) => {
  const { id } = req.params;
  const sql = "DELETE FROM users WHERE id = ? AND is_approved = FALSE";
  
  db.query(sql, [id], (err, result) => {
    if (err) {
      console.error("❌ Error rejecting user:", err);
      return res.status(500).json({ 
        success: false, 
        message: "Database error" 
      });
    }
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ 
        success: false, 
        message: "User not found or already approved" 
      });
    }
    
    res.json({ 
      success: true, 
      message: "User rejected successfully" 
    });
  });
});

// ✅ Delete Any User (DELETE)
app.delete("/api/admin/delete-user/:id", (req, res) => {
  const { id } = req.params;
  const sql = "DELETE FROM users WHERE id = ?";
  
  db.query(sql, [id], (err, result) => {
    if (err) {
      console.error("❌ Error deleting user:", err);
      return res.status(500).json({ 
        success: false, 
        message: "Database error" 
      });
    }
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ 
        success: false, 
        message: "User not found" 
      });
    }
    
    res.json({ 
      success: true, 
      message: "User deleted successfully" 
    });
  });
});


// ✅ ROUTE: Admin Login
app.post("/api/admin/login", (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    logAction(req, 'admin_login_failed_missing_fields', username);
    return res.status(400).json({ success: false, message: "Tous les champs sont requis." });
  }

  const sql = "SELECT * FROM users WHERE username = ? AND is_admin = TRUE";
  db.query(sql, [username], (err, results) => {
    if (err) {
      logAction(req, 'admin_login_error_database', username);
      console.error("❌ Erreur SQL Admin Login:", err);
      return res.status(500).json({ success: false, message: "Erreur serveur." });
    }

    if (results.length === 0) {
      logAction(req, 'admin_login_failed_invalid_credentials', username);
      return res.status(401).json({ success: false, message: "Accès administrateur refusé." });
    }

    const admin = results[0];

    if (password !== admin.password) {
      logAction(req, 'admin_login_failed_wrong_password', username);
      return res.status(401).json({ success: false, message: "Mot de passe incorrect." });
    }

    req.user = admin; // Set the admin user on request
    logAction(req, 'admin_login_success', username);
    res.json({ 
      success: true, 
      message: "Connexion admin réussie !", 
      isAdmin: true,
      username: admin.username // Include username in response if needed
    });
  });
});


// ✅ ROUTE: Get Pending Users (for admin approval)
app.get("/api/admin/pending-users", (req, res) => {
  const sql = "SELECT id, matricule, username, created_at FROM users WHERE is_approved = FALSE";
  db.query(sql, (err, results) => {
    if (err) {
      console.error("❌ Erreur SQL Récupération utilisateurs en attente:", err);
      return res.status(500).json({ success: false, message: "Erreur base de données." });
    }
    res.json({ success: true, users: results });
  });
});

// ✅ ROUTE: Approve User
app.post("/api/admin/approve-user/:id", (req, res) => {
  const { id } = req.params;
  const sql = "UPDATE users SET is_approved = TRUE WHERE id = ?";
  
  db.query(sql, [id], (err, result) => {
    if (err) {
      console.error("❌ Erreur SQL Approbation utilisateur:", err);
      return res.status(500).json({ success: false, message: "Erreur base de données." });
    }
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: "Utilisateur non trouvé." });
    }
    
    res.json({ success: true, message: "Utilisateur approuvé avec succès !" });
  });
});

// ✅ ROUTE: Get All Users
app.get("/api/admin/all-users", (req, res) => {
  const sql = "SELECT id, matricule, username, is_approved, created_at FROM users";
  db.query(sql, (err, results) => {
    if (err) {
      console.error("❌ Erreur SQL Récupération tous les utilisateurs:", err);
      return res.status(500).json({ success: false, message: "Erreur base de données." });
    }
    res.json({ success: true, users: results });
  });
});

// ✅ MODIFIED ROUTE: Signup (with proper password hashing)
app.post("/api/signup", async (req, res) => {
  const { matricule, username, password } = req.body;
  console.log("🔹 Requête reçue:", matricule, username, "****"); // Don't log actual password

  // Input validation
  if (!matricule || !username || !password) {
    return res.status(400).json({ 
      success: false, 
      message: "Tous les champs (matricule, username, password) sont requis." 
    });
  }

  if (!/^\d{5}$/.test(matricule)) {
    return res.status(400).json({
      success: false,
      message: "Le matricule doit être un nombre de 5 chiffres."
    });
  }

  if (password.length < 6) {
    return res.status(400).json({
      success: false,
      message: "Le mot de passe doit contenir au moins 6 caractères."
    });
  }

  try {
    // Hash the password with salt rounds 10
    const hashedPassword = await bcrypt.hash(password, 10);

    const sql = "INSERT INTO users (matricule, username, password, is_approved) VALUES (?, ?, ?, FALSE)";
    
    // Using promise-based query for better async/await handling
    db.query(sql, [matricule, username, hashedPassword], (err, result) => {
      if (err) {
        console.error("❌ Erreur SQL Inscription:", err);
        
        let errorMessage = "Erreur base de données.";
        if (err.code === 'ER_DUP_ENTRY') {
          errorMessage = "Ce matricule ou nom d'utilisateur existe déjà.";
        }
        
        return res.status(500).json({ 
          success: false, 
          message: errorMessage 
        });
      }
      
      console.log("✅ Utilisateur créé avec ID:", result.insertId);
      res.status(201).json({ 
        success: true, 
        message: "Inscription réussie ! En attente d'approbation admin." 
      });
    });
  } catch (err) {
    console.error("❌ Erreur serveur:", err);
    res.status(500).json({ 
      success: false, 
      message: "Erreur lors du traitement de votre demande." 
    });
  }
});

// ✅ MODIFIED ROUTE: Login (with password hash comparison)
app.post("/api/login", async (req, res) => {
  const { matricule, username, password } = req.body;

  if (!matricule || !username || !password) {
    logAction(req, 'login_failed_missing_fields', username);
    return res.status(400).json({ 
      success: false, 
      message: "Tous les champs sont requis." 
    });
  }

  try {
    const sql = "SELECT * FROM users WHERE matricule = ? AND username = ?";
    db.query(sql, [matricule, username], async (err, results) => {
      if (err) {
        logAction(req, 'login_error_database', username);
        console.error("❌ Erreur SQL Login:", err);
        return res.status(500).json({ success: false, message: "Erreur base de données." });
      }

      if (results.length === 0) {
        logAction(req, 'login_failed_invalid_credentials', username);
        return res.status(401).json({ 
          success: false, 
          message: "Matricule ou nom d'utilisateur incorrect." 
        });
      }

      const user = results[0];

      try {
        // Compare hashed password
        const isMatch = await bcrypt.compare(password, user.password);
        
        if (!isMatch) {
          logAction(req, 'login_failed_wrong_password', username);
          return res.status(401).json({ 
            success: false, 
            message: "Mot de passe incorrect." 
          });
        }

        if (!user.is_approved) {
          logAction(req, 'login_failed_not_approved', username);
          return res.status(403).json({ 
            success: false, 
            message: "Compte en attente d'approbation admin.",
            unapproved: true
          });
        }

        req.user = user;
        logAction(req, 'login_success', username);
        res.json({ 
          success: true, 
          message: "Connexion réussie !",
          isAdmin: user.is_admin || false 
        });
      } catch (err) {
        console.error("❌ Erreur de comparaison bcrypt:", err);
        res.status(500).json({ success: false, message: "Erreur d'authentification." });
      }
    });
  } catch (err) {
    console.error("❌ Erreur serveur:", err);
    res.status(500).json({ success: false, message: "Erreur serveur." });
  }
});
// ✅ MODIFIED ROUTE: Change Password (with hashing)
app.post("/api/change-password", async (req, res) => {
  const { username, currentPassword, newPassword } = req.body;

  if (!username || !currentPassword || !newPassword) {
    return res.status(400).json({
      success: false,
      message: "Tous les champs sont requis.",
    });
  }

  try {
    const sqlCheckUser = "SELECT * FROM users WHERE username = ?";
    db.query(sqlCheckUser, [username], async (err, results) => {
      if (err) {
        console.error("❌ Erreur SQL Vérification utilisateur:", err);
        return res.status(500).json({
          success: false,
          message: "Erreur serveur.",
        });
      }

      if (results.length === 0) {
        return res.status(404).json({
          success: false,
          message: "Utilisateur non trouvé.",
        });
      }

      const user = results[0];
      const isMatch = await bcrypt.compare(currentPassword, user.password);
      
      if (!isMatch) {
        return res.status(401).json({
          success: false,
          message: "Mot de passe actuel incorrect.",
        });
      }

      const hashedNewPassword = await bcrypt.hash(newPassword, saltRounds);
      const sqlUpdatePassword = "UPDATE users SET password = ? WHERE username = ?";
      
      db.query(sqlUpdatePassword, [hashedNewPassword, username], (err, result) => {
        if (err) {
          console.error("❌ Erreur SQL Mise à jour du mot de passe:", err);
          return res.status(500).json({
            success: false,
            message: "Erreur base de données.",
          });
        }

        console.log("✅ Mot de passe mis à jour avec succès !");
        res.json({
          success: true,
          message: "Mot de passe mis à jour avec succès !",
        });
      });
    });
  } catch (err) {
    console.error("❌ Erreur de changement de mot de passe:", err);
    res.status(500).json({ success: false, message: "Erreur serveur." });
  }
});

// ✅ ROUTE: Upload de fichier (Ajouter un document)
app.post("/api/upload", upload.single("document"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: "Aucun fichier téléchargé." });
  }

  const filePath = req.file.path;
  const fileName = req.file.filename;

  const sql = "INSERT INTO documents (file_name, file_path) VALUES (?, ?)";
  db.query(sql, [fileName, filePath], (err, result) => {
    if (err) {
      console.error("❌ Erreur SQL Enregistrement du fichier:", err);
      return res.status(500).json({ success: false, message: "Erreur base de données." });
    }

    console.log("✅ Fichier téléchargé et enregistré avec succès !");
    res.json({ success: true, message: "Fichier téléchargé avec succès !", file: { fileName } });
  });
});

// ✅ ROUTE: Récupérer la liste des fichiers
app.get("/api/files", (req, res) => {
  const sql = "SELECT * FROM documents";
  db.query(sql, (err, results) => {
    if (err) {
      console.error("❌ Erreur SQL Récupération des fichiers:", err);
      return res.status(500).json({ success: false, message: "Erreur base de données." });
    }

    res.json({ success: true, files: results });
  });
});

// ✅ ROUTE: Supprimer un fichier
app.delete("/api/delete/:id", (req, res) => {
  const fileId = req.params.id;

  const sqlSelect = "SELECT file_path FROM documents WHERE id = ?";
  db.query(sqlSelect, [fileId], (err, results) => {
    if (err) {
      console.error("❌ Erreur SQL Récupération du fichier:", err);
      return res.status(500).json({ success: false, message: "Erreur base de données." });
    }

    if (results.length === 0) {
      return res.status(404).json({ success: false, message: "Fichier introuvable." });
    }

    const filePath = results[0].file_path;

    fs.unlink(filePath, (err) => {
      if (err) {
        console.error("❌ Erreur lors de la suppression du fichier:", err);
        return res.status(500).json({ success: false, message: "Erreur lors de la suppression du fichier." });
      }

      const sqlDelete = "DELETE FROM documents WHERE id = ?";
      db.query(sqlDelete, [fileId], (err, result) => {
        if (err) {
          console.error("❌ Erreur SQL Suppression du fichier:", err);
          return res.status(500).json({ success: false, message: "Erreur base de données." });
        }

        res.json({ success: true, message: "Fichier supprimé avec succès !" });
      });
    });
  });
});



// ✅ ROUTE: Ajouter un employé (Updated with new fields)
app.post("/api/employees", (req, res) => {
  const {
    cin,
    firstName,
    lastName,
    fatherFirstName,
    motherFirstName,
    birthDate,
    birthPlace,
    email,
    position,
    department,
    phone,
    matricule,
    categorie,
    dateRecrutement,
    dateRetraite,
    residenceAdministrative,
    grade,
    status = 'active' 
   } = req.body;

  // Validate matricule (5 digits)
  if (!/^\d{5}$/.test(matricule)) {
    return res.status(400).json({
      success: false,
      message: "Le matricule doit contenir exactement 5 chiffres."
    });
  }

  const sql = `
    INSERT INTO employees (
      cin, firstName, lastName, fatherFirstName, motherFirstName, 
      birthDate, birthPlace, email, position, department, phone,
      matricule, categorie, dateRecrutement, dateRetraite, residenceAdministrative, grade,status
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,?)
  `;
  db.query(
    sql,
    [
      cin,
      firstName,
      lastName,
      fatherFirstName,
      motherFirstName,
      birthDate,
      birthPlace,
      email,
      position,
      department,
      phone,
      matricule,
      categorie,
      dateRecrutement,
      dateRetraite,
      residenceAdministrative,
      grade,
      status
    ],
    (err, result) => {
      if (err) {
        console.error("❌ Erreur SQL Ajout d'employé:", err);
        return res.status(500).json({ 
          success: false, 
          message: "Erreur base de données." 
        });
      }

      res.status(201).json({ 
        success: true, 
        message: "Employé ajouté avec succès !", 
        employeeId: result.insertId 
      });
    }
  );
});

// ✅ ROUTE: Récupérer tous les employés
app.get("/api/employees", (req, res) => {
  const sql = "SELECT * FROM employees";
  db.query(sql, (err, results) => {
    if (err) {
      console.error("❌ Erreur SQL Récupération des employés:", err);
      return res.status(500).json({ success: false, message: "Erreur base de données." });
    }

    res.json({ success: true, employees: results });
  });
});

// ✅ ROUTE: Modifier un employé (Updated with new fields)
app.put("/api/employees/:id", (req, res) => {
  const { id } = req.params;
  const {
    cin,
    firstName,
    lastName,
    fatherFirstName,
    motherFirstName,
    birthDate,
    birthPlace,
    email,
    position,
    department,
    phone,
    matricule,
    categorie,
    dateRecrutement,
    dateRetraite,
    residenceAdministrative,
    grade,
    status
  } = req.body;

  const sql = `
    UPDATE employees
    SET 
      cin = ?, 
      firstName = ?, 
      lastName = ?, 
      fatherFirstName = ?, 
      motherFirstName = ?, 
      birthDate = ?, 
      birthPlace = ?, 
      email = ?, 
      position = ?, 
      department = ?, 
      phone = ?,
      matricule = ?,
      categorie = ?,
      dateRecrutement = ?,
      dateRetraite = ?,
      residenceAdministrative = ?,
      grade = ? ,
      status = ?
    WHERE id = ?
  `;
  db.query(
    sql,
    [
      cin,
      firstName,
      lastName,
      fatherFirstName,
      motherFirstName,
      birthDate,
      birthPlace,
      email,
      position,
      department,
      phone,
      matricule,
      categorie,
      dateRecrutement,
      dateRetraite,
      residenceAdministrative,
      grade, 
      status,
      id
    ],
    (err, result) => {
      if (err) {
        console.error("❌ Erreur SQL Modification d'employé:", err);
        return res.status(500).json({ 
          success: false, 
          message: "Erreur base de données." 
        });
      }

      res.json({ 
        success: true, 
        message: "Employé mis à jour avec succès !" 
      });
    }
  );
});
app.get('/api/employees/check-matricule/:matricule', async (req, res) => {
  try {
    const { matricule } = req.params;
    const sql = "SELECT id FROM employees WHERE matricule = ?";
    
    db.query(sql, [matricule], (err, results) => {
      if (err) {
        console.error("Database error:", err);
        return res.status(500).json({ error: "Database error" });
      }
      
      res.json({
        exists: results.length > 0,
        employeeId: results.length > 0 ? results[0].id : null
      });
    });
  } catch (error) {
    console.error("Server error:", error);
    res.status(500).json({ error: "Server error" });
  }
});

// ✅ ROUTE: Get user profile (updated)
app.get("/api/profile", (req, res) => {
  const username = req.query.username; // Get username from query params
  
  if (!username) {
    return res.status(400).json({ 
      success: false, 
      message: "Username is required" 
    });
  }

  // First get user ID from username
  const getUserSql = "SELECT id FROM users WHERE username = ?";
  db.query(getUserSql, [username], (err, userResults) => {
    if (err) {
      console.error("❌ Error fetching user:", err);
      return res.status(500).json({ 
        success: false, 
        message: "Database error" 
      });
    }

    if (userResults.length === 0) {
      return res.status(404).json({ 
        success: false, 
        message: "User not found" 
      });
    }

    const user_id = userResults[0].id;
    
    // Then get profile
    const getProfileSql = "SELECT * FROM user_profiles WHERE user_id = ?";
    db.query(getProfileSql, [user_id], (err, profileResults) => {
      if (err) {
        console.error("❌ Error fetching profile:", err);
        return res.status(500).json({ 
          success: false, 
          message: "Database error" 
        });
      }

      res.json({ 
        success: true, 
        profile: profileResults[0] || null 
      });
    });
  });
});

// ✅ ROUTE: Create/Update user profile (updated)
app.post("/api/profile", (req, res) => {
  const { 
    username, // Changed from user_id to username
    full_name, 
    email, 
    phone, 
    department, 
    address, 
    bio 
  } = req.body;

  if (!username) {
    return res.status(400).json({ 
      success: false, 
      message: "Username is required" 
    });
  }

  // First get user ID from username
  const getUserSql = "SELECT id FROM users WHERE username = ?";
  db.query(getUserSql, [username], (err, userResults) => {
    if (err) {
      console.error("❌ Error fetching user:", err);
      return res.status(500).json({ 
        success: false, 
        message: "Database error" 
      });
    }

    if (userResults.length === 0) {
      return res.status(404).json({ 
        success: false, 
        message: "User not found" 
      });
    }

    const user_id = userResults[0].id;
    
    // Check if profile exists
    const checkSql = "SELECT id FROM user_profiles WHERE user_id = ?";
    db.query(checkSql, [user_id], (err, results) => {
      if (err) {
        console.error("❌ Error checking profile:", err);
        return res.status(500).json({ 
          success: false, 
          message: "Database error" 
        });
      }

      if (results.length > 0) {
        // Update existing profile
        const updateSql = `
          UPDATE user_profiles 
          SET 
            full_name = ?,
            email = ?,
            phone = ?,
            department = ?,
            address = ?,
            bio = ?,
            updated_at = CURRENT_TIMESTAMP
          WHERE user_id = ?
        `;
        
        db.query(updateSql, [
          full_name, email, phone, 
          department, address, bio, user_id
        ], (err, result) => {
          if (err) {
            console.error("❌ Error updating profile:", err);
            return res.status(500).json({ 
              success: false, 
              message: "Database error" 
            });
          }
          
          res.json({ 
            success: true, 
            message: "Profile updated successfully" 
          });
        });
      } else {
        // Create new profile
        const insertSql = `
          INSERT INTO user_profiles (
            user_id, full_name, email, phone, 
            department, address, bio
          )
          VALUES (?, ?, ?, ?, ?, ?, ?)
        `;
        
        db.query(insertSql, [
          user_id, full_name, email, phone, 
          department, address, bio
        ], (err, result) => {
          if (err) {
            console.error("❌ Error creating profile:", err);
            return res.status(500).json({ 
              success: false, 
              message: "Database error" 
            });
          }
          
          res.json({ 
            success: true, 
            message: "Profile created successfully" 
          });
        });
      }
    });
  });
});

// Upload profile image
app.post("/api/profile/upload", upload.single("profile_image"), (req, res) => {
  const username = req.body.username;

  if (!req.file || !username) {
    return res.status(400).json({ success: false, message: "Image or username missing" });
  }

  const imagePath = req.file.filename;

  const getUserSql = "SELECT id FROM users WHERE username = ?";
  db.query(getUserSql, [username], (err, userResults) => {
    if (err || userResults.length === 0) {
      return res.status(500).json({ success: false, message: "User not found" });
    }

    const user_id = userResults[0].id;

    const updateSql = `
      UPDATE user_profiles 
      SET profile_image = ? 
      WHERE user_id = ?
    `;
    db.query(updateSql, [imagePath, user_id], (err) => {
      if (err) {
        return res.status(500).json({ success: false, message: "Error saving image" });
      }
      res.json({ success: true, image: imagePath });
    });
  });
});
app.use("/uploads", express.static("uploads"));

app.post("/api/logout", (req, res) => {
  if (req.user) {
    logAction(req, 'logout', req.user.username);
  }
  res.json({ success: true, message: "Déconnexion réussie" });
});

app.get("/api/admin/logs", (req, res) => {
  const { limit = 50, page = 1 } = req.query;
  const offset = (page - 1) * limit;

  const sql = `
    SELECT l.*, u.is_admin 
    FROM logs l
    LEFT JOIN users u ON l.user_id = u.id
    ORDER BY l.timestamp DESC
    LIMIT ? OFFSET ?
  `;
  
  const countSql = "SELECT COUNT(*) as total FROM logs";
  
  db.query(countSql, (err, countResults) => {
    if (err) {
      console.error("❌ Error counting logs:", err);
      return res.status(500).json({ success: false, message: "Database error" });
    }
    
    db.query(sql, [parseInt(limit), parseInt(offset)], (err, results) => {
      if (err) {
        console.error("❌ Error fetching logs:", err);
        return res.status(500).json({ success: false, message: "Database error" });
      }
      
      res.json({
        success: true,
        logs: results,
        total: countResults[0].total,
        page: parseInt(page),
        limit: parseInt(limit)
      });
    });
  });
});
// Start the server
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`✅ Serveur démarré sur le port ${PORT}`);
});