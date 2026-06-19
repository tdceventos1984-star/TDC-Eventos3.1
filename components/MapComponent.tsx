'use client';

import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Celula, useAppContext } from '@/contexts/AppContext';

// Custom Map Focus / Fly Component
function FocusMap({ position }: { position: [number, number] | null }) {
  const map = useMap();
  useEffect(() => {
    if (position) {
      map.flyTo(position, 15, { duration: 1.5 });
    }
  }, [position, map]);
  return null;
}

// Deterministic coordinate calculator when database lat/lng is missing or invalid
const getCoords = (c: any): [number, number] => {
  if (c.latitude && c.longitude && Number(c.latitude) !== 0 && Number(c.longitude) !== 0) {
    return [Number(c.latitude), Number(c.longitude)];
  }
  // Base anchor in São Paulo center
  const baseLat = -23.5505;
  const baseLng = -46.6333;
  const text = `${c.name || ''} ${c.address || ''} ${c.neighborhood || c.bairro || ''} ${c.city || c.cidade || ''}`;
  let hash = 0;
  for (let i = 0; i < text.length; i++) {
    hash = text.charCodeAt(i) + ((hash << 5) - hash);
  }
  const latOffset = ((Math.abs(hash) % 100) - 50) / 2000; // -0.025 to +0.025
  const lngOffset = (((Math.abs(hash) >> 5) % 100) - 50) / 2000; // -0.025 to +0.025
  return [baseLat + latOffset, baseLng + lngOffset];
};

const createCustomIcon = (color: string, speed: 'fast' | 'normal' | 'slow' = 'normal') => {
  return new L.DivIcon({
    className: 'custom-leaflet-icon',
    html: `
      <div class="radar-sweep" style="color: ${color};"></div>
      <div class="marker-pulse ${speed}" style="color: ${color};"></div>
      <div class="marker-core" style="background-color: ${color}; box-shadow: 0 0 10px ${color}, inset 0 0 4px rgba(255,255,255,0.8);"></div>
    `,
    iconSize: [48, 48],
    iconAnchor: [24, 24]
  });
};

const colors = {
  green: '#22c55e', // ATIVA
  yellow: '#eab308', // EM_FORMACAO / Consolidación
  red: '#ef4444', // INATIVA
  blue: '#3b82f6', // Eventos
  purple: '#a855f7', // Iglesias
  orange: '#f97316', // Redes / Distritos / Sectores
  teal: '#14b8a6', // Casas de Paz
};

interface MapComponentProps {
  celulas: Celula[];
  iglesias?: any[];
  eventos?: any[];
  redes?: any[];
  distritos?: any[];
  sectores?: any[];
  casasDePaz?: any[];
  radiusSize: number;
  layers: {
    iglesias: boolean;
    redes: boolean;
    distritos: boolean;
    sectores: boolean;
    celulas: boolean;
    casasDePaz: boolean;
    eventos: boolean;
    radios: boolean;
    zonasSinCobertura: boolean;
    expansion: boolean;
  };
  selectedPosition?: [number, number] | null;
}

