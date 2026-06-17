'use client';

import { useAppContext, Lider, EntityStatus } from "@/contexts/AppContext";
import { Plus, Crown, Network, CheckCircle } from "lucide-react";
import { useState } from "react";
import { Modal } from "@/components/Modal";
import { useConfirm } from "@/hooks/useConfirm";
import { z } from "zod";

const liderSchema = z.object({
  userId: z.string().trim().min(1, { message: "Selecione o usuário/discípulo para promover." }),
  descendenciaId: z.string().trim().min(1, { message: "Selecione a descendência do líder." }),
  superiorLeaderId: z.string().optional(),
  promotionDate: z.string().trim().min(1, { message: "Informe a data da promoção." }),
  status: z.enum(["ATIVO", "INATIVO", "SUSPENSO", "EM_FORMACAO"], { message: "Status inválido." }),
});

export default function LideresPage() {
  const { lideres, users, descendencias, addLider, updateLider, deleteLider } = useAppContext();
  const { confirm, ConfirmationDialog } = useConfirm();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingLider, setEditingLider] = useState<Lider | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [formData, setFormData] = useState({
    userId: '',
    descendenciaId: '',
    superiorLeaderId: '',
    promotionDate: new Date().toISOString().split('T')[0],
    status: 'ATIVO' as EntityStatus,
  });

  const handleOpenNew = () => {
    setEditingLider(null);
    setFormData({ userId: '', descendenciaId: '', superiorLeaderId: '', promotionDate: new Date().toISOString().split('T')[0], status: 'ATIVO' });
    setErrors({});
    setIsModalOpen(true);
  };

  const handleOpenEdit = (lider: Lider) => {
    setEditingLider(lider);
    setFormData({ userId: lider.userId, descendenciaId: lider.descendenciaId, superiorLeaderId: lider.superiorLeaderId || '', promotionDate: lider.promotionDate, status: lider.status });
    setErrors({});
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const result = liderSchema.safeParse(formData);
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

    const dataToSave = { ...formData, superiorLeaderId: formData.superiorLeaderId === '' ? undefined : formData.superiorLeaderId };
    
    if (editingLider) {
      updateLider(editingLider.id, dataToSave);
    } else {
      addLider(dataToSave);
    }
    setIsModalOpen(false);
  };

  const potentialUsers = users.filter(u => u.profile !== 'PASTOR');

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto space-y-6">
      
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-2xl font-bold text-on-surface">Líderes</h1>
          <p className="text-sm text-on-surface-variant mt-1">Gerencie a liderança das células e discipulado.</p>
        </div>
        
        <button onClick={handleOpenNew} className="flex items-center justify-center gap-2 px-4 py-2 bg-primary text-on-primary rounded-lg font-bold text-sm hover:bg-primary/90 transition-colors w-full md:w-auto">
          <Plus className="w-4 h-4" />
          <span>Promover Líder</span>
        </button>
      </div>

      <div className="bg-surface-container border border-white/5 rounded-xl overflow-x-auto hide-scrollbar">
        <table className="w-full text-left text-sm whitespace-nowrap">
          <thead className="bg-white/5 font-mono text-[10px] uppercase tracking-wider text-on-surface-variant">
            <tr>
              <th className="px-4 md:px-6 py-4 font-medium">Nome do Líder</th>
              <th className="px-4 md:px-6 py-4 font-medium">Descendência</th>
              <th className="px-4 md:px-6 py-4 font-medium hidden sm:table-cell">Líder Superior</th>
              <th className="px-4 md:px-6 py-4 font-medium hidden md:table-cell">Promoção</th>
              <th className="px-4 md:px-6 py-4 font-medium">Status</th>
              <th className="px-4 md:px-6 py-4 font-medium text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {lideres.map(lider => {
              const user = users.find(u => u.id === lider.userId);
              const desc = descendencias.find(d => d.id === lider.descendenciaId);
              const superior = lider.superiorLeaderId ? users.find(u => u.id === (lideres.find(l => l.id === lider.superiorLeaderId)?.userId)) : null;

              return (
                <tr key={lider.id} className="hover:bg-white/[0.02] transition-colors">
                  <td className="px-4 md:px-6 py-4">
                    <div className="flex items-center gap-2 md:gap-3">
                      <div className="w-8 h-8 rounded-full bg-secondary-container flex items-center justify-center border border-white/10 shrink-0">
                        <Crown className="w-4 h-4 text-on-secondary-container" />
                      </div>
                      <p className="font-bold text-on-surface truncate max-w-[120px] md:max-w-[200px]">{user?.name}</p>
                    </div>
                  </td>
                  <td className="px-4 md:px-6 py-4">
                    <div className="flex items-center gap-2 text-on-surface-variant">
                      <Network className="w-3 h-3 shrink-0" />
                      <span className="truncate max-w-[100px]">{desc?.name}</span>
                    </div>
                  </td>
                  <td className="px-4 md:px-6 py-4 font-medium text-on-surface-variant hidden sm:table-cell">
                    {superior ? superior.name : <span className="text-primary text-xs font-mono uppercase tracking-widest">Líder Principal</span>}
                  </td>
                  <td className="px-4 md:px-6 py-4 text-on-surface-variant font-mono text-[11px] hidden md:table-cell">
                    {lider.promotionDate}
                  </td>
                  <td className="px-4 md:px-6 py-4">
                    <div className="flex items-center gap-1.5 text-[10px] md:text-[11px] font-bold uppercase tracking-wide text-green-400">
                      <CheckCircle className="w-3 h-3 md:w-3.5 md:h-3.5" />
                      <span className="hidden sm:inline">{lider.status}</span>
                    </div>
                  </td>
                  <td className="px-4 md:px-6 py-4 text-right space-x-3">
                    <button onClick={() => handleOpenEdit(lider)} className="text-primary hover:underline text-[10px] md:text-xs font-bold font-mono tracking-widest uppercase">
                      Editar
                    </button>
                    <button onClick={async () => {
                      const isConfirmed = await confirm({
                        title: 'Excluir Líder',
                        message: 'Tem certeza que deseja excluir este líder? Esta ação não pode ser desfeita.',
                        confirmLabel: 'Sim, excluir'
                      });
                      if(isConfirmed) deleteLider(lider.id);
                    }} className="text-error hover:underline text-[10px] md:text-xs font-bold font-mono tracking-widest uppercase">
                      Excluir
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {lideres.length === 0 && (
          <div className="p-8 text-center text-on-surface-variant">
            Nenhum líder encontrado.
          </div>
        )}
      </div>

      <ConfirmationDialog />

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingLider ? "Editar Líder" : "Promover Líder"}>
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-1">Usuário / Discípulo</label>
            <select 
              value={formData.userId}
              onChange={e => setFormData({ ...formData, userId: e.target.value })}
              className={`w-full bg-surface-container-high border rounded-lg px-4 py-2 text-sm outline-none transition-colors appearance-none ${errors.userId ? 'border-red-500/50 focus:border-red-500' : 'border-white/10 focus:border-primary'}`}
            >
              <option value="">Selecione um usuário...</option>
              {potentialUsers.map(user => (
                <option key={user.id} value={user.id}>{user.name}</option>
              ))}
            </select>
            {errors.userId && <p className="text-red-400 text-xs mt-1 font-mono">{errors.userId}</p>}
          </div>
          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-1">Descendência</label>
            <select 
              value={formData.descendenciaId}
              onChange={e => setFormData({ ...formData, descendenciaId: e.target.value })}
              className={`w-full bg-surface-container-high border rounded-lg px-4 py-2 text-sm outline-none transition-colors appearance-none ${errors.descendenciaId ? 'border-red-500/50 focus:border-red-500' : 'border-white/10 focus:border-primary'}`}
            >
              <option value="">Selecione a descendência...</option>
              {descendencias.map(desc => (
                <option key={desc.id} value={desc.id}>{desc.name}</option>
              ))}
            </select>
            {errors.descendenciaId && <p className="text-red-400 text-xs mt-1 font-mono">{errors.descendenciaId}</p>}
          </div>
          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-1">Líder Superior (Opcional)</label>
            <select 
              value={formData.superiorLeaderId}
              onChange={e => setFormData({ ...formData, superiorLeaderId: e.target.value })}
              className={`w-full bg-surface-container-high border rounded-lg px-4 py-2 text-sm outline-none transition-colors appearance-none ${errors.superiorLeaderId ? 'border-red-500/50 focus:border-red-500' : 'border-white/10 focus:border-primary'}`}
            >
              <option value="">Líder Principal (Sem Superior)</option>
              {lideres.map(lider => {
                const liderUser = users.find(u => u.id === lider.userId);
                if (!liderUser || liderUser.id === editingLider?.userId) return null;
                return <option key={lider.id} value={lider.id}>{liderUser.name}</option>;
              })}
            </select>
            {errors.superiorLeaderId && <p className="text-red-400 text-xs mt-1 font-mono">{errors.superiorLeaderId}</p>}
          </div>
          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-1">Data da Promoção</label>
            <input 
              type="date"
              value={formData.promotionDate}
              onChange={e => setFormData({ ...formData, promotionDate: e.target.value })}
              className={`w-full bg-surface-container-high border rounded-lg px-4 py-2 text-sm outline-none transition-colors ${errors.promotionDate ? 'border-red-500/50 focus:border-red-500' : 'border-white/10 focus:border-primary'}`}
            />
            {errors.promotionDate && <p className="text-red-400 text-xs mt-1 font-mono">{errors.promotionDate}</p>}
          </div>
          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-1">Status</label>
            <select 
              value={formData.status}
              onChange={e => setFormData({ ...formData, status: e.target.value as EntityStatus })}
              className={`w-full bg-surface-container-high border rounded-lg px-4 py-2 text-sm outline-none transition-colors appearance-none ${errors.status ? 'border-red-500/50 focus:border-red-500' : 'border-white/10 focus:border-primary'}`}
            >
              <option value="ATIVO">Ativo</option>
              <option value="INATIVO">Inativo</option>
              <option value="SUSPENSO">Suspenso</option>
            </select>
            {errors.status && <p className="text-red-400 text-xs mt-1 font-mono">{errors.status}</p>}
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
