// src/components/Map.jsx
import { useEffect, useRef, useState, forwardRef, useImperativeHandle } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet-routing-machine';

const Map = forwardRef(({ onRoadClick }, ref) => {
  const mapRef = useRef(null);
  const routingControlRef = useRef(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [heading, setHeading] = useState(0);
  const [compassSupported, setCompassSupported] = useState(true);

  // Live clock
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Compass
  useEffect(() => {
    if (!window.DeviceOrientationEvent) {
      setCompassSupported(false);
      return;
    }
    const handleOrientation = (e) => {
      if (e.alpha !== null) setHeading(e.alpha);
    };
    window.addEventListener('deviceorientation', handleOrientation);
    return () => window.removeEventListener('deviceorientation', handleOrientation);
  }, []);

  // Initialize map
  useEffect(() => {
    if (!mapRef.current) {
      mapRef.current = L.map('map').setView([28.6139, 77.2090], 12);
      L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
      }).addTo(mapRef.current);

      mapRef.current.on('click', (e) => {
        if (onRoadClick) onRoadClick(`Point at ${e.latlng.lat.toFixed(2)}, ${e.latlng.lng.toFixed(2)}`);
      });

      // Traffic legend
      const LegendControl = L.Control.extend({
        onAdd: function() {
          const div = L.DomUtil.create('div', 'info legend');
          div.style.backgroundColor = 'white';
          div.style.padding = '8px 12px';
          div.style.borderRadius = '8px';
          div.style.boxShadow = '0 2px 8px rgba(0,0,0,0.2)';
          div.innerHTML = `
            <div><span style="background:red; display:inline-block; width:12px; height:12px; border-radius:50%; margin-right:6px;"></span> Heavy</div>
            <div><span style="background:orange; display:inline-block; width:12px; height:12px; border-radius:50%; margin-right:6px;"></span> Medium</div>
            <div><span style="background:yellow; display:inline-block; width:12px; height:12px; border-radius:50%; margin-right:6px;"></span> Light</div>
          `;
          return div;
        }
      });
      mapRef.current.addControl(new LegendControl({ position: 'bottomright' }));
    }
    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [onRoadClick]);

  // Expose drawRoute function to parent (App)
  useImperativeHandle(ref, () => ({
    drawRoute: (startLatLng, endLatLng) => {
      if (!mapRef.current) return;
      // Remove previous route if exists
      if (routingControlRef.current) {
        mapRef.current.removeControl(routingControlRef.current);
      }
      // Create new routing control
      routingControlRef.current = L.Routing.control({
        waypoints: [
          L.latLng(startLatLng.lat, startLatLng.lng),
          L.latLng(endLatLng.lat, endLatLng.lng)
        ],
        routeWhileDragging: true,
        showAlternatives: true,
        lineOptions: { styles: [{ color: '#0066ff', weight: 5, opacity: 0.8 }] }
      }).addTo(mapRef.current);
      // Zoom to fit the route
      const bounds = L.latLngBounds([startLatLng, endLatLng]);
      mapRef.current.fitBounds(bounds, { padding: [50, 50] });
    },
    clearRoute: () => {
      if (routingControlRef.current && mapRef.current) {
        mapRef.current.removeControl(routingControlRef.current);
        routingControlRef.current = null;
      }
    }
  }));

  return (
    <div style={{ position: 'relative', height: '100%', width: '100%' }}>
      <div id="map" style={{ height: '100%', width: '100%' }} />
      {/* Live clock */}
      <div style={{
        position: 'absolute', top: '20px', right: '20px',
        background: 'rgba(0,0,0,0.7)', color: 'white', padding: '8px 16px',
        borderRadius: '40px', fontSize: '16px', fontWeight: 'bold',
        fontFamily: 'monospace', zIndex: 1000
      }}>
        🕒 {currentTime.toLocaleTimeString()}
      </div>
      {/* Compass */}
      <div style={{
        position: 'absolute', bottom: '20px', left: '20px',
        background: 'rgba(0,0,0,0.7)', color: 'white', padding: '10px 14px',
        borderRadius: '50%', fontSize: '24px', width: '60px', height: '60px',
        display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
      }}>
        {compassSupported ? (
          <div style={{ transform: `rotate(${heading}deg)` }}>🧭</div>
        ) : (
          <span>🧭</span>
        )}
      </div>
      {compassSupported && (
        <div style={{
          position: 'absolute', bottom: '90px', left: '20px',
          background: 'rgba(0,0,0,0.6)', color: 'white', padding: '4px 8px',
          borderRadius: '12px', fontSize: '12px', zIndex: 1000
        }}>
          {Math.round(heading)}° N
        </div>
      )}
    </div>
  );
});

export default Map;