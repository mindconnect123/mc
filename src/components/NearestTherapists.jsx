import React, { useState, useEffect } from "react";
import "./nt.css";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMapEvents,
} from "react-leaflet";

function LocationMarker({ setUserLocation }) {
  useMapEvents({
    click(e) {
      setUserLocation(e.latlng);
    },
  });
  return null;
}

function NearestTherapists() {
  const [addressInput, setAddressInput] = useState("");
  const [userLocation, setUserLocation] = useState(null);

  useEffect(() => {
    const saved = localStorage.getItem("userLocation");
    if (saved) {
      setUserLocation(JSON.parse(saved));
    }
  }, []);

  useEffect(() => {
    if (userLocation) {
      localStorage.setItem("userLocation", JSON.stringify(userLocation));
    }
  }, [userLocation]);

  const getCurrentLocation = () => {
    if (!navigator.geolocation)
      return alert("Geolocation is not supported by your browser");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        setAddressInput("");
      },
      () => {
        alert("Unable to retrieve your location");
      }
    );
  };

  const therapists = userLocation
    ? [
        {
          id: 1,
          name: "Therapist A",
          position: { lat: userLocation.lat + 0.003, lng: userLocation.lng + 0.002 },
        },
        {
          id: 2,
          name: "Therapist B",
          position: { lat: userLocation.lat - 0.002, lng: userLocation.lng - 0.0015 },
        },
        {
          id: 3,
          name: "Therapist C",
          position: { lat: userLocation.lat + 0.001, lng: userLocation.lng - 0.004 },
        },
      ]
    : [];

  return (
    <div className="nearest-therapists-container">
      <h2>Nearest Therapists</h2>
      <div className="location-controls">
        <input
          type="text"
          placeholder="Enter your location (not live geocoding)"
          value={addressInput}
          onChange={(e) => setAddressInput(e.target.value)}
          disabled
        />
        <button disabled>Search (TBD)</button>
        <button onClick={getCurrentLocation}>Use Current Location</button>
      </div>

      <MapContainer
        center={userLocation || { lat: 19.076, lng: 72.8777 }}
        zoom={15}
        className="leaflet-container"
        style={{ margin: "0 auto" }}
      >
        <TileLayer
          attribution='&copy; <a href="https://openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <LocationMarker setUserLocation={setUserLocation} />

        {userLocation && (
          <Marker position={userLocation}>
            <Popup>Your selected location</Popup>
          </Marker>
        )}

        {therapists.map(({ id, name, position }) => (
          <Marker key={id} position={position}>
            <Popup>{name}</Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}

export default NearestTherapists;
