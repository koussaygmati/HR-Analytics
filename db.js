const mysql = require("mysql");

const db = mysql.createConnection({
  host: "localhost",
  user: "root", // Mets ton user MySQL
  password: "", // Mets ton mot de passe MySQL
  database: "pfe", // Mets le nom de ta base de données
});

db.connect((err) => {
  if (err) {
    console.error("❌ Erreur de connexion MySQL :", err);
  } else {
    console.log("✅ Connecté à MySQL");
  }
});

module.exports = db;


