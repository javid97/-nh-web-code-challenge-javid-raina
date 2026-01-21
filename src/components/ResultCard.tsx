import React from "react";
import type { DispatchResult } from "../utils/distance";
import "./ResultCard.css";

interface ResultCardProps {
  result: DispatchResult | null;
  isLoading?: boolean;
  error?: string;
}

export const ResultCard: React.FC<ResultCardProps> = ({
  result,
  isLoading = false,
  error,
}) => {
  if (isLoading) {
    return (
      <div className="result-card loading">
        <p>Calculating optimal clinician...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="result-card error">
        <p>{error}</p>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="result-card empty">
        <p>Submit a patient address to find the optimal clinician.</p>
      </div>
    );
  }

  return (
    <div className="result-card success">
      <div className="result-header">
        <h3>Optimal Clinician</h3>
      </div>
      <div className="result-content">
        <div className="clinician-info">
          <p className="clinician-name">{result.clinician.name}</p>
          <p className="clinician-address">{result.clinician.address}</p>
        </div>
        <div className="distance-info">
          <p className="distance-label">Estimated Round-Trip Distance</p>
          <p className="distance-value">{result.totalDistance} miles</p>
        </div>
      </div>
    </div>
  );
};
