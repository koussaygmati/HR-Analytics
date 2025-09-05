import React, { useState } from "react";
import zxcvbn from "zxcvbn";

const PasswordStrengthChecker = ({ password }) => {
  const testResult = zxcvbn(password);
  const strength = testResult.score; // Score ranges from 0 (weak) to 4 (strong)

  // Strength levels
  const strengthLevels = ["Très faible 🔴", "Faible 🟠", "Moyen 🟡", "Fort 🟢", "Très fort 🟢🔵"];

  // Color styling based on strength
  const getColor = (score) => {
    switch (score) {
      case 0:
      case 1:
        return "red";
      case 2:
        return "orange";
      case 3:
        return "green";
      case 4:
        return "blue";
      default:
        return "gray";
    }
  };

  return (
    <div>
      <p style={{ color: getColor(strength) }}>
        Force du mot de passe : {strengthLevels[strength]}
      </p>
      <progress value={strength} max="4" style={{ width: "100%" }}></progress>
    </div>
  );
};

export default PasswordStrengthChecker;
