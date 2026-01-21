import React, { useState } from "react";
import "./DispatchForm.css";

interface DispatchFormProps {
  onSubmit: (patientAddress: string, requiresLabDropoff: boolean) => void;
  isLoading?: boolean;
}

export const DispatchForm: React.FC<DispatchFormProps> = ({
  onSubmit,
  isLoading = false,
}) => {
  const [patientAddress, setPatientAddress] = useState("");
  const [requiresLabDropoff, setRequiresLabDropoff] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (patientAddress.trim()) {
      onSubmit(patientAddress, requiresLabDropoff);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="dispatch-form">
      <div className="form-group">
        <label htmlFor="patientAddress">Patient's Address</label>
        <input
          id="patientAddress"
          type="text"
          placeholder="Enter patient's address"
          value={patientAddress}
          onChange={(e) => setPatientAddress(e.target.value)}
          disabled={isLoading}
          required
        />
      </div>

      <div className="form-group checkbox">
        <label htmlFor="labDropoff">
          <input
            id="labDropoff"
            type="checkbox"
            checked={requiresLabDropoff}
            onChange={(e) => setRequiresLabDropoff(e.target.checked)}
            disabled={isLoading}
          />
          Lab Drop-off Required
        </label>
      </div>

      <button type="submit" disabled={isLoading || !patientAddress.trim()}>
        {isLoading ? "Finding..." : "Find Optimal Clinician"}
      </button>
    </form>
  );
};
