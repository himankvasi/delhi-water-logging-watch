import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, GeoJSON } from 'react-leaflet';
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Droplets, Navigation } from "lucide-react";
import 'leaflet/dist/leaflet.css';

const DELHI_CENTER = [28.6139, 77.2090];
const DELHI_BOUNDS = [[28.40, 76.84], [28.88, 77.35]];

const severityColors = {
  'Low': '#10B981',
  'Moderate': '#F59E0B',
  'High': '#EF4444',
  'Critical': '#7C2D12'
};

const severityRadius = {
  'Low': 8,
  'Moderate': 12,
  'High': 16,
  'Critical': 20
};

export default function DelhiMap({ hotspots, onHotspotClick, selectedZone }) {
  const [map, setMap] = useState(null);

  const filteredHotspots = (selectedZone === 'All' 
    ? hotspots 
    : hotspots.filter(h => h.zone === selectedZone))
    .filter(h => {
      const lat = Number(h.latitude);
      const lng = Number(h.longitude);
      return h.latitude != null && h.longitude != null && 
             !isNaN(lat) && !isNaN(lng) && 
             isFinite(lat) && isFinite(lng) &&
             lat >= 28.40 && lat <= 28.88 && 
             lng >= 76.84 && lng <= 77.35;
    });

  useEffect(() => {
    if (map && selectedZone !== 'All') {
      const zoneHotspots = hotspots.filter(h => {
        const lat = Number(h.latitude);
        const lng = Number(h.longitude);
        return h.zone === selectedZone && 
               h.latitude != null && h.longitude != null && 
               !isNaN(lat) && !isNaN(lng) && 
               isFinite(lat) && isFinite(lng);
      });
      if (zoneHotspots.length > 0) {
        const avgLat = zoneHotspots.reduce((sum, h) => sum + Number(h.latitude), 0) / zoneHotspots.length;
        const avgLng = zoneHotspots.reduce((sum, h) => sum + Number(h.longitude), 0) / zoneHotspots.length;
        if (!isNaN(avgLat) && !isNaN(avgLng) && isFinite(avgLat) && isFinite(avgLng)) {
          map.flyTo([avgLat, avgLng], 12, { duration: 1 });
        }
      }
    } else if (map && selectedZone === 'All') {
      map.flyTo(DELHI_CENTER, 11, { duration: 1 });
    }
  }, [selectedZone, map, hotspots]);

  return (
    <div className="relative w-full h-full overflow-hidden">
      <MapContainer
        center={DELHI_CENTER}
        zoom={11}
        className="w-full h-full z-0"
        maxBounds={DELHI_BOUNDS}
        minZoom={10}
        maxZoom={13}
        ref={setMap}
        zoomControl={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          opacity={0.7}
        />
        
        {filteredHotspots.map((hotspot) => (
          <CircleMarker
            key={hotspot.id}
            center={[Number(hotspot.latitude), Number(hotspot.longitude)]}
            radius={severityRadius[hotspot.severity]}
            pathOptions={{
              fillColor: severityColors[hotspot.severity],
              fillOpacity: 0.7,
              color: severityColors[hotspot.severity],
              weight: 2
            }}
            eventHandlers={{
              click: () => onHotspotClick(hotspot)
            }}
          >
            <Popup className="custom-popup">
              <div className="p-2 min-w-[200px]">
                <h3 className="font-bold text-slate-800 text-lg mb-2">{hotspot.location_name}</h3>
                <div className="space-y-1.5 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Zone:</span>
                    <span className="font-medium">{hotspot.zone}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Ward:</span>
                    <span className="font-medium">{hotspot.ward}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Severity:</span>
                    <Badge 
                      className="text-white"
                      style={{ backgroundColor: severityColors[hotspot.severity] }}
                    >
                      {hotspot.severity}
                    </Badge>
                  </div>
                  {hotspot.avg_water_depth_cm && (
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Avg Depth:</span>
                      <span className="font-medium">{hotspot.avg_water_depth_cm} cm</span>
                    </div>
                  )}
                </div>
                <Button 
                  size="sm" 
                  className="w-full mt-3 bg-slate-800 hover:bg-slate-700"
                  onClick={() => onHotspotClick(hotspot)}
                >
                  View Details
                </Button>
              </div>
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>

      {/* Map Legend - Bottom Right */}
      <div className="absolute bottom-4 right-4 bg-white/80 backdrop-blur-md rounded-xl p-3 shadow-lg z-[1000] border border-white/50">
        <h4 className="font-semibold text-slate-800 mb-2 text-xs">Severity</h4>
        <div className="space-y-1.5">
          {Object.entries(severityColors).map(([severity, color]) => (
            <div key={severity} className="flex items-center gap-2">
              <div 
                className="w-3 h-3 rounded-full shadow-sm" 
                style={{ backgroundColor: color }}
              />
              <span className="text-xs text-slate-700 font-medium">{severity}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Delhi Boundary Watermark */}
      <div className="absolute inset-0 pointer-events-none z-[999]">
        <div className="w-full h-full flex items-center justify-center">
          <div className="text-blue-900/5 font-bold text-[180px] select-none transform -rotate-12">
            DELHI
          </div>
        </div>
      </div>
    </div>
  );
}