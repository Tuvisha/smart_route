import { MapContainer, TileLayer, Marker, Polyline, Popup } from "react-leaflet";
import { useEffect, useState } from "react";
import L from "leaflet";

// 📍 Pin icon
const pinIcon = new L.Icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

// 🚚 Truck icon
const truckIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/1995/1995470.png",
  iconSize: [42, 42],
  iconAnchor: [21, 21],
});

// Dummy fleet vehicles
const dummyFleet = [
  { id: "d1", pos: [13.08, 80.27], name: "Fleet Truck A" },
  { id: "d2", pos: [12.97, 77.59], name: "Fleet Truck B" },
  { id: "d3", pos: [17.38, 78.48], name: "Fleet Truck C" },
];

function MapView({ mode, startPosition, endPosition, route }) {
  const [vehiclePos, setVehiclePos] = useState(null);
  const [fleetTrips, setFleetTrips] = useState([]);

  // 🚚 Animate driver vehicle
  useEffect(() => {
    if (mode !== "driver" || !route) return;

    let i = 0;
    setVehiclePos(route[0]);

    const interval = setInterval(() => {
      i++;
      if (i >= route.length) {
        clearInterval(interval);
        return;
      }
      setVehiclePos(route[i]);
    }, 400);

    return () => clearInterval(interval);
  }, [route, mode]);

  // 🚛 Fetch fleet trips
  useEffect(() => {
    if (mode !== "fleet") return;

    const fetchFleet = async () => {
      try {
        const res = await fetch("http://127.0.0.1:8000/fleet/active");
        const data = await res.json();
        setFleetTrips(data.active_trips || []);
      } catch (err) {
        console.error("Fleet fetch failed");
      }
    };

    fetchFleet();
    const interval = setInterval(fetchFleet, 3000);
    return () => clearInterval(interval);
  }, [mode]);

  return (
    <MapContainer
      center={[20.5937, 78.9629]}
      zoom={6}
      style={{ height: "100%", width: "100%" }}
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution="&copy; OpenStreetMap contributors"
      />

      {/* ================= FLEET VIEW ================= */}
      {mode === "fleet" && (
        <>
          {/* Dummy vehicles */}
          {dummyFleet.map((t) => (
            <Marker key={t.id} position={t.pos} icon={truckIcon}>
              <Popup>{t.name}</Popup>
            </Marker>
          ))}

          {/* Real driver trips */}
          {fleetTrips.map((trip) => (
            <div key={trip.trip_id}>
              <Polyline positions={trip.route} color="#2563eb" weight={4} />
              <Marker position={trip.route[0]} icon={truckIcon}>
                <Popup>
                  {trip.start.name} → {trip.end.name}
                </Popup>
              </Marker>
              <Marker
                position={[trip.end.lat, trip.end.lng]}
                icon={pinIcon}
              />
            </div>
          ))}
        </>
      )}

      {/* ================= DRIVER VIEW ================= */}
      {mode === "driver" && (
        <>
          {route && <Polyline positions={route} color="#2563eb" weight={5} />}

          {startPosition && (
            <Marker position={[startPosition.lat, startPosition.lng]} icon={pinIcon} />
          )}

          {endPosition && (
            <Marker position={[endPosition.lat, endPosition.lng]} icon={pinIcon} />
          )}

          {vehiclePos && (
            <Marker position={vehiclePos} icon={truckIcon} />
          )}
        </>
      )}
    </MapContainer>
  );
}

export default MapView;
