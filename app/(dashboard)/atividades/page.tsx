'use client';

import React, { useState, useEffect } from 'react';
import { 
  CheckCircle, 
  Clock, 
  Calendar, 
  Plus, 
  Search, 
  Filter, 
  MoreVertical,
  AlertTriangle,
  PlayCircle,
  X,
  Edit2,
  Trash2,
  ListFilter
} from 'lucide-react';
import { z } from "zod";

interface Atividade {
  id: string;
  title: string;
  type: string;
  date: string;
  time: string;
  status: 'AGENDADO' | 'CONCLUÍDO' | 'ATRASADO';
  responsible: string;
  weekDays?: string[];
}

const atividadeSchema = z.object({
  title: z.string().trim().min(3, "O título da atividade deve ter pelo menos 3 caracteres."),
  type: z.string().trim().min(1, "O tipo de atividade é obrigatório."),
  date: z.string().trim().min(1, "A data é obrigatória."),
  time: z.string().trim().min(1, "O horário é obrigatório."),
  status: z.enum(["AGENDADO", "CONCLUÍDO", "ATRASADO"]),
  responsible: z.string().trim().min(2, "O responsável deve ter pelo menos 2 caracteres."),
  weekDays: z.array(z.string()).min(1, "Selecione pelo menos um dia da semana."),
});

const initialMockAtividades: Atividade[] = [
  {
    id: '1',
    title: 'Culto de Celebração',
    type: 'Culto',
    date: '2026-06-14',
    time: '18:00',
    status: 'AGENDADO',
    responsible: 'Pastor Principal',
    weekDays: ['Domingo']
  },
  {
    id: '2',
    title: 'Reunião de Liderança',
    type: 'Reunião',
    date: '2026-06-12',
    time: '20:00',
    status: 'CONCLUÍDO',
    responsible: 'Geraldo Martins',
    weekDays: ['Sexta-feira']
  },
  {
    id: '3',
    title: 'Ensaio Ministério de Louvor',
    type: 'Ensaio',
    date: '2026-06-15',
    time: '19:30',
    status: 'AGENDADO',
    responsible: 'Líder de Louvor',
    weekDays: ['Segunda-feira']
  },
  {
    id: '4',
    title: 'Seminário de Finanças',
    type: 'Ensino',
    date: '2026-06-10',
    time: '19:00',
    status: 'ATRASADO',
    responsible: 'Financeiro',
    weekDays: ['Quarta-feira']
  }
];

