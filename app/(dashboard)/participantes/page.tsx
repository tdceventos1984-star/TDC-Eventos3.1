'use client';

import { useAppContext, User, UserProfile, EntityStatus, Evento, Inscricao } from "@/contexts/AppContext";
import { Search, Plus, Filter, User as UserIcon, CheckCircle, ShieldAlert, Crown, Network, Home, Calendar, CreditCard, Edit, Trash2, Loader2 } from "lucide-react";
import { useState } from "react";
import { Modal } from "@/components/Modal";
import { useConfirm } from "@/hooks/useConfirm";
import { formatCEP, queryViaCEP } from "@/lib/cep";

export default function UsuariosPage() {
  const { users, lideres, descendencias, celulas, eventos, inscricoes, addUser, updateUser, deleteUser } = useAppContext();
  const { confirm, ConfirmationDialog } = useConfirm();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isFichaOpen, setIsFichaOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [viewingUser, setViewingUser] = useState<User | null>(null);
  const [isSearchingCEP, setIsSearchingCEP] = useState(false);
  const [cepError, setCepError] = useState("");

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    document: '',
    profile: 'MEMBRO' as UserProfile,
    status: 'ATIVO' as EntityStatus,
    onlineStatus: 'OFFLINE' as 'OFFLINE' | 'ONLINE' | 'AUSENTE' | 'OCUPADO',
    descendenciaId: '',
    liderPrincipalId: '',
    leaderId: '',
    celulaId: '',
    cep: '',
    rua: '',
    numero: '',
    complemento: '',
    bairro: '',
    cidade: '',
    estado: ''
  });

  const handleOpenNew = () => {
    setEditingUser(null);
    setFormData({ 
      name: '', email: '', phone: '', document: '', profile: 'MEMBRO', status: 'ATIVO', onlineStatus: 'OFFLINE', descendenciaId: '', liderPrincipalId: '', leaderId: '', celulaId: '',
      cep: '', rua: '', numero: '', complemento: '', bairro: '', cidade: '', estado: ''
    });
    setCepError("");
    setIsModalOpen(true);
  };

  const handleOpenEdit = (user: User) => {
    setEditingUser(user);
    setFormData({ 
      name: user.name, 
      email: user.email, 
      phone: user.phone, 
      document: user.document || '',
      profile: user.profile, 
      status: user.status,
      onlineStatus: user.onlineStatus || 'OFFLINE',
      descendenciaId: user.descendenciaId || '',
      liderPrincipalId: user.liderPrincipalId || '',
      leaderId: user.leaderId || '',
      celulaId: user.celulaId || '',
      cep: user.cep || '',
      rua: user.rua || '',
      numero: user.numero || '',
      complemento: user.complemento || '',
      bairro: user.bairro || '',
      cidade: user.cidade || '',
      estado: user.estado || ''
    });
    setCepError("");
    setIsModalOpen(true);
  };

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
    setCepError("");
    try {
      const data = await queryViaCEP(cepCode);
      setFormData(prev => ({
        ...prev,
        rua: data.logradouro || '',
        bairro: data.bairro || '',
        cidade: data.localidade || '',
        estado: data.uf || '',
        complemento: data.complemento || prev.complemento
      }));
    } catch (err: any) {
      console.warn("Erro ao buscar CEP: ", err);
      setCepError(err.message || "Erro ao buscar CEP");
    } finally {
      setIsSearchingCEP(false);
    }
  };

  const handleOpenFicha = (user: User) => {
    setViewingUser(user);
    setIsFichaOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingUser) {
      updateUser(editingUser.id, formData);
    } else {
      addUser(formData);
    }
    setIsModalOpen(false);
  };

  // Helper functions for Ficha Única
  const getUserLeaderName = (userId: string) => {
    const user = users.find(u => u.id === userId);
    if (!user?.leaderId) return 'Sem Líder';
    const leaderUser = users.find(u => u.id === user.leaderId);
    return leaderUser ? leaderUser.name : 'Desconhecido';
  };

  const getUserDescendenciaName = (userId: string) => {
    const user = users.find(u => u.id === userId);
    if (!user?.leaderId) return 'Sem Descendência';
    const liderObj = lideres.find(l => l.userId === user.leaderId);
    if (!liderObj) return 'Desconhecido';
    const desc = descendencias.find(d => d.id === liderObj.descendenciaId);
    return desc ? desc.name : 'N/A';
  };

  const getUserCelulaName = (userId: string) => {
    const user = users.find(u => u.id === userId);
    if (!user?.celulaId) return 'Sem Célula';
    const celula = celulas.find(c => c.id === user.celulaId);
    return celula ? celula.name : 'N/A';
  };

  const getUserInscricoes = (userId: string) => {
    return inscricoes.filter(i => i.userId === userId).map(insc => {
      const evento = eventos.find(e => e.id === insc.eventoId);
      return {
        ...insc,
        eventoData: evento
      };
    });
  };

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto space-y-6">
      
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-2xl font-bold text-on-surface">Participantes</h1>
          <p className="text-sm text-on-surface-variant mt-1">Gestão centralizada de membros, inscrições e pagamentos.</p>
        </div>
        
        <button onClick={handleOpenNew} className="flex items-center justify-center gap-2 px-4 py-2 bg-primary text-on-primary rounded-lg font-bold text-sm hover:bg-primary/90 transition-colors w-full md:w-auto">
          <Plus className="w-4 h-4" />
          <span>Novo Participante</span>
        </button>
      </div>

      <div className="flex gap-2 mb-6">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-on-surface-variant" />
          <input 
            type="text" 
            placeholder="Buscar por nome ou e-mail..." 
            className="w-full bg-surface-container border border-white/10 rounded-lg pl-10 pr-4 py-2 text-sm outline-none focus:border-primary transition-colors h-10"
          />
        </div>
        <button className="h-10 px-4 flex items-center justify-center gap-2 bg-surface-container border border-white/10 rounded-lg text-sm font-medium hover:bg-white/5 transition-colors">
          <Filter className="w-4 h-4" />
          <span className="hidden md:inline">Filtros</span>
        </button>
      </div>

      <div className="bg-surface-container border border-white/5 rounded-xl overflow-x-auto hide-scrollbar">
        <table className="w-full text-left text-sm whitespace-nowrap">
          <thead className="bg-white/5 font-mono text-[10px] uppercase tracking-wider text-on-surface-variant">
            <tr>
              <th className="px-4 md:px-6 py-4 font-medium">Nome</th>
              <th className="px-4 md:px-6 py-4 font-medium hidden sm:table-cell">RG/CPF/RNM</th>
              <th className="px-4 md:px-6 py-4 font-medium">WhatsApp</th>
              <th className="px-4 md:px-6 py-4 font-medium hidden lg:table-cell">Email</th>
              <th className="px-4 md:px-6 py-4 font-medium hidden md:table-cell">Líder</th>
              <th className="px-4 md:px-6 py-4 font-medium hidden md:table-cell">Descendência</th>
              <th className="px-4 md:px-6 py-4 font-medium text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {users.map((user, i) => (
              <tr key={user.id} className="hover:bg-white/[0.02] transition-colors">
                <td className="px-4 md:px-6 py-4">
                  <div className="flex items-center gap-3">
                     <div className="w-8 h-8 rounded-full bg-surface-container-high flex items-center justify-center border border-white/10 shrink-0">
                       <UserIcon className="w-4 h-4 text-primary" />
                     </div>
                     <button onClick={() => handleOpenFicha(user)} className="font-bold text-white max-w-[120px] md:max-w-[200px] truncate hover:text-primary transition-colors text-left">
                       {user.name}
                     </button>
                  </div>
                </td>
                <td className="px-4 md:px-6 py-4 hidden sm:table-cell text-on-surface-variant font-mono text-[11px]">
                  {user.document || 'N/A'}
                </td>
                <td className="px-4 md:px-6 py-4 font-mono text-[11px] text-green-400 font-bold">
                  {user.phone || 'N/A'}
                </td>
                <td className="px-4 md:px-6 py-4 hidden lg:table-cell text-on-surface-variant text-[11px]">
                  {user.email || 'N/A'}
                </td>
                <td className="px-4 md:px-6 py-4 hidden md:table-cell">
                  <span className="px-2 py-1 bg-white/5 border border-white/10 rounded-md text-[10px] uppercase font-bold text-white">
                    {getUserLeaderName(user.id)}
                  </span>
                </td>
                <td className="px-4 md:px-6 py-4 hidden md:table-cell">
                  <span className="px-2 py-1 bg-primary/10 border border-primary/20 rounded-md text-[10px] font-bold tracking-widest uppercase text-primary">
                    {getUserDescendenciaName(user.id)}
                  </span>
                </td>
                <td className="px-4 md:px-6 py-4 text-right space-x-3">
                  <button onClick={() => handleOpenEdit(user)} className="text-primary hover:underline text-[10px] md:text-xs font-bold font-mono tracking-widest uppercase">
                    Editar
                  </button>
                  <button 
                    onClick={async () => { 
                      const isConfirmed = await confirm({
                        title: 'Excluir Participante',
                        message: `Tem certeza que deseja excluir o participante ${user.name}? Esta ação não pode ser desfeita.`,
                        confirmLabel: 'Sim, excluir'
                      });
                      if(isConfirmed) deleteUser(user.id); 
                    }} 
                    className="text-error hover:underline text-[10px] md:text-xs font-bold font-mono tracking-widest uppercase"
                  >
                    Excluir
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {users.length === 0 && (
          <div className="p-8 text-center text-on-surface-variant">
            Nenhum usuário encontrado.
          </div>
        )}
      </div>

      <ConfirmationDialog />

      {/* FICHA ÚNICA DO PARTICIPANTE */}
      <Modal isOpen={isFichaOpen} onClose={() => setIsFichaOpen(false)} hideHeader>
        {viewingUser && (
          <div className="space-y-6 pb-4">
             {/* Header Section */}
             <div className="flex flex-col items-center justify-center -m-4 mb-4 p-6 bg-surface-container-high rounded-t-2xl border-b border-white/10 relative overflow-hidden">
               <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary via-[#f8b700] to-[#cca01d]"></div>
               <div className="w-20 h-20 rounded-full bg-surface border-4 border-primary/20 flex items-center justify-center mb-3">
                 <UserIcon className="w-10 h-10 text-primary" />
               </div>
               <h2 className="text-xl font-bold font-headline text-white text-center">{viewingUser.name}</h2>
               <div className="flex items-center gap-2 mt-1">
                 <span className="text-[10px] font-mono tracking-widest uppercase text-primary border border-primary/20 bg-primary/10 px-2 py-0.5 rounded-full">{viewingUser.profile}</span>
                 <span className={`text-[10px] font-mono tracking-widest uppercase border px-2 py-0.5 rounded-full ${viewingUser.status === 'ATIVO' ? 'border-green-500/20 text-green-400 bg-green-500/10' : 'border-white/10 text-on-surface-variant bg-white/5'}`}>{viewingUser.status}</span>
               </div>
             </div>

             {/* Personal Details Row */}
             <div className="grid grid-cols-2 gap-4">
                <div className="bg-white/5 border border-white/10 p-3 rounded-xl flex flex-col gap-1">
                  <span className="text-[10px] tracking-widest uppercase font-mono text-on-surface-variant">WhatsApp</span>
                  <span className="text-xs font-bold text-white font-mono">{viewingUser.phone || 'N/A'}</span>
                </div>
                <div className="bg-white/5 border border-white/10 p-3 rounded-xl flex flex-col gap-1">
                  <span className="text-[10px] tracking-widest uppercase font-mono text-on-surface-variant">Documento</span>
                  <span className="text-xs font-bold text-white font-mono">{viewingUser.document || 'N/A'}</span>
                </div>
                <div className="bg-white/5 border border-white/10 p-3 rounded-xl flex flex-col gap-1 col-span-2">
                  <span className="text-[10px] tracking-widest uppercase font-mono text-on-surface-variant">E-Mail</span>
                  <span className="text-xs font-bold text-white">{viewingUser.email || 'N/A'}</span>
                </div>
             </div>

             {/* Ministerial Structure */}
             <div>
                <h3 className="text-xs font-bold tracking-widest font-mono uppercase text-primary mb-3">Estrutura Ministerial</h3>
                <div className="space-y-2">
                  <div className="flex items-center gap-3 bg-surface p-3 rounded-lg border border-white/5">
                    <div className="p-2 rounded-md bg-white/5"><Crown className="w-4 h-4 text-primary" /></div>
                    <div className="flex flex-col">
                      <span className="text-[10px] uppercase tracking-widest text-on-surface-variant">Líder Responsável</span>
                      <span className="text-sm font-bold text-white">{getUserLeaderName(viewingUser.id)}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 bg-surface p-3 rounded-lg border border-white/5">
                    <div className="p-2 rounded-md bg-white/5"><Network className="w-4 h-4 text-blue-400" /></div>
                    <div className="flex flex-col">
                      <span className="text-[10px] uppercase tracking-widest text-on-surface-variant">Descendência</span>
                      <span className="text-sm font-bold text-white">{getUserDescendenciaName(viewingUser.id)}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 bg-surface p-3 rounded-lg border border-white/5">
                    <div className="p-2 rounded-md bg-white/5"><Home className="w-4 h-4 text-orange-400" /></div>
                    <div className="flex flex-col">
                      <span className="text-[10px] uppercase tracking-widest text-on-surface-variant">Célula</span>
                      <span className="text-sm font-bold text-white">{getUserCelulaName(viewingUser.id)}</span>
                    </div>
                  </div>
                </div>
             </div>

             {/* Events History */}
             <div>
                <h3 className="text-xs font-bold tracking-widest font-mono uppercase text-primary mb-3 flex items-center justify-between">
                  Histórico de Eventos
                  <span className="bg-primary/20 text-primary px-2 py-0.5 rounded-full">{getUserInscricoes(viewingUser.id).length}</span>
                </h3>
                <div className="space-y-3">
                  {getUserInscricoes(viewingUser.id).length === 0 ? (
                    <div className="text-xs text-on-surface-variant italic text-center p-4 bg-surface border border-white/5 rounded-lg">Nenhum evento registrado.</div>
                  ) : (
                    getUserInscricoes(viewingUser.id).map(insc => (
                      <div key={insc.id} className="bg-surface border border-white/5 rounded-lg p-3 flex justify-between items-center group hover:border-primary/50 transition-colors">
                        <div className="flex flex-col gap-1 outline-none">
                          <span className="text-sm font-bold text-white font-headline group-hover:text-primary transition-colors">{insc.eventoData?.name || 'Evento Removido'}</span>
                          <span className="text-[10px] text-on-surface-variant flex items-center gap-1"><Calendar className="w-3 h-3" /> {insc.eventoData?.date || 'N/A'}</span>
                        </div>
                        <div className="flex flex-col items-end gap-1">
                          <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-sm border ${insc.statusPagamento === 'COMPLETO' ? 'border-green-500/20 text-green-400 bg-green-500/10' : insc.statusPagamento === 'PENDENTE' ? 'border-error/20 text-error bg-error/10' : insc.statusPagamento === 'ISENTO' ? 'border-blue-500/20 text-blue-400 bg-blue-500/10' : 'border-orange-500/20 text-orange-400 bg-orange-500/10'}`}>{insc.statusPagamento}</span>
                          {insc.valorPago > 0 && <span className="text-[10px] font-mono text-green-400 flex items-center gap-1"><CreditCard className="w-3 h-3" /> R$ {insc.valorPago.toFixed(2)}</span>}
                        </div>
                      </div>
                    ))
                  )}
                </div>
             </div>

             <div className="pt-2">
                <button onClick={() => { setIsFichaOpen(false); handleOpenEdit(viewingUser); }} className="w-full flex items-center justify-center gap-2 bg-white/5 border border-white/10 hover:bg-white/10 text-white text-sm font-bold py-3 rounded-xl transition-colors">
                  <Edit className="w-4 h-4" /> Editar Participante
                </button>
             </div>
          </div>
        )}
      </Modal>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingUser ? "Editar Participante" : "Novo Participante"}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-1">Nome Completo</label>
            <input 
              required
              type="text" 
              value={formData.name}
              onChange={e => setFormData({ ...formData, name: e.target.value })}
              className="w-full bg-surface-container-high border border-white/10 rounded-lg px-4 py-2 text-sm outline-none focus:border-primary transition-colors"
            />
          </div>
          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-1">E-mail</label>
            <input 
              required
              type="email" 
              value={formData.email}
              onChange={e => setFormData({ ...formData, email: e.target.value })}
              className="w-full bg-surface-container-high border border-white/10 rounded-lg px-4 py-2 text-sm outline-none focus:border-primary transition-colors"
            />
          </div>
          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-1">Telefone</label>
            <input 
              required
              type="text" 
              value={formData.phone}
              onChange={e => setFormData({ ...formData, phone: e.target.value })}
              className="w-full bg-surface-container-high border border-white/10 rounded-lg px-4 py-2 text-sm outline-none focus:border-primary transition-colors"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-1">Perfil</label>
              <select 
                value={formData.profile}
                onChange={e => setFormData({ ...formData, profile: e.target.value as UserProfile })}
                className="w-full bg-surface-container-high border border-white/10 rounded-lg px-4 py-2 text-sm outline-none focus:border-primary transition-colors appearance-none"
              >
                <option value="PASTOR">Pastor</option>
                <option value="ADMINISTRADOR">Administrador</option>
                <option value="LIDER">Líder</option>
                <option value="DISCIPULO">Discípulo</option>
                <option value="MEMBRO">Membro</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-1">Status</label>
              <select 
                value={formData.status}
                onChange={e => setFormData({ ...formData, status: e.target.value as EntityStatus })}
                className="w-full bg-surface-container-high border border-white/10 rounded-lg px-4 py-2 text-sm outline-none focus:border-primary transition-colors appearance-none"
              >
                <option value="ATIVO">Ativo</option>
                <option value="INATIVO">Inativo</option>
                <option value="SUSPENSO">Suspenso</option>
                <option value="EM_FORMACAO">Em Formação</option>
              </select>
            </div>
            <div className="col-span-2 border-t border-white/5 pt-4 mt-2">
              <h3 className="text-xs font-bold font-mono tracking-widest uppercase text-primary mb-3">Vínculo Ministerial</h3>
            </div>
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-1">Descendência</label>
              <select 
                value={formData.descendenciaId}
                onChange={e => {
                  const newDescId = e.target.value;
                  const desc = descendencias.find(d => d.id === newDescId);
                  setFormData({ 
                    ...formData, 
                    descendenciaId: newDescId, 
                    liderPrincipalId: desc?.principalLeaderId || '' 
                  })
                }}
                className="w-full bg-surface-container-high border border-white/10 rounded-lg px-4 py-2 text-sm outline-none focus:border-primary transition-colors appearance-none"
              >
                <option value="">Selecione...</option>
                {descendencias.map(d => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-1">Líder Direto</label>
              <select 
                value={formData.leaderId}
                onChange={e => setFormData({ ...formData, leaderId: e.target.value })}
                className="w-full bg-surface-container-high border border-white/10 rounded-lg px-4 py-2 text-sm outline-none focus:border-primary transition-colors appearance-none"
              >
                <option value="">Selecione...</option>
                {lideres.filter(l => l.descendenciaId === formData.descendenciaId).map(l => {
                  const userLider = users.find(u => u.id === l.userId);
                  return <option key={l.id} value={l.id}>{userLider?.name}</option>;
                })}
              </select>
            </div>
            <div className="col-span-2">
              <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-1">Célula</label>
              <select 
                value={formData.celulaId}
                onChange={e => setFormData({ ...formData, celulaId: e.target.value })}
                className="w-full bg-surface-container-high border border-white/10 rounded-lg px-4 py-2 text-sm outline-none focus:border-primary transition-colors appearance-none"
              >
                <option value="">Selecione...</option>
                {celulas.filter(c => c.descendenciaId === formData.descendenciaId).map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            {/* CEP & Address Section */}
            <div className="col-span-2 border-t border-white/5 pt-4 mt-2">
              <h3 className="text-xs font-bold font-mono tracking-widest uppercase text-primary mb-3">Endereço Residencial</h3>
            </div>

            <div className="col-span-2">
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
                  className={`w-full bg-surface-container-high border rounded-lg px-4 py-2 text-sm outline-none transition-colors border-white/10 focus:border-primary`}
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
              {cepError && <p className="text-red-400 text-xs mt-1 font-mono">{cepError}</p>}
            </div>

            <div className="col-span-2">
              <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-1">Rua</label>
              <input 
                type="text" 
                value={formData.rua}
                onChange={e => setFormData({ ...formData, rua: e.target.value })}
                className="w-full bg-surface-container-high border border-white/10 rounded-lg px-4 py-2 text-sm outline-none focus:border-primary transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-1">Número</label>
              <input 
                type="text" 
                value={formData.numero}
                placeholder="Ex: 123"
                onChange={e => setFormData({ ...formData, numero: e.target.value })}
                className="w-full bg-surface-container-high border border-white/10 rounded-lg px-4 py-2 text-sm outline-none focus:border-primary transition-colors"
              />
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

            <div className="col-span-2 grid grid-cols-3 gap-4">
              <div className="col-span-1">
                <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-1">Bairro</label>
                <input 
                  type="text" 
                  value={formData.bairro}
                  onChange={e => setFormData({ ...formData, bairro: e.target.value })}
                  className="w-full bg-surface-container-high border border-white/10 rounded-lg px-4 py-2 text-sm outline-none focus:border-primary transition-colors"
                />
              </div>
              <div className="col-span-1">
                <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-1">Cidade</label>
                <input 
                  type="text" 
                  value={formData.cidade}
                  onChange={e => setFormData({ ...formData, cidade: e.target.value })}
                  className="w-full bg-surface-container-high border border-white/10 rounded-lg px-4 py-2 text-sm outline-none focus:border-primary transition-colors"
                />
              </div>
              <div className="col-span-1">
                <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-1">Estado</label>
                <input 
                  type="text" 
                  value={formData.estado}
                  placeholder="Ex: SP"
                  maxLength={2}
                  onChange={e => setFormData({ ...formData, estado: e.target.value.toUpperCase() })}
                  className="w-full bg-surface-container-high border border-white/10 rounded-lg px-4 py-2 text-sm outline-none focus:border-primary transition-colors"
                />
              </div>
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
