const express = require("express");
const router = express.Router(); // 🔥 Assure-toi que cette ligne est présente !
const db = require("../db"); // 🔥 Vérifie que tu as bien `db.js` dans ton projet

// Route de connexion
router.post("/login", (req, res) => {  
  const { username, password } = req.body;
  console.log("📥 Requête reçue :", username, password);

  const sql = "SELECT * FROM users WHERE username = ? AND password = ?";
  db.query(sql, [username, password], (err, result) => {
    if (err) {
      console.error("❌ Erreur SQL :", err);
      return res.status(500).json({ message: "Erreur serveur" });
    }

    if (result.length > 0) {
      res.json({ success: true, message: "Connexion réussie" });
    } else {
      res.status(401).json({ success: false, message: "Identifiants incorrects" });
    }
  });
});

module.exports = router; // 🔥 Assure-toi que cette ligne est présente !



  

  