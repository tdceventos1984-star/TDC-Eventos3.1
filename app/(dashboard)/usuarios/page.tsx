'use client';

import { useAppContext, User, UserProfile, EntityStatus } from "@/contexts/AppContext";
import { Search, Plus, Filter, Shield, User as UserIcon, CheckCircle, ShieldAlert, Loader2 } from "lucide-react";
import { useState } from "react";
import { Modal } from "@/components/Modal";
import { useConfirm } from "@/hooks/useConfirm";
import { z } from "zod";
import { formatCEP, queryViaCEP } from "@/lib/cep";

const userSchema = z.object({
  name: z.string().trim().min(2, "O nome deve ter pelo menos 2 caracteres."),
  email: z.string().trim().email("Por favor, digite um e-mail válido."),
  profile: z.enum(["PASTOR", "ADMINISTRADOR", "LIDER", "MEMBRO"]),
  status: z.enum(["ATIVO", "INATIVO", "SUSPENSO"]),
  cep: z.string().trim().min(8, "CEP deve conter pelo menos 8 dígitos."),
  rua: z.string().trim().min(1, "A rua é obrigatória."),
  numero: z.string().trim().min(1, "O número é obrigatório."),
  complemento: z.string().trim().optional(),
  bairro: z.string().trim().min(2, "O bairro é obrigatório."),
  cidade: z.string().trim().min(2, "A cidade é obrigatória."),
  estado: z.string().trim().min(2, "O estado é obrigatório."),
});

