import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { money } from '../constants';

export default function GigMap({ gigs = [], selectedCity = 'Bangalore', onSelectGig }) {
  const mapRef = useRef(null);
  const leafletMap = useRef(null);
  const markersRef = useRef([]);

  const CITY_COORDS = {
    Bangalore: [12.9716, 77.5946],
    Mumbai: [19.076, 72.8777],
    Delhi: [28.6139, 77.209],
    Pune: [18.5204, 73.8567],
    Hyderabad: [17.385, 78.4867],
    Chennai: [13.0827, 80.2707],
    Jaipur: [26.9124, 75.7873],
    Kolkata: [22.5726, 88.3639],
  };

  useEffect(() => {
    if (!mapRef.current) return;

    if (!leafletMap.current) {
      const center = CITY_COORDS[selectedCity] || [12.9716, 77.5946];
      leafletMap.current = L.map(mapRef.current).setView(center, 12);

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 18,
      }).addTo(leafletMap.current);
    }

    return () => {
      if (leafletMap.current) {
        leafletMap.current.remove();
        leafletMap.current = null;
      }
    };
  }, []);

  // Update center when selected city changes
  useEffect(() => {
    if (leafletMap.current && selectedCity && CITY_COORDS[selectedCity]) {
      leafletMap.current.setView(CITY_COORDS[selectedCity], 12);
    }
  }, [selectedCity]);

  // Update markers
  useEffect(() => {
    if (!leafletMap.current) return;

    // Clear previous markers
    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    // Custom Gold / Forest HTML Marker
    const createCustomIcon = (budget) =>
      L.divIcon({
        className: 'custom-map-pin',
        html: `<div style="background-color:#193C32;color:#C98A29;font-weight:900;font-size:11px;padding:4px 8px;border-radius:20px;border:2px solid #C98A29;box-shadow:0 6px 16px rgba(0,0,0,0.2);display:inline-flex;align-items:center;gap:4px;white-space:nowrap;">
                 <span>📍</span><span>${money(budget)}</span>
               </div>`,
        iconSize: [60, 28],
        iconAnchor: [30, 14],
      });

    gigs.forEach((gig) => {
      let lat, lng;
      if (gig.location && gig.location.coordinates && gig.location.coordinates.length === 2) {
        lng = gig.location.coordinates[0];
        lat = gig.location.coordinates[1];
      } else if (CITY_COORDS[gig.city]) {
        // slight jitter for pins in same city
        lat = CITY_COORDS[gig.city][0] + (Math.random() - 0.5) * 0.04;
        lng = CITY_COORDS[gig.city][1] + (Math.random() - 0.5) * 0.04;
      }

      if (lat && lng) {
        const marker = L.marker([lat, lng], { icon: createCustomIcon(gig.budget) }).addTo(
          leafletMap.current
        );

        const popupContent = `
          <div style="font-family:'Plus Jakarta Sans',sans-serif;padding:6px;min-width:180px;">
            <p style="font-weight:900;font-size:13px;color:#193C32;margin:0 0 4px 0;">${gig.title}</p>
            <p style="font-size:11px;color:#74817B;margin:0 0 8px 0;">${gig.category} • ${gig.durationHours}h</p>
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <span style="font-weight:900;color:#C98A29;font-size:14px;">${money(gig.budget)}</span>
              <a href="/gigs/${gig._id}" style="background:#193C32;color:#FFF;padding:4px 10px;border-radius:8px;font-size:11px;font-weight:700;text-decoration:none;">View Gig</a>
            </div>
          </div>
        `;
        marker.bindPopup(popupContent);
        marker.on('click', () => {
          onSelectGig?.(gig._id);
        });
        markersRef.current.push(marker);
      }
    });
  }, [gigs, onSelectGig]);

  return (
    <div className="w-full h-[520px] rounded-[32px] overflow-hidden border border-forest/15 shadow-soft relative z-0">
      <div ref={mapRef} className="w-full h-full" />
    </div>
  );
}
