import { useState } from "react";

function LocationForm({ onStart }) {
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!start || !end) {
      alert("Please enter both locations");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch(
        `http://127.0.0.1:8000/route?start=${start}&end=${end}`
      );

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.detail || "Route failed");
      }

      const data = await res.json();

      onStart({
        start: data.start,
        end: data.end,
        route: data.route,
        distance: data.distance_km,
        eta: data.eta_min,
      });
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
      <h3>Start Journey</h3>

      <input
        value={start}
        onChange={(e) => setStart(e.target.value)}
        placeholder="Start location (e.g. Madurai)"
      />

      <input
        value={end}
        onChange={(e) => setEnd(e.target.value)}
        placeholder="Destination (e.g. Kochi)"
      />

      <button
        onClick={handleSubmit}
        disabled={loading}
        style={{
          padding: "10px",
          background: "#2563eb",
          color: "white",
          border: "none",
          borderRadius: "6px",
        }}
      >
        {loading ? "Calculating..." : "Start Journey"}
      </button>
    </div>
  );
}

export default LocationForm;