export default function GerenciamentoUsuariosPage() {
  const { users, addUser, updateUser, deleteUser } = useAppContext();
  const { confirm, ConfirmationDialog } = useConfirm();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [isSearchingCEP, setIsSearchingCEP] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    profile: 'MEMBRO' as UserProfile,
    status: 'ATIVO' as EntityStatus,
    onlineStatus: 'OFFLINE' as 'OFFLINE' | 'ONLINE' | 'AUSENTE' | 'OCUPADO',
    cep: '',
    rua: '',
    numero: '',
    complemento: '',
    bairro: '',
    cidade: '',
    estado: ''
  });

  // Filter only admin/leaders for this view ideally, or just show all but highlight roles.
  const systemUsers = users.filter(u => u.profile === 'PASTOR' || u.profile === 'ADMINISTRADOR' || u.profile === 'LIDER');

  const handleOpenNew = () => {
    setEditingUser(null);
    setFormData({ 
      name: '', email: '', phone: '', profile: 'LIDER', status: 'ATIVO', onlineStatus: 'OFFLINE',
      cep: '', rua: '', numero: '', complemento: '', bairro: '', cidade: '', estado: ''
    });
    setFieldErrors({});
    setIsModalOpen(true);
  };

  const handleOpenEdit = (user: User) => {
    setEditingUser(user);
    setFormData({ 
      name: user.name, 
      email: user.email, 
      phone: user.phone || '', 
      profile: user.profile, 
      status: user.status, 
      onlineStatus: user.onlineStatus || 'OFFLINE',
      cep: user.cep || '',
      rua: user.rua || '',
      numero: user.numero || '',
      complemento: user.complemento || '',
      bairro: user.bairro || '',
      cidade: user.cidade || '',
      estado: user.estado || ''
    });
    setFieldErrors({});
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
    setFieldErrors(prev => { const n = {...prev}; delete n.cep; return n; });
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
      setFieldErrors(prev => ({ ...prev, cep: err.message || "Erro ao buscar CEP" }));
    } finally {
      setIsSearchingCEP(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFieldErrors({});

    const result = userSchema.safeParse(formData);
    if (!result.success) {
      const errors: Record<string, string> = {};
      result.error.issues.forEach(issue => {
        const path = issue.path[0] as string;
        errors[path] = issue.message;
      });
      setFieldErrors(errors);
      return;
    }

    if (editingUser) {
      updateUser(editingUser.id, formData);
    } else {
      addUser(formData);
    }
    setIsModalOpen(false);
  };

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto space-y-6">
      
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-2xl font-bold text-on-surface">Gerenciamento de Usuários</h1>
          <p className="text-sm text-on-surface-variant mt-1">Controle permissões e acessos administrativos ao painel.</p>
        </div>
        
        <button onClick={handleOpenNew} className="flex items-center justify-center gap-2 px-4 py-2 bg-primary text-on-primary rounded-lg font-bold text-sm hover:bg-primary/90 transition-colors w-full md:w-auto">
          <Plus className="w-4 h-4" />
          <span>Novo Administrador</span>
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
              <th className="px-4 md:px-6 py-4 font-medium">Email</th>
              <th className="px-4 md:px-6 py-4 font-medium">Papel</th>
              <th className="px-4 md:px-6 py-4 font-medium">Status Acesso</th>
              <th className="px-4 md:px-6 py-4 font-medium text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {systemUsers.map((user) => (
              <tr key={user.id} className="hover:bg-white/[0.02] transition-colors">
                <td className="px-4 md:px-6 py-4">
                  <div className="flex items-center gap-3">
                     <div className="w-8 h-8 rounded-full bg-surface-container-high flex items-center justify-center border border-white/10 shrink-0">
                       <Shield className="w-4 h-4 text-primary" />
                     </div>
                     <span className="font-bold text-white max-w-[120px] md:max-w-[200px] truncate">{user.name}</span>
                  </div>
                </td>
                <td className="px-4 md:px-6 py-4 text-on-surface-variant text-[11px]">
                  {user.email || 'N/A'}
                </td>
                <td className="px-4 md:px-6 py-4">
                  <span className={`px-2 py-1 border rounded-md text-[10px] uppercase font-bold tracking-widest ${user.profile === 'PASTOR' ? 'bg-primary/10 border-primary/20 text-primary' : 'bg-white/5 border-white/10 text-white'}`}>
                    {user.profile}
                  </span>
                </td>
                <td className="px-4 md:px-6 py-4">
                  <div className="flex items-center gap-1.5 text-[10px] font-mono tracking-widest uppercase">
                    {user.status === 'ATIVO' ? <CheckCircle className="w-3.5 h-3.5 text-green-400" /> : <ShieldAlert className="w-3.5 h-3.5 text-error" />}
                    <span className={user.status === 'ATIVO' ? "text-green-400" : "text-error"}>{user.status}</span>
                  </div>
                </td>
                <td className="px-4 md:px-6 py-4 text-right space-x-3">
                  <button onClick={() => handleOpenEdit(user)} className="text-primary hover:underline text-[10px] md:text-xs font-bold font-mono tracking-widest uppercase">
                    Editar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {systemUsers.length === 0 && (
          <div className="p-8 text-center text-on-surface-variant">
            Nenhum usuário administrativo encontrado.
          </div>
        )}
      </div>

      <ConfirmationDialog />

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingUser ? "Editar Administrador" : "Novo Administrador"}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-1">Nome Completo</label>
            <input 
              type="text" 
              value={formData.name}
              onChange={e => {
                setFormData({ ...formData, name: e.target.value });
                if (fieldErrors.name) setFieldErrors(prev => { const n = {...prev}; delete n.name; return n; });
              }}
              className="w-full bg-surface-container-high border border-white/10 rounded-lg px-4 py-2 text-sm outline-none focus:border-primary transition-colors"
            />
            {fieldErrors.name && (
              <p className="text-xs text-error font-mono mt-1" id="err-user-name">{fieldErrors.name}</p>
            )}
          </div>
          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-1">E-mail</label>
            <input 
              type="text" 
              value={formData.email}
              onChange={e => {
                setFormData({ ...formData, email: e.target.value });
                if (fieldErrors.email) setFieldErrors(prev => { const n = {...prev}; delete n.email; return n; });
              }}
              className="w-full bg-surface-container-high border border-white/10 rounded-lg px-4 py-2 text-sm outline-none focus:border-primary transition-colors"
            />
            {fieldErrors.email && (
              <p className="text-xs text-error font-mono mt-1" id="err-user-email">{fieldErrors.email}</p>
            )}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-1">Papel Administrativo</label>
              <select 
                value={formData.profile}
                onChange={e => {
                  setFormData({ ...formData, profile: e.target.value as UserProfile });
                  if (fieldErrors.profile) setFieldErrors(prev => { const n = {...prev}; delete n.profile; return n; });
                }}
                className="w-full bg-surface-container-high border border-white/10 rounded-lg px-4 py-2 text-sm outline-none focus:border-primary transition-colors appearance-none"
              >
                <option value="PASTOR">Pastor</option>
                <option value="ADMINISTRADOR">Administrador</option>
                <option value="LIDER">Líder</option>
              </select>
              {fieldErrors.profile && (
                <p className="text-xs text-error font-mono mt-1" id="err-user-profile">{fieldErrors.profile}</p>
              )}
            </div>
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-1">Status de Acesso</label>
              <select 
                value={formData.status}
                onChange={e => {
                  setFormData({ ...formData, status: e.target.value as EntityStatus });
                  if (fieldErrors.status) setFieldErrors(prev => { const n = {...prev}; delete n.status; return n; });
                }}
                className="w-full bg-surface-container-high border border-white/10 rounded-lg px-4 py-2 text-sm outline-none focus:border-primary transition-colors appearance-none"
              >
                <option value="ATIVO">Ativo</option>
                <option value="INATIVO">Inativo</option>
                <option value="SUSPENSO">Suspenso</option>
              </select>
              {fieldErrors.status && (
                <p className="text-xs text-error font-mono mt-1" id="err-user-status">{fieldErrors.status}</p>
              )}
            </div>
          </div>

          {/* CEP & Address Section */}
          <div className="border-t border-white/5 pt-4">
            <h4 className="text-xs font-bold font-mono uppercase tracking-widest text-primary mb-3">Endereço de Cadastro</h4>
          </div>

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
                onChange={e => {
                  handleCEPChange(e.target.value);
                  if (fieldErrors.cep) setFieldErrors(prev => { const n = {...prev}; delete n.cep; return n; });
                }}
                className={`w-full bg-surface-container-high border rounded-lg px-4 py-2 text-sm outline-none transition-colors ${fieldErrors.cep ? 'border-red-500/50 focus:border-red-500' : 'border-white/10 focus:border-primary'}`}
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
            {fieldErrors.cep && <p className="text-red-400 text-xs mt-1 font-mono">{fieldErrors.cep}</p>}
          </div>

          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-1">Rua</label>
            <input 
              type="text" 
              value={formData.rua}
              onChange={e => {
                setFormData({ ...formData, rua: e.target.value });
                if (fieldErrors.rua) setFieldErrors(prev => { const n = {...prev}; delete n.rua; return n; });
              }}
              className={`w-full bg-surface-container-high border rounded-lg px-4 py-2 text-sm outline-none transition-colors ${fieldErrors.rua ? 'border-red-500/50 focus:border-red-500' : 'border-white/10 focus:border-primary'}`}
            />
            {fieldErrors.rua && <p className="text-red-400 text-xs mt-1 font-mono">{fieldErrors.rua}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-1">Número</label>
              <input 
                type="text" 
                value={formData.numero}
                placeholder="Ex: 123"
                onChange={e => {
                  setFormData({ ...formData, numero: e.target.value });
                  if (fieldErrors.numero) setFieldErrors(prev => { const n = {...prev}; delete n.numero; return n; });
                }}
                className={`w-full bg-surface-container-high border rounded-lg px-4 py-2 text-sm outline-none transition-colors ${fieldErrors.numero ? 'border-red-500/50 focus:border-red-500' : 'border-white/10 focus:border-primary'}`}
              />
              {fieldErrors.numero && <p className="text-red-400 text-xs mt-1 font-mono">{fieldErrors.numero}</p>}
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
                onChange={e => {
                  setFormData({ ...formData, bairro: e.target.value });
                  if (fieldErrors.bairro) setFieldErrors(prev => { const n = {...prev}; delete n.bairro; return n; });
                }}
                className={`w-full bg-surface-container-high border rounded-lg px-4 py-2 text-sm outline-none transition-colors ${fieldErrors.bairro ? 'border-red-500/50 focus:border-red-500' : 'border-white/10 focus:border-primary'}`}
              />
              {fieldErrors.bairro && <p className="text-red-400 text-xs mt-1 font-mono">{fieldErrors.bairro}</p>}
            </div>
            <div className="col-span-1">
              <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-1">Cidade</label>
              <input 
                type="text" 
                value={formData.cidade}
                onChange={e => {
                  setFormData({ ...formData, cidade: e.target.value });
                  if (fieldErrors.cidade) setFieldErrors(prev => { const n = {...prev}; delete n.cidade; return n; });
                }}
                className={`w-full bg-surface-container-high border rounded-lg px-4 py-2 text-sm outline-none transition-colors ${fieldErrors.cidade ? 'border-red-500/50 focus:border-red-500' : 'border-white/10 focus:border-primary'}`}
              />
              {fieldErrors.cidade && <p className="text-red-400 text-xs mt-1 font-mono">{fieldErrors.cidade}</p>}
            </div>
            <div className="col-span-1">
              <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-1">Estado</label>
              <input 
                type="text" 
                value={formData.estado}
                placeholder="Ex: SP"
                maxLength={2}
                onChange={e => {
                  setFormData({ ...formData, estado: e.target.value.toUpperCase() });
                  if (fieldErrors.estado) setFieldErrors(prev => { const n = {...prev}; delete n.estado; return n; });
                }}
                className={`w-full bg-surface-container-high border rounded-lg px-4 py-2 text-sm outline-none transition-colors ${fieldErrors.estado ? 'border-red-500/50 focus:border-red-500' : 'border-white/10 focus:border-primary'}`}
              />
              {fieldErrors.estado && <p className="text-red-400 text-xs mt-1 font-mono">{fieldErrors.estado}</p>}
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
