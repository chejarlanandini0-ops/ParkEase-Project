import React from 'react';
import { MapContainer, Marker, Popup, TileLayer } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const icon = L.divIcon({
  className: "parking-marker",
  html: "<span>P</span>",
  iconSize: [34, 34],
  iconAnchor: [17, 34]
});

export default function ParkingMap({ lots, onSelect }) {
  const mapped = lots.filter(lot => Number.isFinite(lot.latitude) && Number.isFinite(lot.longitude));
  const center = mapped.length ? [mapped[0].latitude, mapped[0].longitude] : [17.385, 78.4867];
  return (
    <div className="map-wrap">
      <MapContainer center={center} zoom={mapped.length ? 12 : 10} scrollWheelZoom>
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {mapped.map(lot => (
          <Marker key={lot._id} position={[lot.latitude, lot.longitude]} icon={icon}>
            <Popup>
              <strong>{lot.name}</strong><br />
              {lot.availableSlots} spaces available<br />
              <button className="map-link" onClick={() => onSelect(lot)}>View details</button>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
