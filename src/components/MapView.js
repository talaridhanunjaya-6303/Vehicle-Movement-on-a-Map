import React, { useEffect, useState} from "react";
import { MapContainer, TileLayer, Polyline, Marker, Popup } from "react-leaflet";
import L from "leaflet";

const vehicleIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/684/684908.png", // Use a simple vehicle icon
  iconSize: [32, 32]
});

function MapView() {
  const [route, setRoute] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  // Fetch route data at load
  useEffect(() => {
    fetch("/dummy-route.json")
      .then(res => res.json())
      .then(data => setRoute(data));
  }, []);

  // Animation logic
  useEffect(() => {
    if (!isPlaying || currentIdx >= route.length - 1) return;
    const interval = setInterval(() => {
      setCurrentIdx(idx => Math.min(idx + 1, route.length - 1));
    }, 1500); // Every 1.5s
    return () => clearInterval(interval);
  }, [isPlaying, route, currentIdx]);

  if (route.length === 0) return <div>Loading...</div>;

  const position = [route[currentIdx].latitude, route[currentIdx].longitude];
  const polylinePositions = route.slice(0, currentIdx + 1)
    .map(point => [point.latitude, point.longitude]);

  // Optionally calculate speed (m/s)
  let speed = "N/A";
  if (currentIdx > 0) {
    const prev = route[currentIdx - 1];
    const curr = route[currentIdx];
    const dt = (new Date(curr.timestamp) - new Date(prev.timestamp)) / 1000; // seconds
    const dx = L.latLng(prev.latitude, prev.longitude)
                    .distanceTo(L.latLng(curr.latitude, curr.longitude)); // meters
    speed = dt ? (dx / dt).toFixed(2) + " m/s" : "N/A";
  }

  return (
    <div>
      <MapContainer center={position} zoom={15} style={{ height: "400px", width: "100%" }}>
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Polyline positions={polylinePositions} color="red" />
        <Marker position={position} icon={vehicleIcon}>
          <Popup>
            Vehicle<br />Lat: {position[0]}<br />Lng: {position[1]}
          </Popup>
        </Marker>
      </MapContainer>
      <br />
      {/* Controls and metadata */}
      <button onClick={() => setIsPlaying(!isPlaying)}>
        {isPlaying ? "Pause" : "Play"}
      </button>
      Current Coordinate: {position[0]}, {position[1]}<br />
      Timestamp: {route[currentIdx].timestamp}<br />
      Speed: {speed}<br />
      Step: {currentIdx + 1} / {route.length}
    </div>
  );
}

export default MapView;