'use client';

import { Layers, ChevronRight, Activity, MapPin, Users, Crosshair, Search } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useAppContext } from '@/contexts/AppContext';
import { useState } from 'react';

const MapComponent = dynamic(() => import('@/components/MapComponent'), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center bg-surface-container">
      <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin"></div>
    </div>
  ),
});

const mockIglesias = [
  { id: 'ig-1', name: 'Aliança G12', address: 'Rua Principal, 100', latitude: -23.5500, longitude: -46.6330 },
];

const mockEventos = [
  { id: 'ev-1', name: 'Congresso Anual G12', address: 'Av. Centro de Convenções, 200', latitude: -23.5450, longitude: -46.6400, date: '2026-10-15' }
];

export default function MapaEstrategicoPage() {
  const { celulas, descendencias, lideres, users } = useAppContext();

  const [filterDescendencia, setFilterDescendencia] = useState('');
  const [filterLider, setFilterLider] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterBairro, setFilterBairro] = useState('');
  const [filterCidade, setFilterCidade] = useState('');
  const [filterDia, setFilterDia] = useState('');
  const [filterHora, setFilterHora] = useState('');
  
  const [radiusSize, setRadiusSize] = useState(1000); // 1km default
  
  const [layers, setLayers] = useState({
    iglesias: true,
    redes: true,
    distritos: true,
    sectores: true,
    celulas: true,
    casasDePaz: true,
    eventos: true,
    radios: true,
    zonasSinCobertura: false,
    expansion: false,
  });

  const toggleLayer = (layer: keyof typeof layers) => {
    setLayers(prev => ({...prev, [layer]: !prev[layer]}));
  };

  const filteredCelulas = celulas.filter(c => {
    if (filterDescendencia && c.descendenciaId !== filterDescendencia) return false;
    if (filterLider && c.leaderId !== filterLider) return false;
    if (filterStatus && c.status !== filterStatus) return false;
    if (filterBairro && c.neighborhood !== filterBairro) return false;
    if (filterCidade && c.city !== filterCidade) return false;
    if (filterDia && c.meetingDay.toLowerCase() !== filterDia.toLowerCase()) return false;
    if (filterHora && c.meetingTime !== filterHora) return false;
    return true;
  });

  const celulasAtivas = celulas.filter(c => c.status === 'ATIVO').length;

  return (
    <div className="flex h-[calc(100vh-60px)] md:h-screen w-full bg-background overflow-hidden relative text-sm">
      {/* Sidebar Panel */}
      <div className="w-80 h-full bg-surface border-r border-white/10 flex flex-col flex-shrink-0 z-10 overflow-y-auto hide-scrollbar">
        <div className="p-4 border-b border-white/10 sticky top-0 bg-surface z-20">
          <h1 className="font-headline text-xl font-bold text-on-surface flex items-center gap-2">
            <Layers className="w-5 h-5 text-primary" />
            TerriTorial GIS
          </h1>
          <p className="text-xs text-on-surface-variant mt-1">Análise Ministerial Estratégica</p>
        </div>

        {/* Dashboard Geográfico */}
        <div className="p-4 border-b border-white/10 grid grid-cols-2 gap-2">
          <div className="p-3 bg-surface-container rounded-lg border border-white/5">
            <div className="text-xs text-on-surface-variant font-mono uppercase">Células</div>
            <div className="text-xl font-bold font-headline">{celulas.length}</div>
          </div>
          <div className="p-3 bg-surface-container rounded-lg border border-white/5">
            <div className="text-xs text-on-surface-variant font-mono uppercase">Ativas</div>
            <div className="text-xl font-bold font-headline text-primary">{celulasAtivas}</div>
          </div>
          <div className="p-3 bg-surface-container rounded-lg border border-white/5">
            <div className="text-xs text-on-surface-variant font-mono uppercase">Igrejas</div>
            <div className="text-xl font-bold font-headline">1</div>
          </div>
          <div className="p-3 bg-surface-container rounded-lg border border-white/5">
            <div className="text-xs text-on-surface-variant font-mono uppercase">Redes</div>
            <div className="text-xl font-bold font-headline">{descendencias.length}</div>
          </div>
        </div>

        {/* Filtros */}
        <div className="p-4 border-b border-white/10 space-y-4">
          <h3 className="font-bold text-xs uppercase tracking-widest text-on-surface-variant flex items-center gap-2 mb-2">
            <Search className="w-3 h-3" /> Filtros
          </h3>
          
          <div className="space-y-3">
            <div>
              <label className="block text-[10px] uppercase font-bold text-on-surface-variant mb-1">Rede (Descendência)</label>
              <select value={filterDescendencia} onChange={e => setFilterDescendencia(e.target.value)} className="w-full bg-surface-container border border-white/10 rounded-md px-2 py-1.5 text-xs outline-none focus:border-primary">
                <option value="">Todas as Redes</option>
                {descendencias.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[10px] uppercase font-bold text-on-surface-variant mb-1">Líder</label>
              <select value={filterLider} onChange={e => setFilterLider(e.target.value)} className="w-full bg-surface-container border border-white/10 rounded-md px-2 py-1.5 text-xs outline-none focus:border-primary">
                <option value="">Todos os Líderes</option>
                {lideres.map(l => {
                  const user = users.find(u => u.id === l.userId);
                  return user ? <option key={l.id} value={l.id}>{user.name}</option> : null;
                })}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] uppercase font-bold text-on-surface-variant mb-1">Cidade</label>
                <select value={filterCidade} onChange={e => setFilterCidade(e.target.value)} className="w-full bg-surface-container border border-white/10 rounded-md px-2 py-1.5 text-xs outline-none focus:border-primary">
                  <option value="">Todas</option>
                  {Array.from(new Set(celulas.map(c => c.city).filter(Boolean))).map(cidade => <option key={cidade} value={cidade}>{cidade}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-[10px] uppercase font-bold text-on-surface-variant mb-1">Bairro</label>
                <select value={filterBairro} onChange={e => setFilterBairro(e.target.value)} className="w-full bg-surface-container border border-white/10 rounded-md px-2 py-1.5 text-xs outline-none focus:border-primary">
                  <option value="">Todos</option>
                  {Array.from(new Set(celulas.map(c => c.neighborhood).filter(Boolean))).map(bairro => <option key={bairro} value={bairro}>{bairro}</option>)}
                </select>
              </div>
            </div>
             <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] uppercase font-bold text-on-surface-variant mb-1">Dia</label>
                <select value={filterDia} onChange={e => setFilterDia(e.target.value)} className="w-full bg-surface-container border border-white/10 rounded-md px-2 py-1.5 text-xs outline-none focus:border-primary">
                  <option value="">Todos</option>
                  <option value="Domingo">Domingo</option>
                  <option value="Segunda">Segunda</option>
                  <option value="Terça">Terça</option>
                  <option value="Quarta">Quarta</option>
                  <option value="Quinta">Quinta</option>
                  <option value="Sexta">Sexta</option>
                  <option value="Sábado">Sábado</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] uppercase font-bold text-on-surface-variant mb-1">Hora</label>
                <input type="time" value={filterHora} onChange={e => setFilterHora(e.target.value)} className="w-full bg-surface-container border border-white/10 rounded-md px-2 py-1.5 text-xs outline-none focus:border-primary" />
              </div>
            </div>
            <div>
              <label className="block text-[10px] uppercase font-bold text-on-surface-variant mb-1">Estado</label>
              <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="w-full bg-surface-container border border-white/10 rounded-md px-2 py-1.5 text-xs outline-none focus:border-primary">
                <option value="">Todos os Estados</option>
                <option value="ATIVO">Activa (Verde)</option>
                <option value="EM_FORMACAO">En Consolidación (Amarelo)</option>
                <option value="INATIVO">Inactiva (Vermelho)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Camadas (Layers) */}
        <div className="p-4 space-y-4 pb-20">
          <h3 className="font-bold text-xs uppercase tracking-widest text-on-surface-variant flex items-center gap-2 mb-2">
            <Layers className="w-3 h-3" /> Capas do Mapa
          </h3>
          <div className="space-y-2">
            {Object.entries({
              radios: 'Raios de Cobertura',
            }).map(([key, label]) => (
              <label key={key} className="flex items-center gap-3 p-2 bg-surface-container hover:bg-white/5 rounded-md cursor-pointer transition-colors border border-transparent hover:border-white/10">
                <input 
                  type="checkbox" 
                  checked={layers[key as keyof typeof layers]} 
                  onChange={() => toggleLayer(key as keyof typeof layers)}
                  className="w-4 h-4 rounded border-white/20 bg-surface text-primary focus:ring-primary/20 accent-primary"
                />
                <span className="text-xs font-medium">{label}</span>
              </label>
            ))}
          </div>

          {layers.radios && (
            <div className="mt-4 p-3 bg-surface-container rounded-lg border border-white/5">
              <label className="block text-[10px] uppercase font-bold text-on-surface-variant mb-2">Raio de Cobertura</label>
              <select value={radiusSize} onChange={e => setRadiusSize(Number(e.target.value))} className="w-full bg-surface border border-white/10 rounded-md px-2 py-1.5 text-xs outline-none focus:border-primary">
                <option value={100}>100m</option>
                <option value={250}>250m</option>
                <option value={500}>500m</option>
                <option value={1000}>1km</option>
                <option value={2000}>2km</option>
                <option value={5000}>5km</option>
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Main Map Area */}
      <div className="flex-1 relative w-full h-full bg-surface-container/50">
        <MapComponent 
          celulas={filteredCelulas} 
          iglesias={mockIglesias} 
          eventos={mockEventos} 
          layers={layers}
          radiusSize={radiusSize}
        />
        
        {/* Floating Legends / Overlay Info */}
        <div className="absolute bottom-6 right-6 z-[1000] bg-surface/90 backdrop-blur-md p-4 rounded-xl border border-white/10 shadow-2xl flex flex-col gap-2 pointer-events-none">
          <div className="text-[10px] uppercase font-bold text-on-surface-variant font-mono mb-1">LEGENDA</div>
          <div className="flex items-center gap-2 text-xs">
            <span className="w-3 h-3 rounded-full bg-green-500 border border-white flex-shrink-0"></span> Célula Ativa
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="w-3 h-3 rounded-full bg-yellow-500 border border-white flex-shrink-0"></span> Em Formação
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="w-3 h-3 rounded-full bg-red-500 border border-white flex-shrink-0"></span> Inativa
          </div>
        </div>
      </div>

    </div>
  );
}

