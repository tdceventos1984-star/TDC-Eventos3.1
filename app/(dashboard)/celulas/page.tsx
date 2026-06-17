'use client';

import { useAppContext, Celula, EntityStatus } from "@/contexts/AppContext";
import { Plus, Home, MapPin, Calendar, Clock, Crosshair, Search, Loader2 } from "lucide-react";
import { useState } from "react";
import { Modal } from "@/components/Modal";
import { useConfirm } from "@/hooks/useConfirm";
import { z } from "zod";
import { formatCEP, queryViaCEP, geocodeAddress } from "@/lib/cep";

const celulaSchema = z.object({
  name: z.string().trim().min(3, { message: "O nome deve ter no mínimo 3 caracteres." }),
  leaderId: z.string().trim().min(1, { message: "Selecione um líder." }),
  descendenciaId: z.string().trim().min(1, { message: "Selecione uma descendência." }),
  address: z.string().trim().min(5, { message: "O endereço deve ter no mínimo 5 caracteres." }),
  neighborhood: z.string().trim().min(2, { message: "O bairro deve ter no mínimo 2 caracteres." }),
  city: z.string().trim().min(2, { message: "A cidade deve ter no mínimo 2 caracteres." }),
  cep: z.string().trim().min(8, { message: "O CEP deve ser preenchido (8 dígitos)." }),
  rua: z.string().trim().min(1, { message: "A rua é obrigatória." }),
  numero: z.string().trim().min(1, { message: "O número é obrigatório." }),
  complemento: z.string().trim().optional(),
  bairro: z.string().trim().min(2, { message: "O bairro é obrigatório." }),
  cidade: z.string().trim().min(2, { message: "A cidade é obrigatória." }),
  estado: z.string().trim().min(2, { message: "O estado é obrigatório." }),
  latitude: z.preprocess(
    (val) => (val === '' || val === undefined || isNaN(Number(val)) ? undefined : Number(val)),
    z.number().min(-90, { message: "A latitude deve estar entre -90 e 90." }).max(90, { message: "A latitude deve estar entre -90 e 90." }).optional()
  ),
  longitude: z.preprocess(
    (val) => (val === '' || val === undefined || isNaN(Number(val)) ? undefined : Number(val)),
    z.number().min(-180, { message: "A longitude deve estar entre -180 e 180." }).max(180, { message: "A longitude deve estar entre -180 e 180." }).optional()
  ),
  meetingDay: z.string().trim().min(3, { message: "Informe o dia da reunião." }),
  meetingTime: z.string().trim().min(1, { message: "Informe o horário." }),
  openingDate: z.string().trim().min(1, { message: "Informe a data de abertura." }),
});