export default function AtividadesPage() {
  // Persistence state
  const [atividades, setAtividades] = useState<Atividade[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('TODOS');
  const [typeFilter, setTypeFilter] = useState<string>('TODOS');
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [editingAtividade, setEditingAtividade] = useState<Atividade | null>(null);
  const [targetDeleteId, setTargetDeleteId] = useState<string | null>(null);

  // Form State
  const [formTitle, setFormTitle] = useState('');
  const [formType, setFormType] = useState('Culto');
  const [formDate, setFormDate] = useState('');
  const [formTime, setFormTime] = useState('');
  const [formStatus, setFormStatus] = useState<'AGENDADO' | 'CONCLUÍDO' | 'ATRASADO'>('AGENDADO');
  const [formResponsible, setFormResponsible] = useState('');
  const [formWeekDays, setFormWeekDays] = useState<string[]>([]);
  const [formError, setFormError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  // Dropdown menu state per activity row
  const [activeDropdownId, setActiveDropdownId] = useState<string | null>(null);

  // Load from LocalStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('tdc_atividades_state');
      if (saved) {
        try {
          setAtividades(JSON.parse(saved));
        } catch (e) {
          setAtividades(initialMockAtividades);
        }
      } else {
        setAtividades(initialMockAtividades);
      }
      setIsLoaded(true);
    }
  }, []);

  // Save to LocalStorage
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('tdc_atividades_state', JSON.stringify(atividades));
    }
  }, [atividades, isLoaded]);

  // Date formatted helper (e.g. 2026-06-14 -> 14 Jun, 2026)
  const formatDateLabel = (dateStr: string) => {
    if (!dateStr) return '';
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
      const monthIndex = parseInt(parts[1], 10) - 1;
      return `${parts[2]} ${months[monthIndex] || parts[1]}, ${parts[0]}`;
    }
    return dateStr;
  };

  // Dynamic Statistics
  const totalCount = atividades.length;
  const completedCount = atividades.filter(a => a.status === 'CONCLUÍDO').length;
  const activeCount = atividades.filter(a => a.status === 'AGENDADO').length;
  const overdueCount = atividades.filter(a => a.status === 'ATRASADO').length;

  // Filter Atividades
  const filteredAtividades = atividades.filter(atv => {
    const term = searchTerm.toLowerCase().trim();
    const titleMatch = atv.title.toLowerCase().includes(term);
    const responsibleMatch = atv.responsible.toLowerCase().includes(term);
    const typeMatch = atv.type.toLowerCase().includes(term);
    const textMatches = titleMatch || responsibleMatch || typeMatch;

    const statusMatches = statusFilter === 'TODOS' || atv.status === statusFilter;
    const typeFilterMatches = typeFilter === 'TODOS' || atv.type === typeFilter;

    return textMatches && statusMatches && typeFilterMatches;
  });

  // Get unique activity types for filter dropdown
  const uniqueTypes = Array.from(new Set(atividades.map(a => a.type)));

  // Open Modal for Create or Edit
  const handleOpenModal = (atv: Atividade | null = null) => {
    setFormError('');
    setFieldErrors({});
    if (atv) {
      setEditingAtividade(atv);
      setFormTitle(atv.title);
      setFormType(atv.type);
      setFormDate(atv.date);
      setFormTime(atv.time);
      setFormStatus(atv.status);
      setFormResponsible(atv.responsible);
      setFormWeekDays(atv.weekDays || []);
    } else {
      setEditingAtividade(null);
      setFormTitle('');
      setFormType('Culto');
      
      const today = new Date();
      const yr = today.getFullYear();
      const mo = String(today.getMonth() + 1).padStart(2, '0');
      const dy = String(today.getDate()).padStart(2, '0');
      
      setFormDate(`${yr}-${mo}-${dy}`);
      setFormTime('19:00');
      setFormStatus('AGENDADO');
      setFormResponsible('');
      setFormWeekDays([]);
    }
    setIsModalOpen(true);
    setActiveDropdownId(null);
  };

  // Submit Modal details
  const handleSaveAtividade = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFieldErrors({});

    const payload = {
      title: formTitle,
      type: formType,
      date: formDate,
      time: formTime,
      status: formStatus,
      responsible: formResponsible,
      weekDays: formWeekDays,
    };

    const result = atividadeSchema.safeParse(payload);
    if (!result.success) {
      const errors: Record<string, string> = {};
      result.error.issues.forEach(issue => {
        const path = issue.path[0] as string;
        errors[path] = issue.message;
      });
      setFieldErrors(errors);
      return;
    }

    if (editingAtividade) {
      // Edit mode
      setAtividades(prev => prev.map(atv => {
        if (atv.id === editingAtividade.id) {
          return {
            ...atv,
            title: formTitle.trim(),
            type: formType,
            date: formDate,
            time: formTime,
            status: formStatus,
            responsible: formResponsible.trim(),
            weekDays: formWeekDays,
          };
        }
        return atv;
      }));
    } else {
      // Create mode
      const newAtv: Atividade = {
        id: Date.now().toString(),
        title: formTitle.trim(),
        type: formType,
        date: formDate,
        time: formTime,
        status: formStatus,
        responsible: formResponsible.trim(),
        weekDays: formWeekDays,
      };
      setAtividades(prev => [newAtv, ...prev]);
    }

    setIsModalOpen(false);
  };

  // Delete Action
  const triggerDeleteConfirm = (id: string) => {
    setTargetDeleteId(id);
    setIsDeleteConfirmOpen(true);
    setActiveDropdownId(null);
  };

  const handleConfirmDelete = () => {
    if (targetDeleteId) {
      setAtividades(prev => prev.filter(atv => atv.id !== targetDeleteId));
      setIsDeleteConfirmOpen(false);
      setTargetDeleteId(null);
    }
  };

  return (
    <div className="p-6 md:p-8 max-w-[1600px] mx-auto w-full animate-fade-in" id="atividades_section">
      
      {/* Header section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <div className="flex items-center gap-2 text-sm text-on-surface-variant mb-2">
            <span>Operacional</span>
            <span>/</span>
            <span className="text-primary font-medium">Controle de Atividades</span>
          </div>
          <h1 className="text-3xl font-bold font-headline mb-2 text-primary" id="page-title">Controle de Atividades</h1>
          <p className="text-on-surface-variant">Gerencie rotinas, palestras, cultos semanais e controle o andamento geral das tarefas de liderança.</p>
        </div>
        <button 
          onClick={() => handleOpenModal(null)}
          className="bg-primary text-on-primary font-medium px-5 py-2.5 rounded-lg flex items-center gap-2 hover:bg-primary-light transition-all shadow-md active:scale-95 duration-150 shrink-0"
          id="btn-add-atividade"
        >
          <Plus className="w-5 h-5" />
          Nova Atividade
        </button>
      </div>

      {/* Dynamic Statistics Panel */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8" id="statistics-cards">
        <div className="bg-surface-container rounded-xl p-6 border border-white/5 flex items-center gap-4 hover:border-white/10 transition-colors">
          <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center border border-primary/20">
            <Calendar className="w-6 h-6 text-primary" />
          </div>
          <div>
            <div className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider mb-1">Total de Atividades</div>
            <div className="text-2xl font-bold font-mono text-white">{totalCount}</div>
          </div>
        </div>
        
        <div className="bg-surface-container rounded-xl p-6 border border-white/5 flex items-center gap-4 hover:border-white/10 transition-colors">
          <div className="w-12 h-12 rounded-lg bg-green-500/10 flex items-center justify-center border border-green-500/20">
            <CheckCircle className="w-6 h-6 text-green-500" />
          </div>
          <div>
            <div className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider mb-1">Concluídas</div>
            <div className="text-2xl font-bold font-mono text-green-400">{completedCount}</div>
          </div>
        </div>

        <div className="bg-surface-container rounded-xl p-6 border border-white/5 flex items-center gap-4 hover:border-white/10 transition-colors">
          <div className="w-12 h-12 rounded-lg bg-orange-500/10 flex items-center justify-center border border-orange-500/20">
            <PlayCircle className="w-6 h-6 text-orange-500" />
          </div>
          <div>
            <div className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider mb-1">Agendadas</div>
            <div className="text-2xl font-bold font-mono text-orange-400">{activeCount}</div>
          </div>
        </div>

        <div className="bg-surface-container rounded-xl p-6 border border-white/5 flex items-center gap-4 hover:border-white/10 transition-colors">
          <div className="w-12 h-12 rounded-lg bg-red-500/10 flex items-center justify-center border border-red-500/20">
            <AlertTriangle className="w-6 h-6 text-red-500" />
          </div>
          <div>
            <div className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider mb-1">Atrasadas</div>
            <div className="text-2xl font-bold font-mono text-red-400">{overdueCount}</div>
          </div>
        </div>
      </div>

      {/* Control Area: Search and filters */}
      <div className="bg-surface-container border border-white/5 rounded-xl overflow-hidden shadow-lg">
        <div className="p-4 border-b border-white/5 flex flex-col lg:flex-row justify-between items-stretch lg:items-center gap-4">
          
          {/* Search Box */}
          <div className="relative flex-1">
            <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant" />
            <input 
              type="text" 
              placeholder="Buscar atividades por título, tipo ou responsável..." 
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full bg-surface border border-white/10 rounded-lg pl-10 pr-10 py-2.5 text-sm focus:outline-none focus:border-primary text-white placeholder:text-on-surface-variant transition-colors"
            />
            {searchTerm && (
              <button 
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-on-surface-variant hover:text-white"
              >
                Limpar
              </button>
            )}
          </div>

          {/* Quick Filters */}
          <div className="flex flex-wrap items-center gap-3">
             <div className="flex items-center gap-2 bg-surface/50 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-on-surface-variant">
               <Filter className="w-3.5 h-3.5" />
               <span>Status:</span>
               <select 
                 value={statusFilter}
                 onChange={e => setStatusFilter(e.target.value)}
                 className="bg-transparent text-white font-medium focus:outline-none cursor-pointer"
               >
                 <option value="TODOS" className="bg-surface text-white">Todos</option>
                 <option value="AGENDADO" className="bg-surface text-white">Agendado</option>
                 <option value="CONCLUÍDO" className="bg-surface text-white">Concluído</option>
                 <option value="ATRASADO" className="bg-surface text-white">Atrasado</option>
               </select>
             </div>

             <div className="flex items-center gap-2 bg-surface/50 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-on-surface-variant">
               <ListFilter className="w-3.5 h-3.5" />
               <span>Categorias:</span>
               <select 
                 value={typeFilter}
                 onChange={e => setTypeFilter(e.target.value)}
                 className="bg-transparent text-white font-medium focus:outline-none cursor-pointer"
               >
                 <option value="TODOS" className="bg-surface text-white">Todas</option>
                 {uniqueTypes.map(type => (
                   <option key={type} value={type} className="bg-surface text-white">{type}</option>
                 ))}
                 <option value="Culto" className="bg-surface text-white">Culto</option>
                 <option value="Reunião" className="bg-surface text-white">Reunião</option>
                 <option value="Ensaio" className="bg-surface text-white">Ensaio</option>
                 <option value="Ensino" className="bg-surface text-white">Ensino</option>
                 <option value="Social" className="bg-surface text-white">Social</option>
               </select>
             </div>

             {(statusFilter !== 'TODOS' || typeFilter !== 'TODOS' || searchTerm !== '') && (
               <button 
                 onClick={() => {
                   setStatusFilter('TODOS');
                   setTypeFilter('TODOS');
                   setSearchTerm('');
                 }}
                 className="text-xs text-primary hover:text-primary-light font-medium px-2 py-1.5"
               >
                 Resetar Filtros
               </button>
             )}
          </div>
        </div>
        
        {/* Atividades Table Grid */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse" id="atividades-table">
            <thead>
              <tr className="border-b border-white/5 text-[10px] uppercase tracking-widest text-on-surface-variant font-bold bg-white/[0.02]">
                <th className="p-4 pl-6">Título da Atividade</th>
                <th className="p-4">Tipo</th>
                <th className="p-4">Data e Hora</th>
                <th className="p-4">Responsável</th>
                <th className="p-4">Status</th>
                <th className="p-4 pr-6 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-sm">
              {filteredAtividades.length > 0 ? (
                filteredAtividades.map((atv) => (
                  <tr key={atv.id} className="hover:bg-white/[0.01] transition-colors group">
                    <td className="p-4 pl-6 font-bold text-white max-w-[250px] truncate-none">
                      <div className="flex flex-col">
                        <span className="text-white font-bold text-sm tracking-wide">{atv.title}</span>
                        {atv.weekDays && atv.weekDays.length > 0 && (
                          <span className="text-[10px] text-primary/80 font-mono mt-0.5">
                            Dias: {atv.weekDays.map(d => d.split('-')[0]).join(', ')}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="bg-surface border border-white/5 px-2.5 py-1 rounded-md text-xs font-medium text-slate-300">
                        {atv.type}
                      </span>
                    </td>
                    <td className="p-4 text-on-surface-variant">
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-primary shrink-0" />
                        <span className="text-xs text-slate-300">{formatDateLabel(atv.date)} às {atv.time}</span>
                      </div>
                    </td>
                    <td className="p-4 font-medium text-slate-300">{atv.responsible}</td>
                    <td className="p-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                        atv.status === 'CONCLUÍDO' ? 'border-green-500/30 text-green-400 bg-green-500/10' :
                        atv.status === 'AGENDADO' ? 'border-orange-500/30 text-orange-400 bg-orange-500/10' :
                        'border-red-500/30 text-red-400 bg-red-500/10'
                      }`}>
                        <span className={`w-1 h-1 rounded-full ${
                          atv.status === 'CONCLUÍDO' ? 'bg-green-400' :
                          atv.status === 'AGENDADO' ? 'bg-orange-400' :
                          'bg-red-400'
                        }`}></span>
                        {atv.status}
                      </span>
                    </td>
                    <td className="p-4 pr-6 text-right relative">
                      <div className="flex items-center justify-end gap-1">
                        <button 
                          onClick={() => handleOpenModal(atv)}
                          title="Editar atividade"
                          className="p-1.5 text-on-surface-variant hover:text-white hover:bg-white/5 rounded-lg transition-colors border border-transparent hover:border-white/10"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button 
                          onClick={() => triggerDeleteConfirm(atv.id)}
                          title="Excluir atividade"
                          className="p-1.5 text-on-surface-variant hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors border border-transparent hover:border-red-500/15"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-on-surface-variant text-sm font-mono">
                    Nenhuma atividade encontrada correspondentemente ao filtro ativo.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit Modal Dialog */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in" id="atividade-modal">
          <div className="bg-surface-container-high border border-white/10 shadow-2xl rounded-2xl max-w-lg w-full overflow-hidden">
            
            {/* Modal Header */}
            <div className="px-6 py-4 bg-white/[0.02] border-b border-white/5 flex items-center justify-between">
              <h2 className="text-lg font-bold text-white font-headline">
                {editingAtividade ? 'Editar Atividade' : 'Nova Atividade'}
              </h2>
              <button 
                onClick={() => { setIsModalOpen(false); setFieldErrors({}); }}
                className="text-on-surface-variant hover:text-white p-1 rounded-lg hover:bg-white/5 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSaveAtividade} className="p-6 space-y-4">
              
              {/* Error block */}
              {formError && (
                <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg text-xs font-semibold">
                  {formError}
                </div>
              )}

              {/* Title input */}
              <div>
                <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-1">Título da Atividade *</label>
                <input 
                  type="text" 
                  value={formTitle}
                  onChange={e => {
                    setFormTitle(e.target.value);
                    if (fieldErrors.title) setFieldErrors(prev => { const n = {...prev}; delete n.title; return n; });
                  }}
                  placeholder="Ex: Encontro de Casais, Culto Especial"
                  maxLength={100}
                  className="w-full bg-surface border border-white/10 rounded-lg p-2.5 text-sm focus:outline-none focus:border-primary text-white placeholder:text-on-surface-variant"
                />
                {fieldErrors.title && (
                  <p className="text-xs text-error font-mono mt-1" id="err-atv-title">{fieldErrors.title}</p>
                )}
              </div>

              {/* Grid: Type and Status */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-1">Tipo da Atividade</label>
                  <select 
                    value={formType}
                    onChange={e => {
                      setFormType(e.target.value);
                      if (fieldErrors.type) setFieldErrors(prev => { const n = {...prev}; delete n.type; return n; });
                    }}
                    className="w-full bg-surface border border-white/10 rounded-lg p-2.5 text-sm focus:outline-none focus:border-primary text-white"
                  >
                    <option value="Culto">Culto</option>
                    <option value="Reunião">Reunião</option>
                    <option value="Ensaio">Ensaio</option>
                    <option value="Ensino">Ensino</option>
                    <option value="Social">Social</option>
                    <option value="Outro">Outro</option>
                  </select>
                  {fieldErrors.type && (
                    <p className="text-xs text-error font-mono mt-1" id="err-atv-type">{fieldErrors.type}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-1">Status</label>
                  <select 
                    value={formStatus}
                    onChange={e => {
                      setFormStatus(e.target.value as any);
                      if (fieldErrors.status) setFieldErrors(prev => { const n = {...prev}; delete n.status; return n; });
                    }}
                    className="w-full bg-surface border border-white/10 rounded-lg p-2.5 text-sm focus:outline-none focus:border-primary text-white"
                  >
                    <option value="AGENDADO">AGENDADO</option>
                    <option value="CONCLUÍDO">CONCLUÍDO</option>
                    <option value="ATRASADO">ATRASADO</option>
                  </select>
                  {fieldErrors.status && (
                    <p className="text-xs text-error font-mono mt-1" id="err-atv-status">{fieldErrors.status}</p>
                  )}
                </div>
              </div>

              {/* Grid: Date and Time */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-1">Data *</label>
                  <input 
                    type="date" 
                    value={formDate}
                    onChange={e => {
                      setFormDate(e.target.value);
                      if (fieldErrors.date) setFieldErrors(prev => { const n = {...prev}; delete n.date; return n; });
                    }}
                    className="w-full bg-surface border border-white/10 rounded-lg p-2.5 text-sm focus:outline-none focus:border-primary text-white cursor-pointer"
                  />
                  {fieldErrors.date && (
                    <p className="text-xs text-error font-mono mt-1" id="err-atv-date">{fieldErrors.date}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-1">Horário *</label>
                  <input 
                    type="time" 
                    value={formTime}
                    onChange={e => {
                      setFormTime(e.target.value);
                      if (fieldErrors.time) setFieldErrors(prev => { const n = {...prev}; delete n.time; return n; });
                    }}
                    className="w-full bg-surface border border-white/10 rounded-lg p-2.5 text-sm focus:outline-none focus:border-primary text-white cursor-pointer"
                  />
                  {fieldErrors.time && (
                    <p className="text-xs text-error font-mono mt-1" id="err-atv-time">{fieldErrors.time}</p>
                  )}
                </div>
              </div>

              {/* Responsible input */}
              <div>
                <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-1">Responsável *</label>
                <input 
                  type="text" 
                  value={formResponsible}
                  onChange={e => {
                    setFormResponsible(e.target.value);
                    if (fieldErrors.responsible) setFieldErrors(prev => { const n = {...prev}; delete n.responsible; return n; });
                  }}
                  placeholder="Ex: Geraldo Martins, Equipe de Eventos"
                  className="w-full bg-surface border border-white/10 rounded-lg p-2.5 text-sm focus:outline-none focus:border-primary text-white placeholder:text-on-surface-variant"
                />
                {fieldErrors.responsible && (
                  <p className="text-xs text-error font-mono mt-1" id="err-atv-resp">{fieldErrors.responsible}</p>
                )}
              </div>

              {/* Days of the Week Selector */}
              <div>
                <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-2">Dias da Semana *</label>
                <div className="flex flex-wrap gap-2" id="weekdays-selector">
                  {['Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado', 'Domingo'].map(day => {
                    const isSelected = formWeekDays.includes(day);
                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() => {
                          if (isSelected) {
                            setFormWeekDays(prev => prev.filter(d => d !== day));
                          } else {
                            setFormWeekDays(prev => [...prev, day]);
                          }
                          if (fieldErrors.weekDays) {
                            setFieldErrors(prev => {
                              const n = { ...prev };
                              delete n.weekDays;
                              return n;
                            });
                          }
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium font-mono transition-all border ${
                          isSelected
                            ? 'bg-primary text-on-primary border-primary hover:bg-primary-light shadow-sm'
                            : 'bg-surface border-white/10 text-on-surface-variant hover:border-white/20 hover:text-white'
                        }`}
                      >
                        {day.split('-')[0]}
                      </button>
                    );
                  })}
                </div>
                {fieldErrors.weekDays && (
                  <p className="text-xs text-error font-mono mt-1.5" id="err-atv-weekdays">{fieldErrors.weekDays}</p>
                )}
              </div>

              {/* Submit panel */}
              <div className="pt-4 border-t border-white/5 flex items-center justify-end gap-3">
                <button 
                  type="button"
                  onClick={() => { setIsModalOpen(false); setFieldErrors({}); }}
                  className="px-4 py-2 text-sm text-on-surface-variant hover:text-white hover:bg-white/5 rounded-lg transition-colors border border-transparent hover:border-white/10"
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  className="bg-primary hover:bg-primary-light text-on-primary font-medium px-4 py-2 rounded-lg text-sm transition-all focus:ring-2 focus:ring-primary/20 active:scale-95 duration-150"
                >
                  {editingAtividade ? 'Salvar Alterações' : 'Criar Atividade'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {isDeleteConfirmOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in" id="delete-confirm-modal">
          <div className="bg-surface-container-high border border-white/10 shadow-2xl rounded-2xl max-w-sm w-full overflow-hidden p-6">
            <h3 className="text-lg font-bold text-white font-headline mb-2">Excluir Atividade</h3>
            <p className="text-sm text-on-surface-variant mb-6">Tem certeza que deseja excluir esta atividade? Esta alteração não pode ser desfeita.</p>
            <div className="flex items-center justify-end gap-3">
              <button 
                onClick={() => {
                  setIsDeleteConfirmOpen(false);
                  setTargetDeleteId(null);
                }}
                className="px-4 py-2 text-xs font-medium text-on-surface-variant hover:text-white hover:bg-white/5 rounded-lg transition-colors"
              >
                Cancelar
              </button>
              <button 
                onClick={handleConfirmDelete}
                className="bg-red-500 hover:bg-red-400 text-white font-medium px-4 py-2 rounded-lg text-xs transition-all shadow-md active:scale-95 duration-150"
              >
                Excluir
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
