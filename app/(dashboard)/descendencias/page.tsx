'use client';

import { useAppContext, Descendencia, EntityStatus } from "@/contexts/AppContext";
import { Plus, Network, CheckCircle } from "lucide-react";
import { useState } from "react";
import { Modal } from "@/components/Modal";
import { useConfirm } from "@/hooks/useConfirm";

export default function DescendenciasPage() {
  const { descendencias, users, addDescendencia, updateDescendencia, deleteDescendencia } = useAppContext();
  const { confirm, ConfirmationDialog } = useConfirm();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDesc, setEditingDesc] = useState<Descendencia | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    principalLeaderId: '',
    status: 'ATIVO' as EntityStatus,
    createdAt: new Date().toISOString().split('T')[0],
  });

  const handleOpenNew = () => {
    setEditingDesc(null);
    setFormData({ name: '', principalLeaderId: '', status: 'ATIVO', createdAt: new Date().toISOString().split('T')[0] });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (desc: Descendencia) => {
    setEditingDesc(desc);
    setFormData({ name: desc.name, principalLeaderId: desc.principalLeaderId, status: desc.status, createdAt: desc.createdAt });
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingDesc) {
      updateDescendencia(editingDesc.id, formData);
    } else {
      addDescendencia(formData);
    }
    setIsModalOpen(false);
  };

  const possibleLeaders = users.filter(u => u.profile === 'PASTOR' || u.profile === 'LIDER' || u.profile === 'ADMINISTRADOR');

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto space-y-6">
      
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-2xl font-bold text-on-surface">Descendências</h1>
          <p className="text-sm text-on-surface-variant mt-1">Gerencie as descendências principais e seus líderes.</p>
        </div>
        
        <button onClick={handleOpenNew} className="flex items-center justify-center gap-2 px-4 py-2 bg-primary text-on-primary rounded-lg font-bold text-sm hover:bg-primary/90 transition-colors w-full md:w-auto">
          <Plus className="w-4 h-4" />
          <span>Nova Descendência</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 mt-6">
        {descendencias.map(desc => {
          const leader = users.find(u => u.id === desc.principalLeaderId);
          return (
            <div key={desc.id} className="p-4 md:p-5 rounded-2xl border border-white/5 bg-surface-container hover:bg-surface-container-high transition-colors">
              <div className="flex justify-between items-start mb-4">
                <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20 shadow-[0_0_15px_-3px_rgba(212,175,55,0.1)]">
                  <Network className="text-primary w-5 h-5 md:w-6 md:h-6" />
                </div>
                <div className="flex items-center gap-1.5 px-2 py-1 bg-green-500/10 text-green-400 rounded-md text-[9px] md:text-[10px] font-bold uppercase tracking-widest">
                  <CheckCircle className="w-3 h-3" />
                  {desc.status}
                </div>
              </div>
              
              <h2 className="font-headline text-lg md:text-xl font-bold text-on-surface">{desc.name}</h2>
              <p className="font-mono text-[9px] md:text-[10px] text-on-surface-variant mt-1 uppercase tracking-widest">Criada em: {desc.createdAt}</p>
              
              <div className="mt-4 md:mt-6 pt-4 border-t border-white/5">
                <span className="font-mono text-[9px] md:text-[10px] text-on-surface-variant uppercase tracking-widest mb-1.5 block">Líder Principal</span>
                <p className="font-bold text-sm">{leader?.name || 'Não atribuído'}</p>
              </div>

              <div className="mt-4 md:mt-6 flex gap-2">
                <button onClick={() => handleOpenEdit(desc)} className="flex-1 py-2 border border-white/10 rounded-lg text-[10px] md:text-xs font-bold font-mono tracking-widest uppercase hover:bg-white/5 transition-colors">
                  Editar
                </button>
                <button 
                  onClick={async () => {
                    const isConfirmed = await confirm({
                      title: 'Excluir Descendência',
                      message: `Tem certeza que deseja excluir a descendência ${desc.name}? Esta ação não pode ser desfeita.`,
                      confirmLabel: 'Sim, excluir'
                    });
                    if(isConfirmed) deleteDescendencia(desc.id);
                  }} 
                  className="flex-1 py-2 border border-error/20 text-error rounded-lg text-[10px] md:text-xs font-bold font-mono tracking-widest uppercase hover:bg-error/10 transition-colors"
                >
                  Excluir
                </button>
              </div>
            </div>
          );
        })}
        {descendencias.length === 0 && (
          <div className="col-span-full p-8 text-center text-on-surface-variant">
            Nenhuma descendência encontrada.
          </div>
        )}
      </div>

      <ConfirmationDialog />

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingDesc ? "Editar Descendência" : "Nova Descendência"}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-1">Nome da Descendência</label>
            <input 
              required
              type="text" 
              value={formData.name}
              onChange={e => setFormData({ ...formData, name: e.target.value })}
              className="w-full bg-surface-container-high border border-white/10 rounded-lg px-4 py-2 text-sm outline-none focus:border-primary transition-colors"
            />
          </div>
          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-1">Líder Principal</label>
            <select 
              required
              value={formData.principalLeaderId}
              onChange={e => setFormData({ ...formData, principalLeaderId: e.target.value })}
              className="w-full bg-surface-container-high border border-white/10 rounded-lg px-4 py-2 text-sm outline-none focus:border-primary transition-colors appearance-none"
            >
              <option value="">Selecione um líder...</option>
              {possibleLeaders.map(user => (
                <option key={user.id} value={user.id}>{user.name}</option>
              ))}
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
