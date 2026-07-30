"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { MapPin, Search, X } from "lucide-react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

interface LocationPickerProps {
  venue: string;
  googleMapsUrl: string;
  onVenueChange: (venue: string) => void;
  onGoogleMapsUrlChange: (url: string) => void;
}

export default function LocationPicker({
  venue,
  googleMapsUrl,
  onVenueChange,
  onGoogleMapsUrlChange,
}: LocationPickerProps) {
  const [showMap, setShowMap] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [searching, setSearching] = useState(false);
  const [marker, setMarker] = useState<{ lat: number; lng: number } | null>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);

  // Initialize map
  useEffect(() => {
    if (!showMap || !mapRef.current || mapInstanceRef.current) return;

    const map = L.map(mapRef.current, {
      center: [20.5937, 78.9629], // India center
      zoom: 5,
      zoomControl: false,
    });

    L.control.zoom({ position: "bottomright" }).addTo(map);

    // Dark CartoDB tiles
    L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; <a href="https://carto.com/">CARTO</a>',
      subdomains: "abcd",
      maxZoom: 19,
    }).addTo(map);

    // Custom marker icon
    const icon = L.divIcon({
      html: `<div style="width:24px;height:24px;background:#5ed29c;border-radius:50%;border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.5);"></div>`,
      className: "",
      iconSize: [24, 24],
      iconAnchor: [12, 12],
    });

    // Click to place marker
    map.on("click", async (e: L.LeafletMouseEvent) => {
      const { lat, lng } = e.latlng;
      placeMarker(map, icon, lat, lng);
      reverseGeocode(lat, lng);
    });

    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, [showMap]);

  const placeMarker = (map: L.Map, icon: L.DivIcon, lat: number, lng: number) => {
    if (markerRef.current) {
      markerRef.current.setLatLng([lat, lng]);
    } else {
      const m = L.marker([lat, lng], { icon }).addTo(map);
      markerRef.current = m;
    }
    setMarker({ lat, lng });
    onGoogleMapsUrlChange(`https://www.google.com/maps?q=${lat},${lng}`);
  };

  const reverseGeocode = async (lat: number, lng: number) => {
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`,
        { headers: { "Accept-Language": "en" } }
      );
      const data = await res.json();
      if (data.display_name) {
        // Get a short-ish name
        const parts = data.display_name.split(",").slice(0, 3).join(",").trim();
        onVenueChange(parts);
      }
    } catch {
      // silently fail
    }
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    setSearching(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&limit=5`,
        { headers: { "Accept-Language": "en" } }
      );
      const data = await res.json();
      setSearchResults(data);
    } catch {
      setSearchResults([]);
    } finally {
      setSearching(false);
    }
  };

  const selectResult = (result: any) => {
    const lat = parseFloat(result.lat);
    const lng = parseFloat(result.lon);
    const map = mapInstanceRef.current;
    if (!map) return;

    const icon = L.divIcon({
      html: `<div style="width:24px;height:24px;background:#5ed29c;border-radius:50%;border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.5);"></div>`,
      className: "",
      iconSize: [24, 24],
      iconAnchor: [12, 12],
    });

    map.setView([lat, lng], 16);
    placeMarker(map, icon, lat, lng);
    onVenueChange(result.display_name.split(",").slice(0, 3).join(",").trim());
    onGoogleMapsUrlChange(`https://www.google.com/maps?q=${lat},${lng}`);
    setSearchResults([]);
    setSearchQuery("");
  };

  return (
    <div className="space-y-3">
      {/* Venue input */}
      <div>
        <label className="block font-display text-[11px] uppercase tracking-[0.2em] opacity-50 mb-2">Venue</label>
        <div className="relative">
          <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" size={16} />
          <input
            type="text"
            value={venue}
            onChange={(e) => onVenueChange(e.target.value)}
            className="w-full pl-11 pr-4 py-3 rounded-[12.8px] bg-white/[0.04] border border-white/10 text-white focus:outline-none focus:border-[#5ed29c]/50 transition-colors"
            placeholder="Campus Hall A"
          />
        </div>
      </div>

      {/* Map toggle */}
      <button
        type="button"
        onClick={() => setShowMap(!showMap)}
        className="press flex items-center gap-2 text-[#5ed29c] text-sm font-medium hover:text-[#4fd6b0] transition-colors"
      >
        <MapPin size={14} />
        {showMap ? "Hide map" : "Pick from map"}
      </button>

      {showMap && (
        <div className="bg-[#0a0d0c]/80 border border-white/10 rounded-[16px] p-4 space-y-4 mt-2">
          {/* Search bar */}
          <div className="flex gap-2 relative z-10">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" size={14} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), handleSearch())}
                className="w-full pl-9 pr-4 py-2 rounded-[10px] bg-white/[0.06] border border-white/10 text-white text-sm focus:outline-none focus:border-[#5ed29c]/50 transition-colors"
                placeholder="Search a location..."
              />
            </div>
            <button
              type="button"
              onClick={handleSearch}
              disabled={searching}
              className="press px-4 py-2 rounded-[10px] bg-[#5ed29c] text-black text-sm font-semibold hover:bg-[#4fd6b0] transition-colors disabled:opacity-50"
            >
              {searching ? "..." : "Search"}
            </button>
          </div>

          {/* Search results */}
          {searchResults.length > 0 && (
            <div className="space-y-1 max-h-[160px] overflow-y-auto relative z-10">
              {searchResults.map((r, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => selectResult(r)}
                  className="press w-full text-left p-2.5 rounded-[8px] bg-white/[0.04] hover:bg-white/[0.08] text-white/70 text-sm transition-colors border border-white/5"
                >
                  <div className="line-clamp-1">{r.display_name}</div>
                </button>
              ))}
            </div>
          )}

          {/* Map container */}
          <div
            ref={mapRef}
            className="w-full h-[300px] rounded-[14px] overflow-hidden border border-white/10 relative z-10"
            style={{ isolation: "isolate" }}
          />

          {marker && (
            <p className="text-white/40 text-xs relative z-10">
              📍 {marker.lat.toFixed(5)}, {marker.lng.toFixed(5)}
            </p>
          )}
        </div>
      )}

      {/* Auto-filled Google Maps URL (hidden but functional) */}
      <input type="hidden" value={googleMapsUrl} readOnly />
    </div>
  );
}
