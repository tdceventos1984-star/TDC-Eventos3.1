'use client';

import { useAppContext, Discipulo, EntityStatus } from "@/contexts/AppContext";
import { Plus, UserPlus, CheckCircle, Clock } from "lucide-react";
import { useState } from "react";
import { Modal } from "@/components/Modal";
import { useConfirm } from "@/hooks/useConfirm";

export default function DiscipuladoPage() {
  const { discipulos, users, lideres, addDiscipulo, updateDiscipulo, deleteDiscipulo } = useAppContext();
  const { confirm, ConfirmationDialog } = useConfirm();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDiscipulo, setEditingDiscipulo] = useState<Discipulo | null>(null);

  const [formData, setFormData] = useState({
    userId: '',
    leaderId: '',
    status: 'EM_FORMACAO' as EntityStatus,
  });

  const getLeaderName = (leaderId: string) => {
    const leaderConfig = lideres.find(l => l.id === leaderId);
    if (!leaderConfig) return '-';
    const user = users.find(u => u.id === leaderConfig.userId);
    return user ? user.name : '-';
  };

  const handleOpenNew = () => {
    setEditingDiscipulo(null);
    setFormData({ userId: '', leaderId: '', status: 'EM_FORMACAO' });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (discipulo: Discipulo) => {
    setEditingDiscipulo(discipulo);
    setFormData({ userId: discipulo.userId, leaderId: discipulo.leaderId, status: discipulo.status });
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingDiscipulo) {
      updateDiscipulo(editingDiscipulo.id, formData);
    } else {
      addDiscipulo(formData);
    }
    setIsModalOpen(false);
  };

  const potentialUsers = users.filter(u => u.profile === 'MEMBRO' || u.profile === 'DISCIPULO' || u.profile === 'LIDER' || u.profile === 'PASTOR');

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto space-y-6">
      
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-2xl font-bold text-on-surface">Discipulado</h1>
          <p className="text-sm text-on-surface-variant mt-1">Acompanhe a formação e vínculo dos discípulos.</p>
        </div>
        
        <button onClick={handleOpenNew} className="flex items-center justify-center gap-2 px-4 py-2 bg-primary text-on-primary rounded-lg font-bold text-sm hover:bg-primary/90 transition-colors w-full md:w-auto">
          <Plus className="w-4 h-4" />
          <span>Vincular Discípulo</span>
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-6">
         <div className="p-3 md:p-4 bg-surface-container rounded-xl border border-white/5">
            <span className="font-mono text-[9px] md:text-[10px] text-on-surface-variant uppercase tracking-widest">Total</span>
            <p className="font-headline text-xl md:text-2xl font-bold mt-1 pr-4">{discipulos.length}</p>
         </div>
         <div className="p-3 md:p-4 bg-surface-container rounded-xl border border-white/5">
            <span className="font-mono text-[9px] md:text-[10px] text-on-surface-variant uppercase tracking-widest">Ativos</span>
            <p className="font-headline text-xl md:text-2xl font-bold mt-1 text-green-400">{discipulos.filter(d => d.status === 'ATIVO').length}</p>
         </div>
         <div className="p-3 md:p-4 bg-surface-container rounded-xl border border-white/5">
            <span className="font-mono text-[9px] md:text-[10px] text-on-surface-variant uppercase tracking-widest">Em Formação</span>
            <p className="font-headline text-xl md:text-2xl font-bold mt-1 text-blue-400">{discipulos.filter(d => d.status === 'EM_FORMACAO').length}</p>
         </div>
      </div>

      <div className="bg-surface-container border border-white/5 rounded-xl overflow-x-auto hide-scrollbar">
        <table className="w-full text-left text-sm whitespace-nowrap">
          <thead className="bg-white/5 font-mono text-[10px] uppercase tracking-wider text-on-surface-variant">
            <tr>
              <th className="px-4 md:px-6 py-4 font-medium">Discípulo</th>
              <th className="px-4 md:px-6 py-4 font-medium">Líder Atual</th>
              <th className="px-4 md:px-6 py-4 font-medium">Status</th>
              <th className="px-4 md:px-6 py-4 font-medium text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {discipulos.map(disc => {
              const user = users.find(u => u.id === disc.userId);
              
              return (
                <tr key={disc.id} className="hover:bg-white/[0.02] transition-colors">
                  <td className="px-4 md:px-6 py-4">
                    <div className="flex items-center gap-2 md:gap-3">
                      <div className="w-8 h-8 rounded-full bg-blue-500/10 flex items-center justify-center border border-white/10 shrink-0">
                        <UserPlus className="w-4 h-4 text-blue-400" />
                      </div>
                      <p className="font-bold text-on-surface truncate max-w-[120px] md:max-w-[200px]">{user?.name}</p>
                    </div>
                  </td>
                  <td className="px-4 md:px-6 py-4">
                    <span className="text-on-surface-variant">{getLeaderName(disc.leaderId)}</span>
                  </td>
                  <td className="px-4 md:px-6 py-4">
                    {disc.status === 'EM_FORMACAO' ? (
                      <div className="flex items-center gap-1.5 text-[10px] md:text-[11px] font-bold uppercase tracking-wide text-blue-400">
                        <Clock className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Em Formação</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5 text-[10px] md:text-[11px] font-bold uppercase tracking-wide text-green-400">
                        <CheckCircle className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Ativo</span>
                      </div>
                    )}
                  </td>
                  <td className="px-4 md:px-6 py-4 text-right space-x-3">
                    <button onClick={() => handleOpenEdit(disc)} className="text-primary hover:underline text-[10px] md:text-xs font-bold font-mono tracking-widest uppercase">
                      Editar
                    </button>
                    <button onClick={async () => {
                      const isConfirmed = await confirm({
                        title: 'Excluir Discípulo',
                        message: 'Tem certeza que deseja excluir este discípulo? Esta ação não pode ser desfeita.',
                        confirmLabel: 'Sim, excluir'
                      });
                      if(isConfirmed) deleteDiscipulo(disc.id);
                    }} className="text-error hover:underline text-[10px] md:text-xs font-bold font-mono tracking-widest uppercase">
                      Excluir
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {discipulos.length === 0 && (
          <div className="p-8 text-center text-on-surface-variant">
            Nenhum discípulo encontrado.
          </div>
        )}
      </div>

      <ConfirmationDialog />

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingDiscipulo ? "Editar Discípulo" : "Vincular Discípulo"}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-1">Usuário</label>
            <select 
              required
              value={formData.userId}
              onChange={e => setFormData({ ...formData, userId: e.target.value })}
              className="w-full bg-surface-container-high border border-white/10 rounded-lg px-4 py-2 text-sm outline-none focus:border-primary transition-colors appearance-none"
            >
              <option value="">Selecione o usuário...</option>
              {potentialUsers.map(user => (
                <option key={user.id} value={user.id}>{user.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-1">Líder Atual</label>
            <select 
              required
              value={formData.leaderId}
              onChange={e => setFormData({ ...formData, leaderId: e.target.value })}
              className="w-full bg-surface-container-high border border-white/10 rounded-lg px-4 py-2 text-sm outline-none focus:border-primary transition-colors appearance-none"
            >
              <option value="">Selecione o líder...</option>
              {lideres.map(lider => {
                const user = users.find(u => u.id === lider.userId);
                return user ? <option key={lider.id} value={lider.id}>{user.name}</option> : null;
              })}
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
              <option value="EM_FORMACAO">Em Formação</option>
              <option value="INATIVO">Inativo</option>
            </select>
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
