import { useState } from "react";
import "./App.css";
import { DispatchForm } from "./components/DispatchForm";
import { ResultCard } from "./components/ResultCard";
import type { DispatchResult } from "./utils/distance";
import { findOptimalClinician } from "./utils/distance";
import { clinicians } from "./data/clinicians";
import { labs } from "./data/labs";

function App() {
  const [result, setResult] = useState<DispatchResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | undefined>();

  const handleFindClinician = (
    patientAddress: string,
    requiresLabDropoff: boolean
  ) => {
    setIsLoading(true);
    setError(undefined);

    // Simulate a brief delay to show loading state
    setTimeout(() => {
      try {
        // For simplicity, use the closest lab (in a real app, you'd calculate nearest lab)
        const nearestLab = labs[0]; // Edina Lab as default

        const dispatchResult = findOptimalClinician(
          patientAddress,
          requiresLabDropoff,
          clinicians,
          nearestLab
        );

        if (dispatchResult) {
          setResult(dispatchResult);
          setError(undefined);
        } else {
          setError("Unable to find an optimal clinician.");
          setResult(null);
        }
      } catch (err) {
        setError("An error occurred while finding the clinician.");
        setResult(null);
      } finally {
        setIsLoading(false);
      }
    }, 500);
  };

  return (
    <div className="app">
      <div className="container">
        <header className="app-header">
          <h1>Clinician Dispatch Dashboard</h1>
          <p>Find the optimal clinician for home visits</p>
        </header>

        <main className="app-main">
          <DispatchForm onSubmit={handleFindClinician} isLoading={isLoading} />
          <ResultCard result={result} isLoading={isLoading} error={error} />
        </main>
      </div>
    </div>
  );
}

export default App;
