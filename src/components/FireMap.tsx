import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// 기본 마커 아이콘 경로 (번들러 환경 대응)
const defaultIcon = new L.Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const activeIcon = new L.DivIcon({
  className: 'fire-marker',
  html: `<span style="
    display: block;
    width: 24px;
    height: 24px;
    background: #ef4444;
    border: 2px solid white;
    border-radius: 50%;
    box-shadow: 0 2px 6px rgba(0,0,0,0.3);
  "></span>`,
  iconSize: [24, 24],
  iconAnchor: [12, 12],
});

export interface FireIncident {
  id: string;
  location: string;
  type: string;
  status: 'active' | 'recovering' | 'completed';
  timestamp: string;
  lat: number;
  lng: number;
}

interface FireMapProps {
  incidents: FireIncident[];
  selectedId?: string | null;
  onSelect?: (id: string) => void;
}

function FitBounds({ incidents }: { incidents: FireIncident[] }) {
  const map = useMap();
  useEffect(() => {
    if (incidents.length === 0) return;
    const bounds = L.latLngBounds(incidents.map((i) => [i.lat, i.lng] as [number, number]));
    map.fitBounds(bounds, { padding: [40, 40], maxZoom: 12 });
  }, [map, incidents]);
  return null;
}

function FlyToSelected({ incidents, selectedId }: { incidents: FireIncident[]; selectedId?: string | null }) {
  const map = useMap();
  useEffect(() => {
    if (!selectedId || incidents.length === 0) return;
    const incident = incidents.find((i) => i.id === selectedId);
    if (!incident) return;
    map.flyTo([incident.lat, incident.lng], 15, { duration: 0.8 });
  }, [map, incidents, selectedId]);
  return null;
}

export default function FireMap({ incidents, selectedId, onSelect }: FireMapProps) {
  const center: [number, number] = incidents.length
    ? [incidents[0].lat, incidents[0].lng]
    : [37.5665, 126.978]; // 서울 기본

  return (
    <div className="h-full w-full rounded-2xl overflow-hidden leaflet-container-custom">
      <MapContainer
        center={center}
        zoom={11}
        className="h-full w-full"
        scrollWheelZoom
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {incidents.length > 0 && <FitBounds incidents={incidents} />}
        {incidents.length > 0 && selectedId && <FlyToSelected incidents={incidents} selectedId={selectedId} />}
        {incidents.map((inc) => (
          <Marker
            key={inc.id}
            position={[inc.lat, inc.lng]}
            icon={inc.status === 'active' ? activeIcon : defaultIcon}
            eventHandlers={{
              click: () => onSelect?.(inc.id),
            }}
          >
            <Popup>
              <div className="text-left min-w-[160px]">
                <span
                  className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                    inc.status === 'active'
                      ? 'bg-red-500 text-white'
                      : inc.status === 'recovering'
                        ? 'bg-blue-500 text-white'
                        : 'bg-green-500 text-white'
                  }`}
                >
                  {inc.status === 'active' ? '화재 중' : inc.status === 'recovering' ? '복구 중' : '복구 완료'}
                </span>
                <p className="font-bold mt-1">{inc.type}</p>
                <p className="text-sm text-gray-600">{inc.location}</p>
                <p className="text-xs text-gray-400 mt-1">{inc.timestamp}</p>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