export default function CelulasPage() {
  const { celulas, lideres, users, descendencias, addCelula, updateCelula, deleteCelula } = useAppContext();
  const { confirm, ConfirmationDialog } = useConfirm();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCelula, setEditingCelula] = useState<Celula | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [formData, setFormData] = useState({
    name: '',
    leaderId: '',
    descendenciaId: '',
    address: '',
    city: '',
    neighborhood: '',
    cep: '',
    rua: '',
    numero: '',
    complemento: '',
    bairro: '',
    cidade: '',
    estado: '',
    latitude: '' as string | number,
    longitude: '' as string | number,
    meetingDay: '',
    meetingTime: '',
    openingDate: new Date().toISOString().split('T')[0],
    status: 'ATIVO' as EntityStatus,
  });

  const handleOpenNew = () => {
    setEditingCelula(null);
    setFormData({ 
      name: '', leaderId: '', descendenciaId: '', 
      address: '', city: '', neighborhood: '', 
      cep: '', rua: '', numero: '', complemento: '', bairro: '', cidade: '', estado: '',
      latitude: '', longitude: '',
      meetingDay: 'Sexta-feira', meetingTime: '20:00',
      openingDate: new Date().toISOString().split('T')[0], status: 'ATIVO' 
    });
    setErrors({});
    setIsModalOpen(true);
  };

  const handleOpenEdit = (celula: Celula) => {
    setEditingCelula(celula);
    setFormData({ 
      name: celula.name, leaderId: celula.leaderId, descendenciaId: celula.descendenciaId, 
      address: celula.address, city: celula.city, neighborhood: celula.neighborhood, 
      cep: celula.cep || '', 
      rua: celula.rua || celula.address || '', 
      numero: celula.numero || '', 
      complemento: celula.complemento || '', 
      bairro: celula.bairro || celula.neighborhood || '', 
      cidade: celula.cidade || celula.city || '', 
      estado: celula.estado || '',
      latitude: celula.latitude || '', longitude: celula.longitude || '',
      meetingDay: celula.meetingDay, meetingTime: celula.meetingTime,
      openingDate: celula.openingDate, status: celula.status 
    });
    setErrors({});
    setIsModalOpen(true);
  };

  const [isLoadingLocation, setIsLoadingLocation] = useState(false);
  const [isSearchingCEP, setIsSearchingCEP] = useState(false);
  const [showDaysPicker, setShowDaysPicker] = useState(false);

  const handleCEPChange = async (val: string) => {
    const formatted = formatCEP(val);
    setFormData(prev => ({ ...prev, cep: formatted }));
    
    const cleaned = val.replace(/\D/g, "");
    if (cleaned.length === 8) {
      await searchAndFillByCEP(cleaned);
    }
  };

  const searchAndFillByCEP = async (cepCode: string) => {
    setIsSearchingCEP(true);
    setErrors(prev => ({ ...prev, cep: '' }));
    try {
      const data = await queryViaCEP(cepCode);
      setFormData(prev => ({
        ...prev,
        rua: data.logradouro || '',
        address: data.logradouro || '',
        bairro: data.bairro || '',
        neighborhood: data.bairro || '',
        cidade: data.localidade || '',
        city: data.localidade || '',
        estado: data.uf || '',
        complemento: data.complemento || prev.complemento
      }));
    } catch (err: any) {
      console.warn("Erro ao buscar CEP: ", err);
      setErrors(prev => ({ ...prev, cep: err.message || "Erro ao buscar CEP" }));
    } finally {
      setIsSearchingCEP(false);
    }
  };

  const handleGetLocation = () => {
    if ('geolocation' in navigator) {
      setIsLoadingLocation(true);
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setFormData((prev) => ({
            ...prev,
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          }));
          setIsLoadingLocation(false);
        },
        (error) => {
          console.error("Erro ao obter localização: ", error);
          alert("Não foi possível obter a localização. Verifique as permissões do navegador.");
          setIsLoadingLocation(false);
        }
      );
    } else {
      alert("Geolocalização não é suportada por este navegador.");
    }
  };

  const handleSearchAddress = async () => {
    const qRua = formData.rua || formData.address;
    const qCity = formData.cidade || formData.city;
    if (!qRua && !qCity) {
      alert("Preencha o CEP ou rua e cidade para buscar as coordenadas.");
      return;
    }
    
    setIsLoadingLocation(true);
    try {
      const result = await geocodeAddress(
        qRua,
        formData.numero,
        formData.bairro || formData.neighborhood,
        qCity,
        formData.estado
      );
      if (result) {
        setFormData((prev) => ({
          ...prev,
          latitude: result.latitude,
          longitude: result.longitude,
        }));
      } else {
        alert("Nominatim não encontrou as coordenadas para este endereço.");
      }
    } catch (error) {
      console.error("Erro ao buscar endereço: ", error);
      alert("Erro ao buscar endereço nas coordenadas. Tente configurar manualmente.");
    } finally {
      setIsLoadingLocation(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const result = celulaSchema.safeParse(formData);
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.issues.forEach((issue) => {
        if (issue.path[0]) {
          fieldErrors[issue.path[0] as string] = issue.message;
        }
      });
      setErrors(fieldErrors);
      return;
    }

    const dataToSave = {
      ...formData,
      latitude: formData.latitude ? Number(formData.latitude) : undefined,
      longitude: formData.longitude ? Number(formData.longitude) : undefined
    };
    if (editingCelula) {
      updateCelula(editingCelula.id, dataToSave);
    } else {
      addCelula(dataToSave);
    }
    setIsModalOpen(false);
  };

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto space-y-6">
      
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-2xl font-bold text-on-surface">Células</h1>
          <p className="text-sm text-on-surface-variant mt-1">Visualize e gerencie os encontros.</p>
        </div>
        
        <button onClick={handleOpenNew} className="flex items-center justify-center gap-2 px-4 py-2 bg-primary text-on-primary rounded-lg font-bold text-sm hover:bg-primary/90 transition-colors w-full md:w-auto">
          <Plus className="w-4 h-4" />
          <span>Nova Célula</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 mt-6">
        {celulas.map(celula => {
          const leaderConfig = lideres.find(l => l.id === celula.leaderId);
          const leaderUser = leaderConfig ? users.find(u => u.id === leaderConfig.userId) : null;
          const desc = descendencias.find(d => d.id === celula.descendenciaId);

          return (
            <div key={celula.id} className="p-4 md:p-5 rounded-2xl border border-white/5 bg-surface-container hover:bg-surface-container-high transition-colors">
              <div className="flex justify-between items-start mb-4">
                <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20 shadow-[0_0_15px_-3px_rgba(16,185,129,0.1)]">
                  <Home className="text-emerald-400 w-5 h-5 md:w-6 md:h-6" />
                </div>
                <span className="px-2 py-1 bg-surface-container-high border border-white/10 text-on-surface-variant rounded-md text-[9px] font-mono tracking-widest uppercase">
                  {desc?.name}
                </span>
              </div>
              
              <h2 className="font-headline text-lg md:text-xl font-bold text-on-surface">{celula.name}</h2>
              <p className="text-xs md:text-sm text-on-surface-variant mt-0.5">Líder: {leaderUser?.name}</p>
              
              <div className="mt-4 md:mt-5 space-y-2.5 md:space-y-3">
                <div className="flex items-start gap-2.5">
                   <MapPin className="w-4 h-4 text-on-surface-variant mt-0.5 shrink-0" />
                   <div>
                      <p className="text-xs md:text-sm font-medium">{celula.neighborhood}</p>
                      <p className="text-[10px] md:text-[11px] text-on-surface-variant">{celula.address} - {celula.city}</p>
                   </div>
                </div>
                <div className="flex items-center gap-2.5">
                   <Calendar className="w-4 h-4 text-on-surface-variant shrink-0" />
                   <p className="text-xs md:text-sm font-medium text-on-surface-variant">{celula.meetingDay}</p>
                </div>
                <div className="flex items-center gap-2.5">
                   <Clock className="w-4 h-4 text-on-surface-variant shrink-0" />
                   <p className="text-xs md:text-sm font-medium text-on-surface-variant">{celula.meetingTime}</p>
                </div>
              </div>

               <div className="mt-5 md:mt-6 flex justify-between items-center border-t border-white/5 pt-4">
                 <span className="font-mono text-[9px] md:text-[10px] text-on-surface-variant uppercase tracking-widest">Desde {celula.openingDate}</span>
                 <div className="flex gap-3">
                   <button onClick={() => handleOpenEdit(celula)} className="text-primary hover:underline text-[10px] md:text-xs font-bold font-mono tracking-widest uppercase">
                      Editar
                   </button>
                   <button 
                     onClick={async () => {
                       const isConfirmed = await confirm({
                         title: 'Excluir Célula',
                         message: `Tem certeza que deseja excluir a célula ${celula.name}? Esta ação não pode ser desfeita.`,
                         confirmLabel: 'Sim, excluir'
                       });
                       if(isConfirmed) deleteCelula(celula.id);
                     }} 
                     className="text-error hover:underline text-[10px] md:text-xs font-bold font-mono tracking-widest uppercase"
                   >
                      Excluir
                   </button>
                 </div>
              </div>
            </div>
          );
        })}
        {celulas.length === 0 && (
          <div className="col-span-full p-8 text-center text-on-surface-variant">
            Nenhuma célula encontrada.
          </div>
        )}
      </div>

      <ConfirmationDialog />

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingCelula ? "Editar Célula" : "Nova Célula"}>
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-1">Nome da Célula</label>
            <input 
              type="text" 
              value={formData.name}
              onChange={e => setFormData({ ...formData, name: e.target.value })}
              className={`w-full bg-surface-container-high border rounded-lg px-4 py-2 text-sm outline-none transition-colors ${errors.name ? 'border-red-500/50 focus:border-red-500' : 'border-white/10 focus:border-primary'}`}
            />
            {errors.name && <p className="text-red-400 text-xs mt-1 font-mono">{errors.name}</p>}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-1">Líder</label>
              <select 
                value={formData.leaderId}
                onChange={e => setFormData({ ...formData, leaderId: e.target.value })}
                className={`w-full bg-surface-container-high border rounded-lg px-4 py-2 text-sm outline-none transition-colors appearance-none ${errors.leaderId ? 'border-red-500/50 focus:border-red-500' : 'border-white/10 focus:border-primary'}`}
              >
                <option value="">Selecione...</option>
                {lideres.map(l => {
                  const user = users.find(u => u.id === l.userId);
                  return user ? <option key={l.id} value={l.id}>{user.name}</option> : null;
                })}
              </select>
              {errors.leaderId && <p className="text-red-400 text-xs mt-1 font-mono">{errors.leaderId}</p>}
            </div>
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-1">Descendência</label>
              <select 
                value={formData.descendenciaId}
                onChange={e => setFormData({ ...formData, descendenciaId: e.target.value })}
                className={`w-full bg-surface-container-high border rounded-lg px-4 py-2 text-sm outline-none transition-colors appearance-none ${errors.descendenciaId ? 'border-red-500/50 focus:border-red-500' : 'border-white/10 focus:border-primary'}`}
              >
                <option value="">Selecione...</option>
                {descendencias.map(desc => (
                  <option key={desc.id} value={desc.id}>{desc.name}</option>
                ))}
              </select>
              {errors.descendenciaId && <p className="text-red-400 text-xs mt-1 font-mono">{errors.descendenciaId}</p>}
            </div>
          </div>
          {/* CEP & Address Fields */}
          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-1 flex justify-between items-center">
              <span>CEP</span>
              {isSearchingCEP && <span className="text-primary text-[10px] lowercase flex items-center gap-1 font-mono"><Loader2 className="w-3 h-3 animate-spin"/> buscando...</span>}
            </label>
            <div className="relative">
              <input 
                type="text" 
                maxLength={9}
                value={formData.cep}
                placeholder="Ex: 01310-100"
                onChange={e => handleCEPChange(e.target.value)}
                className={`w-full bg-surface-container-high border rounded-lg px-4 py-2 text-sm outline-none transition-colors ${errors.cep ? 'border-red-500/50 focus:border-red-500' : 'border-white/10 focus:border-primary'}`}
              />
              <button
                type="button"
                onClick={() => searchAndFillByCEP(formData.cep)}
                disabled={isSearchingCEP || formData.cep.replace(/\D/g, "").length !== 8}
                className="absolute right-2 top-1/2 -translate-y-1/2 px-2 py-1 bg-surface-container border border-white/5 rounded text-xs font-bold hover:bg-white/5 transition-colors disabled:opacity-50"
              >
                Buscar
              </button>
            </div>
            {errors.cep && <p className="text-red-400 text-xs mt-1 font-mono">{errors.cep}</p>}
          </div>

          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-1">Rua / Endereço</label>
            <input 
              type="text" 
              value={formData.rua}
              onChange={e => setFormData({ ...formData, rua: e.target.value, address: e.target.value })}
              className={`w-full bg-surface-container-high border rounded-lg px-4 py-2 text-sm outline-none transition-colors ${errors.rua || errors.address ? 'border-red-500/50 focus:border-red-500' : 'border-white/10 focus:border-primary'}`}
            />
            {(errors.rua || errors.address) && <p className="text-red-400 text-xs mt-1 font-mono">{errors.rua || errors.address}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-1">Número</label>
              <input 
                type="text" 
                value={formData.numero}
                placeholder="Ex: 123"
                onChange={e => setFormData({ ...formData, numero: e.target.value })}
                className={`w-full bg-surface-container-high border rounded-lg px-4 py-2 text-sm outline-none transition-colors ${errors.numero ? 'border-red-500/50 focus:border-red-500' : 'border-white/10 focus:border-primary'}`}
              />
              {errors.numero && <p className="text-red-400 text-xs mt-1 font-mono">{errors.numero}</p>}
            </div>
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-1">Complemento (Opcional)</label>
              <input 
                type="text" 
                value={formData.complemento}
                placeholder="Ex: Ap 42"
                onChange={e => setFormData({ ...formData, complemento: e.target.value })}
                className="w-full bg-surface-container-high border border-white/10 rounded-lg px-4 py-2 text-sm outline-none focus:border-primary transition-colors"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="col-span-1">
              <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-1">Bairro</label>
              <input 
                type="text" 
                value={formData.bairro}
                onChange={e => setFormData({ ...formData, bairro: e.target.value, neighborhood: e.target.value })}
                className={`w-full bg-surface-container-high border rounded-lg px-4 py-2 text-sm outline-none transition-colors ${errors.bairro || errors.neighborhood ? 'border-red-500/50 focus:border-red-500' : 'border-white/10 focus:border-primary'}`}
              />
              {(errors.bairro || errors.neighborhood) && <p className="text-red-400 text-xs mt-1 font-mono">{errors.bairro || errors.neighborhood}</p>}
            </div>
            <div className="col-span-1">
              <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-1">Cidade</label>
              <input 
                type="text" 
                value={formData.cidade}
                onChange={e => setFormData({ ...formData, cidade: e.target.value, city: e.target.value })}
                className={`w-full bg-surface-container-high border rounded-lg px-4 py-2 text-sm outline-none transition-colors ${errors.cidade || errors.city ? 'border-red-500/50 focus:border-red-500' : 'border-white/10 focus:border-primary'}`}
              />
              {(errors.cidade || errors.city) && <p className="text-red-400 text-xs mt-1 font-mono">{errors.cidade || errors.city}</p>}
            </div>
            <div className="col-span-1">
              <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-1">Estado</label>
              <input 
                type="text" 
                value={formData.estado}
                placeholder="Ex: SP"
                maxLength={2}
                onChange={e => setFormData({ ...formData, estado: e.target.value.toUpperCase() })}
                className={`w-full bg-surface-container-high border rounded-lg px-4 py-2 text-sm outline-none transition-colors ${errors.estado ? 'border-red-500/50 focus:border-red-500' : 'border-white/10 focus:border-primary'}`}
              />
              {errors.estado && <p className="text-red-400 text-xs mt-1 font-mono">{errors.estado}</p>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-1">Latitude</label>
              <input 
                type="number"
                step="any"
                value={formData.latitude}
                onChange={e => setFormData({ ...formData, latitude: e.target.value })}
                className={`w-full bg-surface-container-high border rounded-lg px-4 py-2 text-sm outline-none transition-colors ${errors.latitude ? 'border-red-500/50 focus:border-red-500' : 'border-white/10 focus:border-primary'}`}
                placeholder="Ex: -23.5505"
              />
              {errors.latitude && <p className="text-red-400 text-xs mt-1 font-mono">{errors.latitude}</p>}
            </div>
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-1">Longitude</label>
              <input 
                type="number"
                step="any"
                value={formData.longitude}
                onChange={e => setFormData({ ...formData, longitude: e.target.value })}
                className={`w-full bg-surface-container-high border rounded-lg px-4 py-2 text-sm outline-none transition-colors ${errors.longitude ? 'border-red-500/50 focus:border-red-500' : 'border-white/10 focus:border-primary'}`}
                placeholder="Ex: -46.6333"
              />
              {errors.longitude && <p className="text-red-400 text-xs mt-1 font-mono">{errors.longitude}</p>}
            </div>
          </div>
          <div className="flex gap-2">
            <button 
              type="button" 
              onClick={handleGetLocation} 
              disabled={isLoadingLocation}
              className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-surface-container border border-white/10 rounded-lg text-xs font-bold hover:bg-white/5 transition-colors disabled:opacity-50"
            >
              {isLoadingLocation ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Crosshair className="w-3.5 h-3.5" />}
              GPS
            </button>
            <button 
              type="button" 
              onClick={handleSearchAddress}
              disabled={isLoadingLocation} 
              className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-surface-container border border-white/10 rounded-lg text-xs font-bold hover:bg-white/5 transition-colors disabled:opacity-50"
            >
              {isLoadingLocation ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
              Buscar Coordenadas
            </button>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-1 flex items-center justify-between">
                <span>Dia da Reunião</span>
              </label>
              <div className="flex gap-2 items-center">
                <input 
                  type="text" 
                  readOnly
                  placeholder="Selecione o dia..."
                  value={formData.meetingDay}
                  onClick={() => setShowDaysPicker(!showDaysPicker)}
                  className={`w-full bg-surface-container-high border rounded-lg px-4 py-2 text-sm outline-none cursor-pointer transition-colors ${errors.meetingDay ? 'border-red-500/50 focus:border-red-500' : 'border-white/10 focus:border-primary'}`}
                />
                <button
                  type="button"
                  onClick={() => setShowDaysPicker(!showDaysPicker)}
                  title="Clique para escolher o dia"
                  className="p-1.5 bg-surface-container border border-white/10 hover:border-primary/40 rounded-lg transition-all shrink-0 active:scale-95"
                >
                  <img 
                    src="https://picsum.photos/seed/calendar_g12/64/64" 
                    alt="Calendário"
                    className="w-7 h-7 rounded object-cover cursor-pointer hover:brightness-110 transition-all"
                  />
                </button>
              </div>
              {showDaysPicker && (
                <div className="absolute z-50 mt-1 p-2 bg-surface-container-high rounded-xl border border-white/10 shadow-2xl grid grid-cols-1 gap-1 w-48">
                  {['Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado', 'Domingo'].map(day => (
                    <button
                      key={day}
                      type="button"
                      onClick={() => {
                        setFormData({ ...formData, meetingDay: day });
                        setShowDaysPicker(false);
                      }}
                      className={`text-left text-xs py-1.5 px-3 rounded-md font-mono font-medium transition-colors border ${formData.meetingDay === day ? 'bg-primary text-on-primary border-primary' : 'bg-transparent border-transparent hover:bg-white/5 text-on-surface'}`}
                    >
                      {day}
                    </button>
                  ))}
                </div>
              )}
              {errors.meetingDay && <p className="text-red-400 text-xs mt-1 font-mono">{errors.meetingDay}</p>}
            </div>
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-1">Horário</label>
              <input 
                type="time" 
                value={formData.meetingTime}
                onChange={e => setFormData({ ...formData, meetingTime: e.target.value })}
                className={`w-full bg-surface-container-high border rounded-lg px-4 py-2 text-sm outline-none transition-colors ${errors.meetingTime ? 'border-red-500/50 focus:border-red-500' : 'border-white/10 focus:border-primary'}`}
              />
              {errors.meetingTime && <p className="text-red-400 text-xs mt-1 font-mono">{errors.meetingTime}</p>}
            </div>
          </div>
          <div className="pt-4 flex justify-end gap-2">
            <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 bg-surface-container-high text-on-surface rounded-lg text-sm font-bold hover:bg-white/5 transition-colors">
              Cancelar
            </button>
            <button type="submit" className="px-4 py-2 bg-primary text-on-primary rounded-lg text-sm font-bold hover:bg-primary/90 transition-colors">
              Salvar
            </button>
          </div>
        </form>
      </Modal>

    </div>
  );
}
