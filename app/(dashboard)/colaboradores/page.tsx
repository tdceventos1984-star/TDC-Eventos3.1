'use client';

import React, { useState } from 'react';
import { 
  Users, 
  Search, 
  Plus, 
  Trash2, 
  Edit2, 
  CheckCircle, 
  XCircle, 
  Activity, 
  Calendar, 
  Tag, 
  Heart,
  UserCheck,
  Award,
  Clock,
  Briefcase
} from 'lucide-react';
import { Modal } from '@/components/Modal';
import { useAppContext, Colaborador } from '@/contexts/AppContext';

export default function ColaboradoresPage() {
  const { 
    colaboradores, 
    addColaborador, 
    updateColaborador, 
    deleteColaborador,
    hasPermission 
  } = useAppContext();

  const [activeTab, setActiveTab] = useState<'lista' | 'equipes' | 'escalas' | 'historico'>('lista');
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingColab, setEditingColab] = useState<Colaborador | null>(null);

  // Form states
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [telefone, setTelefone] = useState('');
  const [funcao, setFuncao] = useState('');
  const [ministerio, setMinisterio] = useState('');
  const [status, setStatus] = useState<'ATIVO' | 'INATIVO'>('ATIVO');

  // Secondary interactive states
  const [teams, setTeams] = useState([
    { id: '1', nome: 'Banda de Louvor', lider: 'Fabiana Costa', integrantes: 6, status: 'ATIVO' },
    { id: '2', nome: 'Recepção e Portaria', lider: 'Carlos Oliveira', integrantes: 12, status: 'ATIVO' },
    { id: '3', nome: 'Mídia & Som', lider: 'Wallison Oliveira', integrantes: 4, status: 'ATIVO' },
    { id: '4', nome: 'Consolação e Apoio', lider: 'Geraldo Martins', integrantes: 15, status: 'INATIVO' },
  ]);

  const [schedules, setSchedules] = useState([
    { id: 's-1', evento: 'Culto de Domingo - Manhã', data: '2026-11-23', horario: '09:00', voluntario: 'Carlos Oliveira', equipe: 'Recepção', status: 'CONFIRMADO' },
    { id: 's-2', evento: 'Culto de Domingo - Noite', data: '2026-11-23', horario: '19:00', voluntario: 'Fabiana Costa', equipe: 'Louvor', status: 'PENDENTE' },
    { id: 's-3', evento: 'Encontro Conquistadores', data: '2026-12-12', horario: '14:00', voluntario: 'Carlos Oliveira', equipe: 'Equipe de Apoio', status: 'A_CONFIRMAR' },
  ]);

  const [history, setHistory] = useState([
    { id: 'h-1', voluntario: 'Carlos Oliveira', evento: 'Encontro com Deus', atividade: 'Porteiro e Check-in', data: '2026-11-15', status: 'COMPLETO' },
    { id: 'h-2', voluntario: 'Fabiana Costa', evento: 'Tarde de Oração', atividade: 'Ministração Louvor', data: '2026-11-10', status: 'COMPLETO' },
    { id: 'h-3', voluntario: 'Júnior Santos', evento: 'Reunião de Alinhamento', atividade: 'Operação de Imbric', data: '2026-10-25', status: 'FALTOU' },
  ]);

  const [newTeamName, setNewTeamName] = useState('');
  const [newTeamLeader, setNewTeamLeader] = useState('');
  const [isTeamModalOpen, setIsTeamModalOpen] = useState(false);

  const [newScheduleEvent, setNewScheduleEvent] = useState('');
  const [newScheduleVol, setNewScheduleVol] = useState('');
  const [newScheduleDate, setNewScheduleDate] = useState('');
  const [newScheduleTime, setNewScheduleTime] = useState('');
  const [newScheduleGroup, setNewScheduleGroup] = useState('');
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);

  // Check write permissions
  const canWrite = hasPermission ? hasPermission('colaboradores', 'criar') : true;
  const canEdit = hasPermission ? hasPermission('colaboradores', 'editar') : true;
  const canDelete = hasPermission ? hasPermission('colaboradores', 'excluir') : true;

  const handleOpenAdd = () => {
    setEditingColab(null);
    setNome('');
    setEmail('');
    setTelefone('');
    setFuncao('');
    setMinisterio('');
    setStatus('ATIVO');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (col: Colaborador) => {
    setEditingColab(col);
    setNome(col.nome);
    setEmail(col.email);
    setTelefone(col.telefone || '');
    setFuncao(col.funcao || '');
    setMinisterio(col.ministerio || '');
    setStatus(col.status);
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingColab) {
      updateColaborador(editingColab.id, { nome, email, telefone, funcao, ministerio, status });
    } else {
      addColaborador({ nome, email, telefone, funcao, ministerio, status });
    }
    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Tem certeza que deseja remover este colaborador?')) {
      deleteColaborador(id);
    }
  };

  const handleTeamSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTeamName.trim()) return;
    setTeams([...teams, {
      id: String(teams.length + 1),
      nome: newTeamName,
      lider: newTeamLeader || 'Sem Líder',
      integrantes: 1,
      status: 'ATIVO'
    }]);
    setNewTeamName('');
    setNewTeamLeader('');
    setIsTeamModalOpen(false);
  };

  const handleScheduleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newScheduleEvent.trim() || !newScheduleVol.trim()) return;
    setSchedules([...schedules, {
      id: `s-${schedules.length + 1}`,
      evento: newScheduleEvent,
      data: newScheduleDate || new Date().toISOString().split('T')[0],
      horario: newScheduleTime || '19:00',
      voluntario: newScheduleVol,
      equipe: newScheduleGroup || 'Geral',
      status: 'PENDENTE'
    }]);
    setNewScheduleEvent('');
    setNewScheduleVol('');
    setNewScheduleDate('');
    setNewScheduleTime('');
    setNewScheduleGroup('');
    setIsScheduleModalOpen(false);
  };

  const filteredColaboradores = colaboradores.filter(c => {
    const term = searchTerm.toLowerCase();
    return c.nome.toLowerCase().includes(term) || 
           c.email.toLowerCase().includes(term) ||
           (c.funcao && c.funcao.toLowerCase().includes(term)) ||
           (c.ministerio && c.ministerio.toLowerCase().includes(term));
  });

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-8" id="colaboradores_management_dashboard">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold font-headline mb-1 text-primary">Módulo Colaborador</h1>
          <p className="text-sm text-on-surface-variant">Gestão completa de equipes, escalas, voluntários ministeriais e históricos de participação.</p>
        </div>
        {activeTab === 'lista' && canWrite && (
          <button 
            onClick={handleOpenAdd} 
            className="bg-primary hover:bg-primary/95 text-on-primary font-bold px-4 py-2.5 rounded-lg flex items-center justify-center gap-2 transition-colors w-full md:w-auto text-sm"
          >
            <Plus className="w-4 h-4" />
            Adicionar Colaborador
          </button>
        )}
        {activeTab === 'equipes' && canWrite && (
          <button 
            onClick={() => setIsTeamModalOpen(true)} 
            className="bg-primary hover:bg-primary/95 text-on-primary font-bold px-4 py-2.5 rounded-lg flex items-center justify-center gap-2 transition-colors w-full md:w-auto text-sm"
          >
            <Plus className="w-4 h-4" />
            Nova Equipe
          </button>
        )}
        {activeTab === 'escalas' && canWrite && (
          <button 
            onClick={() => setIsScheduleModalOpen(true)} 
            className="bg-primary hover:bg-primary/95 text-on-primary font-bold px-4 py-2.5 rounded-lg flex items-center justify-center gap-2 transition-colors w-full md:w-auto text-sm"
          >
            <Plus className="w-4 h-4" />
            Agendar Escala
          </button>
        )}
      </div>

      {/* Tabs Menu */}
      <div className="flex border-b border-white/5 select-none overflow-x-auto hide-scrollbar">
        <button 
          onClick={() => setActiveTab('lista')} 
          className={`px-4 py-3 text-xs md:text-sm font-bold uppercase tracking-wider transition-all border-b-2 ${
            activeTab === 'lista' ? 'border-primary text-primary' : 'border-transparent text-on-surface-variant hover:text-white'
          }`}
        >
          Colaboradores
        </button>
        <button 
          onClick={() => setActiveTab('equipes')} 
          className={`px-4 py-3 text-xs md:text-sm font-bold uppercase tracking-wider transition-all border-b-2 ${
            activeTab === 'equipes' ? 'border-primary text-primary' : 'border-transparent text-on-surface-variant hover:text-white'
          }`}
        >
          Gestão de Equipes
        </button>
        <button 
          onClick={() => setActiveTab('escalas')} 
          className={`px-4 py-3 text-xs md:text-sm font-bold uppercase tracking-wider transition-all border-b-2 ${
            activeTab === 'escalas' ? 'border-primary text-primary' : 'border-transparent text-on-surface-variant hover:text-white'
          }`}
        >
          Escalas de Serviço
        </button>
        <button 
          onClick={() => setActiveTab('historico')} 
          className={`px-4 py-3 text-xs md:text-sm font-bold uppercase tracking-wider transition-all border-b-2 ${
            activeTab === 'historico' ? 'border-primary text-primary' : 'border-transparent text-on-surface-variant hover:text-white'
          }`}
        >
          Histórico
        </button>
      </div>

      {/* Grid Status Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-surface-container rounded-xl p-4 border border-white/5">
          <p className="font-mono text-[10px] text-on-surface-variant uppercase tracking-widest mb-1">Voluntários</p>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold font-headline text-white">{colaboradores.length}</span>
            <span className="text-[10px] font-mono font-bold text-green-400">Ativos</span>
          </div>
        </div>
        <div className="bg-surface-container rounded-xl p-4 border border-white/5">
          <p className="font-mono text-[10px] text-on-surface-variant uppercase tracking-widest mb-1">Equipes Ativas</p>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold font-headline text-white">{teams.filter(t => t.status === 'ATIVO').length}</span>
            <span className="text-[10px] text-on-surface-variant">núcleos</span>
          </div>
        </div>
        <div className="bg-surface-container rounded-xl p-4 border border-white/5">
          <p className="font-mono text-[10px] text-on-surface-variant uppercase tracking-widest mb-1">Schedules</p>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold font-headline text-white">{schedules.length}</span>
            <span className="text-[10px] font-mono text-yellow-500 font-bold uppercase">Escalas</span>
          </div>
        </div>
        <div className="bg-surface-container rounded-xl p-4 border border-white/5">
          <p className="font-mono text-[10px] text-on-surface-variant uppercase tracking-widest mb-1">Taxa de Presença</p>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold font-headline text-white">94%</span>
            <span className="text-[10px] text-green-400 font-bold font-mono">Excelência</span>
          </div>
        </div>
      </div>

      {/* Main Tab Render view */}
      {activeTab === 'lista' && (
        <div className="space-y-4">
          <div className="flex gap-2">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-on-surface-variant" />
              <input 
                type="text" 
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                placeholder="Buscar colaboradores por nome, ministério..." 
                className="w-full bg-surface-container border border-white/10 rounded-lg pl-10 pr-4 py-2 text-sm outline-none focus:border-primary transition-colors h-10"
              />
            </div>
          </div>

          <div className="bg-surface-container border border-white/5 rounded-xl overflow-x-auto hide-scrollbar">
            <table className="w-full text-left text-xs whitespace-nowrap">
              <thead className="bg-white/5 font-mono text-[10px] uppercase tracking-wider text-on-surface-variant">
                <tr>
                  <th className="px-4 md:px-6 py-4">Nome</th>
                  <th className="px-4 md:px-6 py-4">Email / Telefone</th>
                  <th className="px-4 md:px-6 py-4">Função Ministerial</th>
                  <th className="px-4 md:px-6 py-4">Ministério</th>
                  <th className="px-4 md:px-6 py-4">Status</th>
                  <th className="px-4 md:px-6 py-4 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredColaboradores.map((colab) => (
                  <tr key={colab.id} className="hover:bg-white/[0.01] transition-colors">
                    <td className="px-4 md:px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary font-mono">
                          {colab.nome.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-bold text-white text-sm">{colab.nome}</p>
                          <p className="text-[10px] text-on-surface-variant font-mono">ID: {colab.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 md:px-6 py-4 text-on-surface-variant">
                      <p className="font-medium text-white">{colab.email}</p>
                      <p className="text-[10px] font-mono mt-0.5">{colab.telefone || 'N/A'}</p>
                    </td>
                    <td className="px-4 md:px-6 py-4">
                      <span className="flex items-center gap-1.5 font-semibold text-white/90">
                        <Briefcase className="w-3.5 h-3.5 text-primary/70" />
                        {colab.funcao || 'Voluntário'}
                      </span>
                    </td>
                    <td className="px-4 md:px-6 py-4">
                      <span className="px-2.5 py-1 border border-white/10 bg-white/5 rounded-md text-[10px] font-bold text-white uppercase tracking-wider">
                        {colab.ministerio || 'Geral'}
                      </span>
                    </td>
                    <td className="px-4 md:px-6 py-4">
                      <button 
                        disabled={!canEdit}
                        onClick={() => updateColaborador(colab.id, { status: colab.status === 'ATIVO' ? 'INATIVO' : 'ATIVO' })}
                        className={`flex items-center gap-1 uppercase font-mono tracking-widest text-[9px] font-bold px-2 py-1 rounded-md border ${
                          colab.status === 'ATIVO' 
                            ? 'bg-green-500/10 border-green-500/30 text-green-400' 
                            : 'bg-error/10 border-error/30 text-error'
                        }`}
                      >
                        {colab.status === 'ATIVO' ? <CheckCircle className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                        <span>{colab.status}</span>
                      </button>
                    </td>
                    <td className="px-4 md:px-6 py-4 text-right space-x-3">
                      {canEdit && (
                        <button onClick={() => handleOpenEdit(colab)} className="text-primary hover:underline font-mono text-[10px] uppercase font-bold">
                          Editar
                        </button>
                      )}
                      {canDelete && (
                        <button onClick={() => handleDelete(colab.id)} className="text-error hover:underline font-mono text-[10px] uppercase font-bold">
                          Excluir
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {filteredColaboradores.length === 0 && (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-on-surface-variant">
                      Nenhum colaborador ministerial econtrado.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'equipes' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {teams.map((team) => (
            <div key={team.id} className="bg-surface-container rounded-xl p-5 border border-white/5 flex flex-col justify-between space-y-4">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-bold text-base text-white">{team.nome}</h3>
                  <p className="text-xs text-on-surface-variant mt-1.5">Líder: <b className="text-white">{team.lider}</b></p>
                </div>
                <span className={`px-2 py-0.5 border text-[9px] uppercase font-bold font-mono tracking-widest rounded-md ${
                  team.status === 'ATIVO' ? 'bg-primary/20 border-primary/30 text-primary' : 'bg-white/5 border-white/10 text-on-surface-variant'
                }`}>
                  {team.status}
                </span>
              </div>
              
              <div className="flex items-center justify-between border-t border-white/5 pt-4">
                <div className="flex items-center gap-1.5 text-xs text-on-surface-variant font-mono">
                  <Users className="w-4 h-4 text-primary" />
                  <span>{team.integrantes} voluntários ativos</span>
                </div>
                <button 
                  onClick={() => {
                    setTeams(teams.map(t => t.id === team.id ? { ...t, status: t.status === 'ATIVO' ? 'INATIVO' : 'ATIVO' } : t));
                  }} 
                  className="text-xs text-on-surface-variant hover:text-white font-mono uppercase font-bold"
                >
                  Alternar Status
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'escalas' && (
        <div className="bg-surface-container border border-white/5 rounded-xl overflow-hidden shadow-xl">
          <div className="p-5 border-b border-white/5 flex justify-between items-center bg-white/[0.01]">
            <h2 className="font-bold text-sm">Escalas Ativas de Voluntários</h2>
            <p className="text-xs text-on-surface-variant">Distribuição de escalas para os próximos eventos e cultos de domingo.</p>
          </div>
          <div className="overflow-x-auto hide-scrollbar">
            <table className="w-full text-left text-xs whitespace-nowrap">
              <thead className="bg-white/5 font-mono text-[10px] uppercase tracking-wider text-on-surface-variant">
                <tr>
                  <th className="px-5 py-4">Evento / Culto</th>
                  <th className="px-5 py-4">Data & Horário</th>
                  <th className="px-5 py-4">Voluntário Responsável</th>
                  <th className="px-5 py-4">Ministério / Área</th>
                  <th className="px-5 py-4">Status Confirmação</th>
                  <th className="px-5 py-4 text-right">Ação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {schedules.map((sch) => (
                  <tr key={sch.id} className="hover:bg-white/[0.01] transition-colors">
                    <td className="px-5 py-4">
                      <p className="font-bold text-white text-sm">{sch.evento}</p>
                    </td>
                    <td className="px-5 py-4 text-on-surface-variant">
                      <p className="font-semibold text-white">{sch.data}</p>
                      <p className="text-[10px] font-mono mt-0.5">{sch.horario}</p>
                    </td>
                    <td className="px-5 py-4 text-white font-bold">
                      {sch.voluntario}
                    </td>
                    <td className="px-5 py-4">
                      <span className="px-2.5 py-0.5 border border-white/10 bg-white/5 rounded-md text-[10px] font-bold text-on-surface-variant uppercase font-mono">
                        {sch.equipe}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`px-2 py-0.5 border rounded-md text-[9px] font-mono font-bold tracking-wider ${
                        sch.status === 'CONFIRMADO' ? 'bg-green-500/15 border-green-500/30 text-green-400' :
                        sch.status === 'PENDENTE' ? 'bg-yellow-500/15 border-yellow-500/30 text-yellow-400' :
                        'bg-white/5 border-white/15 text-white/50'
                      }`}>
                        {sch.status}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button 
                        onClick={() => {
                          setSchedules(schedules.map(s => s.id === sch.id ? { 
                            ...s, 
                            status: s.status === 'CONFIRMADO' ? 'PENDENTE' : 'CONFIRMADO' 
                          } : s));
                        }} 
                        className="text-primary hover:underline font-mono text-[10px] uppercase font-bold"
                      >
                        Mudar Status
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'historico' && (
        <div className="bg-surface-container border border-white/5 rounded-xl p-6 space-y-6">
          <div className="border-b border-white/5 pb-4">
            <h2 className="font-bold text-base text-white">Linha do Tempo de Voluntariado</h2>
            <p className="text-xs text-on-surface-variant mt-1">Status histórico de presenças e serviços executados pelos colaboradores.</p>
          </div>

          <div className="relative border-l border-white/10 pl-6 space-y-6 ml-3 py-2">
            {history.map((hist) => (
              <div key={hist.id} className="relative">
                {/* Dot */}
                <div className={`absolute -left-[31px] top-1.5 w-4.5 h-4.5 rounded-full border-4 border-surface ${
                  hist.status === 'COMPLETO' ? 'bg-green-500' : 'bg-error'
                }`} />
                
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-mono text-on-surface-variant">{hist.data}</span>
                    <span className={`px-2 py-0.5 rounded-md text-[8px] font-bold uppercase ${
                      hist.status === 'COMPLETO' ? 'bg-green-500/15 text-green-400' : 'bg-error/15 text-error'
                    }`}>
                      {hist.status}
                    </span>
                  </div>
                  <h4 className="font-bold text-sm text-white">
                    {hist.voluntario} atuou como <span className="text-primary">{hist.atividade}</span>
                  </h4>
                  <p className="text-xs text-on-surface-variant">
                    Evento associado: <span className="text-white/80 font-medium">{hist.evento}</span>
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Insert Collaborator modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingColab ? "Editar Colaborador" : "Novo Colaborador"}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-1">Nome Completo</label>
            <input 
              required
              type="text" 
              value={nome}
              onChange={e => setNome(e.target.value)}
              className="w-full bg-surface-container-high border border-white/10 rounded-lg px-4 py-2.5 text-white outline-none focus:border-primary transition-colors text-sm"
              placeholder="Ex: Carlos Santana"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-1">E-mail</label>
              <input 
                required
                type="email" 
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full bg-surface-container-high border border-white/10 rounded-lg px-4 py-2.5 text-white outline-none focus:border-primary transition-colors text-sm"
                placeholder="Ex: carlos@igreja.com"
              />
            </div>
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-1">Telefone (Opcional)</label>
              <input 
                type="text" 
                value={telefone}
                onChange={e => setTelefone(e.target.value)}
                className="w-full bg-surface-container-high border border-white/10 rounded-lg px-4 py-2.5 text-white outline-none focus:border-primary transition-colors text-sm"
                placeholder="Ex: (11) 98888-7777"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-1">Função Ministerial</label>
              <input 
                type="text" 
                value={funcao}
                onChange={e => setFuncao(e.target.value)}
                className="w-full bg-surface-container-high border border-white/10 rounded-lg px-4 py-2.5 text-white outline-none focus:border-primary transition-colors text-sm"
                placeholder="Ex: Líder de Som / Apoio"
              />
            </div>
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-1">Ministério</label>
              <input 
                type="text" 
                value={ministerio}
                onChange={e => setMinisterio(e.target.value)}
                className="w-full bg-surface-container-high border border-white/10 rounded-lg px-4 py-2.5 text-white outline-none focus:border-primary transition-colors text-sm"
                placeholder="Ex: Mídia, Recepção"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-1">Status Inicial</label>
            <select
              value={status}
              onChange={e => setStatus(e.target.value as 'ATIVO' | 'INATIVO')}
              className="w-full bg-surface-container-high border border-white/10 rounded-lg px-4 py-2.5 text-white outline-none focus:border-primary transition-colors text-sm"
            >
              <option value="ATIVO" className="bg-surface-container">ATIVO</option>
              <option value="INATIVO" className="bg-surface-container">INATIVO</option>
            </select>
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-white/5">
            <button 
              type="button" 
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 rounded-lg text-sm font-bold text-on-surface-variant hover:bg-white/5 transition-colors"
            >
              Cancelar
            </button>
            <button 
              type="submit"
              className="px-6 py-2 bg-primary text-on-primary rounded-lg text-sm font-bold hover:bg-primary/95 transition-colors"
            >
              {editingColab ? "Salvar Alterações" : "Cadastrar Colaborador"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Insert Team modal */}
      <Modal isOpen={isTeamModalOpen} onClose={() => setIsTeamModalOpen(false)} title="Nova Equipe Ministerial">
        <form onSubmit={handleTeamSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-1">Nome da Equipe</label>
            <input 
              required
              type="text" 
              value={newTeamName}
              onChange={e => setNewTeamName(e.target.value)}
              className="w-full bg-surface-container-high border border-white/10 rounded-lg px-4 py-2.5 text-white outline-none focus:border-primary transition-colors text-sm"
              placeholder="Ex: Banda Louvor Luz"
            />
          </div>
          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-1">Líder Designado / Responsável</label>
            <input 
              type="text" 
              value={newTeamLeader}
              onChange={e => setNewTeamLeader(e.target.value)}
              className="w-full bg-surface-container-high border border-white/10 rounded-lg px-4 py-2.5 text-white outline-none focus:border-primary transition-colors text-sm"
              placeholder="Ex: Fabiana Costa"
            />
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-white/5">
            <button 
              type="button" 
              onClick={() => setIsTeamModalOpen(false)}
              className="px-4 py-2 rounded-lg text-sm font-bold text-on-surface-variant hover:bg-white/5 transition-colors"
            >
              Cancelar
            </button>
            <button 
              type="submit"
              className="px-6 py-2 bg-primary text-on-primary rounded-lg text-sm font-bold hover:bg-primary/95 transition-colors"
            >
              Criar Equipe
            </button>
          </div>
        </form>
      </Modal>

      {/* Insert Schedule modal */}
      <Modal isOpen={isScheduleModalOpen} onClose={() => setIsScheduleModalOpen(false)} title="Novo Agendamento de Escala">
        <form onSubmit={handleScheduleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-1">Nome do Culto / Evento</label>
            <input 
              required
              type="text" 
              value={newScheduleEvent}
              onChange={e => setNewScheduleEvent(e.target.value)}
              className="w-full bg-surface-container-high border border-white/10 rounded-lg px-4 py-2.5 text-white outline-none focus:border-primary transition-colors text-sm"
              placeholder="Ex: Culto da Vitória"
            />
          </div>
          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-1">Nome do Voluntário</label>
            <input 
              required
              type="text" 
              value={newScheduleVol}
              onChange={e => setNewScheduleVol(e.target.value)}
              className="w-full bg-surface-container-high border border-white/10 rounded-lg px-4 py-2.5 text-white outline-none focus:border-primary transition-colors text-sm"
              placeholder="Ex: Carlos Oliveira"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-1">Data</label>
              <input 
                type="date" 
                value={newScheduleDate}
                onChange={e => setNewScheduleDate(e.target.value)}
                className="w-full bg-surface-container-high border border-white/10 rounded-lg px-4 py-2.5 text-white outline-none focus:border-primary transition-colors text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-1">Horário</label>
              <input 
                type="text" 
                value={newScheduleTime}
                onChange={e => setNewScheduleTime(e.target.value)}
                className="w-full bg-surface-container-high border border-white/10 rounded-lg px-4 py-2.5 text-white outline-none focus:border-primary transition-colors text-sm"
                placeholder="Ex: 19:30"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-1">Área / Ministério</label>
            <input 
              type="text" 
              value={newScheduleGroup}
              onChange={e => setNewScheduleGroup(e.target.value)}
              className="w-full bg-surface-container-high border border-white/10 rounded-lg px-4 py-2.5 text-white outline-none focus:border-primary transition-colors text-sm"
              placeholder="Ex: Recepção"
            />
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-white/5">
            <button 
              type="button" 
              onClick={() => setIsScheduleModalOpen(false)}
              className="px-4 py-2 rounded-lg text-sm font-bold text-on-surface-variant hover:bg-white/5 transition-colors"
            >
              Cancelar
            </button>
            <button 
              type="submit"
              className="px-6 py-2 bg-primary text-on-primary rounded-lg text-sm font-bold hover:bg-primary/95 transition-colors"
            >
              Criar Agendamento
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