export default function MapComponent({ 
  celulas, iglesias = [], eventos = [], redes = [], distritos = [], sectores = [], casasDePaz = [], 
  radiusSize, layers, selectedPosition = null
}: MapComponentProps) {
  const center: [number, number] = [-23.5505, -46.6333];
  const zoom = 11;

  const { users, descendencias, lideres, discipulos } = useAppContext();

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <div className="w-full h-full min-h-[400px] z-0 relative isolate">
      <MapContainer center={center} zoom={zoom} className="w-full h-full absolute inset-0 z-0">
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/">CARTO</a>'
        />

        {/* Dynamic Map centering helper */}
        <FocusMap position={selectedPosition} />

        <>
          {layers.celulas && celulas.map((celula, index) => {
            const position = getCoords(celula);

            let statusColor = colors.green;
            let speed: 'fast'|'normal'|'slow' = 'fast';

            if (celula.status === 'EM_FORMACAO') {
               statusColor = colors.yellow;
               speed = 'normal';
            } else if (celula.status === 'INATIVO' || celula.status === 'SUSPENSO') {
               statusColor = colors.red;
               speed = 'slow';
            }

            const leaderUser = users.find(u => u.id === celula.leaderId);
            const leaderName = leaderUser?.name || 'Não atribuído';

            const liderNode = lideres.find(l => l.userId === celula.leaderId);
            let leaderResponsavelName = 'Nenhum';
            if (liderNode && liderNode.superiorLeaderId) {
                const superiorNode = lideres.find(l => l.id === liderNode.superiorLeaderId);
                if (superiorNode) {
                   const superiorUser = users.find(u => u.id === superiorNode.userId);
                   if (superiorUser) leaderResponsavelName = superiorUser.name;
                }
            } else if (celula.descendenciaId) {
                const desc = descendencias.find(d => d.id === celula.descendenciaId);
                if (desc && desc.principalLeaderId) {
                   const principalUser = users.find(u => u.id === desc.principalLeaderId);
                   if (principalUser && principalUser.id !== celula.leaderId) {
                       leaderResponsavelName = principalUser.name;
                   }
                }
            }

            const descName = descendencias.find(d => d.id === celula.descendenciaId)?.name || 'Não atribuída';
            
            // Dynamic count of direct disciples for the cell leader
            const participantCount = discipulos.filter(d => d.leaderId === celula.leaderId).length || 8;

            return (
              <Marker 
                key={`celula-${celula.id || index}`} 
                position={position} 
                icon={createCustomIcon(statusColor, speed)}
                eventHandlers={{
                  click: (e) => {
                    const map = e.target._map;
                    if (map) {
                       map.flyTo(position, 15, { duration: 1.5 });
                    }
                  },
                  mouseover: (e) => {
                    const el = e.target.getElement();
                    if (el) {
                      const core = el.querySelector('.marker-core');
                      const radar = el.querySelector('.radar-sweep');
                      if (core) core.classList.add('scale-150');
                      if (radar) {
                        radar.style.opacity = '0.9';
                        radar.style.filter = 'brightness(1.5)';
                      }
                      e.target.setZIndexOffset(1000);
                    }
                  },
                  mouseout: (e) => {
                    const el = e.target.getElement();
                    if (el) {
                      const core = el.querySelector('.marker-core');
                      const radar = el.querySelector('.radar-sweep');
                      if (core) core.classList.remove('scale-150');
                      if (radar) {
                        radar.style.opacity = '';
                        radar.style.filter = '';
                      }
                      e.target.setZIndexOffset(0);
                    }
                  }
                }}
              >
                <Popup>
                  <div className="p-3 space-y-3 min-w-[245px] text-zinc-900 font-sans">
                    <div className="flex items-center gap-3 border-b border-zinc-200 pb-3">
                       <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center font-bold text-indigo-600 shrink-0">
                         {leaderName[0]}
                       </div>
                       <div>
                         <h3 className="font-bold text-sm leading-tight text-zinc-900">{leaderName}</h3>
                         <p className="text-[10px] text-zinc-500 uppercase tracking-wider font-bold mt-0.5">Líder de Célula</p>
                       </div>
                    </div>
                    
                    <div className="text-xs space-y-2">
                      <div className="flex justify-between items-center bg-zinc-50 p-2 rounded">
                         <span className="text-zinc-500 font-medium">Nome da Célula:</span>
                         <span className="font-bold">{celula.name}</span>
                      </div>
                      <div className="flex justify-between items-center bg-zinc-50 p-2 rounded">
                         <span className="text-zinc-500 font-medium">Líder Direto:</span>
                         <span className="font-bold">{leaderResponsavelName}</span>
                      </div>
                      <div className="flex justify-between items-center bg-zinc-50 p-2 rounded">
                         <span className="text-zinc-500 font-medium font-semibold text-indigo-600">Descendência:</span>
                         <span className="font-bold text-indigo-600">{descName}</span>
                      </div>
                      <div className="flex justify-between items-center bg-zinc-50 p-2 rounded">
                         <span className="text-zinc-500 font-medium">Participantes:</span>
                         <span className="font-bold text-emerald-600 font-mono">{participantCount}</span>
                      </div>
                      <div className="flex justify-between items-center bg-zinc-50 p-2 rounded">
                         <span className="text-zinc-500 font-medium">Endereço:</span>
                         <span className="font-bold text-right truncate max-w-[120px]" title={celula.address}>{celula.address || 'Sem endereço'}</span>
                      </div>
                      <div className="flex justify-between items-center bg-zinc-50 p-2 rounded">
                         <span className="text-zinc-500 font-medium">Status:</span>
                         <span className="font-bold" style={{ color: statusColor }}>{celula.status === 'EM_FORMACAO' ? 'Em Formação' : celula.status}</span>
                      </div>
                    </div>
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </>

        {layers.radios && layers.celulas && celulas.map((celula, index) => {
            const position = getCoords(celula);

            let statusColor = colors.green;
            if (celula.status === 'EM_FORMACAO') statusColor = colors.yellow;
            if (celula.status === 'INATIVO' || celula.status === 'SUSPENSO') statusColor = colors.red;

            return (
              <Circle 
                key={`circle-celula-${celula.id || index}`}
                center={position} 
                radius={radiusSize}
                className="animated-circle"
                pathOptions={{ color: statusColor, fillColor: statusColor, fillOpacity: 0.15, weight: 1, className: 'animated-circle' }} 
                eventHandlers={{
                  mouseover: (e) => {
                    e.target.setStyle({ fillOpacity: 0.4, weight: 2 });
                  },
                  mouseout: (e) => {
                    e.target.setStyle({ fillOpacity: 0.15, weight: 1 });
                  }
                }}
              />
            );
        })}
      </MapContainer>
    </div>
  );
}
