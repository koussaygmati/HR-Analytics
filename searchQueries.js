const queries = {
    "responsable rh": "SELECT * FROM employees WHERE position LIKE '%responsable rh%'",
    "directeur general": "SELECT * FROM employees WHERE position LIKE '%directeur general%'",
    "comptable general": "SELECT * FROM employees WHERE position LIKE '%comptable general%'",
    "technicien marketing": "SELECT * FROM employees WHERE position LIKE '%technicien marketing%'",
    "technicien commercial": "SELECT * FROM employees WHERE position LIKE '%technicien commercial%'",
    "editeur": "SELECT * FROM employees WHERE position LIKE '%editeur%'",
    "expert en action": "SELECT * FROM employees WHERE position LIKE '%expert en action%'",
     "financier": "SELECT * FROM employees WHERE position LIKE '%financier%'",

    "responsable rh": "SELECT * FROM employees WHERE position LIKE '%responsable rh%'",
    "développeur": "SELECT * FROM employees WHERE position LIKE '%Développeur%'",
    "comptable": "SELECT * FROM employees WHERE position LIKE '%Comptable%'",
    "technique": "SELECT * FROM employees WHERE department LIKE '%technique%'",
    "administratuve": "SELECT * FROM employees WHERE department LIKE '%administratuve%'",
    "finance": "SELECT * FROM employees WHERE department LIKE '%Finance%'",
    "marketing": "SELECT * FROM employees WHERE department LIKE '%Marketing%'",
    "employé": "SELECT * FROM employees",
    "emp": "SELECT * FROM employees",
  };
  
  module.exports = queries;