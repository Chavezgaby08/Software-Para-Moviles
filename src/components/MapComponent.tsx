import React, { useEffect } from "react";
import { MapContainer, Marker, Polyline, Popup, TileLayer, useMap } from "react-leaflet";
import { NearbyPlace } from "../services/opencagedata";
import { TrackPoint } from "../services/trackingStorage";
import "./MapComponent.css";

interface MapComponentProps {
  lat: number;
  lng: number;
  path: TrackPoint[];
  nearbyPlaces: NearbyPlace[];
}

const RecenterMap: React.FC<{ lat: number; lng: number }> = ({ lat, lng }) => {
  const map = useMap();
  useEffect(() => {
    map.setView([lat, lng]);
  }, [lat, lng, map]);
  return null;
};

export const MapComponent: React.FC<MapComponentProps> = ({
  lat,
  lng,
  path,
  nearbyPlaces,
}) => {
  const polylinePositions: [number, number][] = path.map((p) => [p.lat, p.lng]);

  return (
    <MapContainer center={[lat, lng]} zoom={17} className="map-container">
      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      <RecenterMap lat={lat} lng={lng} />
      <Marker position={[lat, lng]}>
        <Popup>Tu ubicación actual</Popup>
      </Marker>
      {polylinePositions.length > 1 && (
        <Polyline positions={polylinePositions} color="#3880ff" weight={5} />
      )}
      {nearbyPlaces.map((place) => (
        <Marker
          key={`${place.lat}-${place.lng}-${place.formatted}`}
          position={[place.lat, place.lng]}
        >
          <Popup>
            <strong>{place.category}</strong>
            <br />
            {place.formatted}
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
};
