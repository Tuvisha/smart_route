import { useState } from "react";
import MapView from "./components/MapView";
import LocationForm from "./components/LocationForm";

function App() {
  const [mode, setMode] = useState("fleet");

  const [startPosition, setStartPosition] = useState(null);
  const [endPosition, setEndPosition] = useState(null);
  const [route, setRoute] = useState(null);
  const [distance, setDistance] = useState(null);
  const [eta, setEta] = useState(null);

  const handleStartJourney = (data) => {
    setStartPosition(data.start);
    setEndPosition(data.end);
    setRoute(data.route);
    setDistance(data.distance);
    setEta(data.eta);
  };

  return (
    <div style={{ display: "flex", height: "100vh", width: "100vw" }}>
      {/* LEFT PANEL */}
      <div
        style={{
          width: "25%",
          background: "#f9fafb",
          borderRight: "1px solid #e5e7eb",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Fleet View */}
        <div
          onClick={() => setMode("fleet")}
          style={{
            padding: "20px",
            cursor: "pointer",
            background: mode === "fleet" ? "#ffffff" : "#e5e7eb",
            opacity: mode === "fleet" ? 1 : 0.6,
            borderBottom: "1px solid #d1d5db",
          }}
        >
          <h3>🚚 Fleet View</h3>
          <p>Active vehicles overview</p>
        </div>

        {/* Driver View */}
        <div
          onClick={() => setMode("driver")}
          style={{
            padding: "20px",
            cursor: "pointer",
            background: mode === "driver" ? "#ffffff" : "#e5e7eb",
            opacity: mode === "driver" ? 1 : 0.6,
            flex: 1,
          }}
        >
          <h3>🚗 Driver View</h3>

          {mode === "driver" && (
            <>
              <LocationForm onStart={handleStartJourney} />

              {/* 📊 ETA & Distance */}
              {distance && eta && (
                <div
                  style={{
                    marginTop: "16px",
                    padding: "12px",
                    background: "#eef2ff",
                    borderRadius: "8px",
                  }}
                >
                  <p>
                    <b>Distance:</b> {distance.toFixed(2)} km
                  </p>
                  <p>
                    <b>ETA:</b> {eta.toFixed(1)} mins
                  </p>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* RIGHT PANEL */}
      <div style={{ flex: 1 }}>
        <MapView
          mode={mode}
          startPosition={startPosition}
          endPosition={endPosition}
          route={route}
        />
      </div>
    </div>
  );
}

export default App;
