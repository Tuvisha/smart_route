import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Polyline, Popup } from "react-leaflet";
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

function FleetView() {
  const [realTrips, setRealTrips] = useState([]);

  useEffect(() => {
    const fetchTrips = async () => {
      try {
        const res = await fetch("http://127.0.0.1:8000/fleet/active");
        const data = await res.json();
        setRealTrips(data.active_trips || []);
      } catch (err) {
        console.error("Fleet fetch failed", err);
      }
    };

    fetchTrips();
    const interval = setInterval(fetchTrips, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <MapContainer
      center={[20.5937, 78.9629]}
      zoom={5}
      style={{ height: "100%", width: "100%" }}
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution="&copy; OpenStreetMap contributors"
      />

      {/* Dummy Vehicles */}
      {dummyFleet.map((t) => (
        <Marker key={t.id} position={t.pos} icon={truckIcon}>
          <Popup>{t.name}</Popup>
        </Marker>
      ))}

      {/* Real Driver Trips */}
      {realTrips.map((trip) => (
        <div key={trip.trip_id}>
          <Polyline
            positions={trip.route}
            color="#2563eb"
            weight={4}
          />
          <Marker
            position={trip.route[0]}
            icon={truckIcon}
            zIndexOffset={1000}
          >
            <Popup>
              <b>Active Trip</b>
              <br />
              {trip.start.name} → {trip.end.name}
            </Popup>
          </Marker>
          <Marker
            position={[trip.end.lat, trip.end.lng]}
            icon={pinIcon}
          />
        </div>
      ))}
    </MapContainer>
  );
}

export default FleetView;
