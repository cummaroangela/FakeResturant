

import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from "react-leaflet";
import { useState, useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

// Reverse geocoding: da coordinate -> indirizzo (Nominatim, OpenStreetMap)
async function getAddress(lat, lng) {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`,
      { headers: { "Accept-Language": "it" } }
    );
    const data = await res.json();
    return data.display_name || `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
  } catch {
    return `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
  }
}

// Geocoding diretto: da indirizzo scritto -> coordinate (Nominatim, OpenStreetMap)
async function getCoordsFromAddress(query) {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=1`,
      { headers: { "Accept-Language": "it" } }
    );
    const data = await res.json();
    if (data && data.length > 0) {
      return {
        lat: parseFloat(data[0].lat),
        lng: parseFloat(data[0].lon),
        address: data[0].display_name,
      };
    }
    return null;
  } catch {
    return null;
  }
}

// Gestisce il click sulla mappa
function ClickHandler({ onSelect, onAddress }) {
  useMapEvents({
    async click(e) {
      const { lat, lng } = e.latlng;
      onSelect({ lat, lng });
      const addr = await getAddress(lat, lng);
      if (onAddress) onAddress(addr);
    },
  });
  return null;
}

// Sposta/centra la mappa programmaticamente quando cambia la posizione
function FlyToPosition({ position }) {
  const map = useMap();
  const lastPos = useRef(null);

  useEffect(() => {
    if (!position?.lat) return;

    const last = lastPos.current;
    if (last && last.lat === position.lat && last.lng === position.lng) return;

    lastPos.current = { lat: position.lat, lng: position.lng };
    map.flyTo([position.lat, position.lng], 16, { duration: 1 });
  }, [position?.lat, position?.lng, map]);

  return null;
}

export default function FakeMap({ position, onSelect, onAddress }) {
  const [searchText, setSearchText] = useState("");
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState("");

  const defaultCenter = [41.9028, 12.4964];
  const defaultZoom = 6;
  const markerPos = position?.lat ? [position.lat, position.lng] : null;

  // 🔎 Cerca l'indirizzo scritto e posiziona il marker
  const handleAddressSearch = async () => {
    if (!searchText.trim()) return;

    setSearching(true);
    setSearchError("");

    const result = await getCoordsFromAddress(searchText.trim());

    if (!result) {
      setSearchError("Indirizzo non trovato. Provare con un termine più specifico.");
      setSearching(false);
      return;
    }

    onSelect({ lat: result.lat, lng: result.lng });
    if (onAddress) onAddress(result.address);
    setSearching(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAddressSearch();
    }
  };

  return (
    <div>
      {/* 🔎 BARRA DI RICERCA INDIRIZZO */}
      <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
        <input
          type="text"
          placeholder="Scrivi un indirizzo (es: Via Roma 1, Napoli)..."
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          onKeyDown={handleKeyDown}
          style={{ flex: 1 }}
        />
        <button type="button" onClick={handleAddressSearch} className="btn secondary-btn" disabled={searching} style={{ whiteSpace: "nowrap" }}>
          {searching ? "Ricerca..." : "🔎 Cerca"}
        </button>
      </div>

      {searchError && (
        <p style={{ marginBottom: 8, fontSize: 13, color: "#c0392b" }}>
          ⚠️ {searchError}
        </p>
      )}

      {/* MAPPA */}
      <div style={{ borderRadius: 12, overflow: "hidden", border: "2px solid #c9a984" }}>
        <MapContainer
          center={defaultCenter}
          zoom={defaultZoom}
          style={{ height: "380px", width: "100%" }}
          scrollWheelZoom={true}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <ClickHandler onSelect={onSelect} onAddress={onAddress} />
          <FlyToPosition position={position} />
          {markerPos && <Marker position={markerPos} />}
        </MapContainer>
      </div>
    </div>
  );
}