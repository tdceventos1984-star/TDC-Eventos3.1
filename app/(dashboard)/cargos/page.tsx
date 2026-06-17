'use client';

import React, { useState } from 'react';
import { Shield, Plus, Check, X, ShieldAlert, ShieldCheck, Key } from 'lucide-react';
import { Modal } from '@/components/Modal';
import { useAppContext } from '@/contexts/AppContext';

export default function CargosRolesPage() {
  const { roles, rolePermissions, addRole, updateRolePermissionsState } = useAppContext();
  
  const [activeRoleId, setActiveRoleId] = useState<string>('super_admin');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newRoleName, setNewRoleName] = useState('');
  const [newRoleDesc, setNewRoleDesc] = useState('');

  const systemModules = [
    { id: 'dashboard', name: 'Dashboard' },
    { id: 'mensagens', name: 'Mensagens / Chat' },
    { id: 'eventos', name: 'Eventos & Inscrições' },
    { id: 'participantes', name: 'Participantes' },
    { id: 'financeiro', name: 'Pagamentos & Financeiro' },
    { id: 'colaboradores', name: 'Colaborador (Módulo)' },
    { id: 'relatorios', name: 'Relatórios & Estatísticas' },
    { id: 'lideres', name: 'Líderes' },
    { id: 'descendencias', name: 'Descendências' },
    { id: 'celulas', name: 'Células' },
    { id: 'discipulado', name: 'Discipulado' },
    { id: 'hierarquia', name: 'Árvore Hierárquica' },
    { id: 'mapa-estrategico', name: 'Mapa Estratégico' },
    { id: 'usuarios', name: 'Gerenciamento de Usuários' },
    { id: 'notificacoes', name: 'Notificações' },
    { id: 'atividades', name: 'Controle de Atividades' },
    { id: 'logs-auditoria', name: 'Logs de Auditoria' },
    { id: 'cargos', name: 'Hierarquias e Papéis' },
    { id: 'configuracoes', name: 'Configurações Globais' },
  ];

  const actions = [
    { id: 'visualizar', label: 'Visualizar' },
    { id: 'criar', label: 'Criar' },
    { id: 'editar', label: 'Editar' },
    { id: 'excluir', label: 'Excluir' },
    { id: 'aprovar', label: 'Aprovar' },
    { id: 'exportar', label: 'Exportar' },
  ];

  const handleAddNewRole = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoleName.trim()) return;

    const newRoleId = newRoleName.toLowerCase().replace(/[^a-z0-9]/g, '_');
    addRole({
      name: newRoleName,
      description: newRoleDesc
    });

    setNewRoleName('');
    setNewRoleDesc('');
    setIsModalOpen(false);
    setActiveRoleId(newRoleId);
  };

  const activeRole = roles.find(r => r.id === activeRoleId) || roles[0];

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto w-full space-y-8" id="cargos_matrix_page">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-on-surface-variant mb-2">
            <span>Configurações</span>
            <span>/</span>
            <span className="text-primary font-medium">Cargos e Papéis</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold font-headline mb-1 text-primary">Cargos, Roles e Papéis</h1>
          <p className="text-sm text-on-surface-variant">Configure os níveis de acesso e permissões estruturais do sistema ministerial.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-primary hover:bg-primary/95 text-on-primary font-bold px-4 py-2.5 rounded-lg flex items-center justify-center gap-2 transition-colors w-full md:w-auto text-sm"
        >
          <Plus className="w-4 h-4" />
          Novo Papel
        </button>
      </div>

      {/* Role Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-white/5 pb-4 overflow-x-auto select-none">
        {roles.map((role) => {
          const isActive = role.id === activeRoleId;
          return (
            <button
              key={role.id}
              onClick={() => setActiveRoleId(role.id)}
              className={`px-4 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all border ${
                isActive 
                  ? 'bg-primary border-primary text-on-primary shadow-lg shadow-primary/10' 
                  : 'bg-surface-container border-white/5 text-on-surface-variant hover:text-white'
              }`}
            >
              {role.name}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-surface-container rounded-xl p-5 border border-white/5 flex items-start gap-4">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center border border-primary/20 shrink-0">
            <ShieldCheck className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h3 className="font-bold text-sm mb-1">Modelo RBAC</h3>
            <p className="text-xs text-on-surface-variant">Role-Based Access Control. O acesso é concedido baseado no cargo ministerial ativo.</p>
          </div>
        </div>
        <div className="bg-surface-container rounded-xl p-5 border border-white/5 flex items-start gap-4 md:col-span-2">
           <div className="w-10 h-10 rounded-lg bg-yellow-500/10 flex items-center justify-center border border-yellow-500/20 shrink-0">
            <ShieldAlert className="w-5 h-5 text-yellow-500" />
          </div>
          <div>
            <h3 className="font-bold text-sm mb-1">Atenção com Permissões Críticas</h3>
            <p className="text-xs text-on-surface-variant">Conceder permissões de escrita/visualização financeira ou logs dá autoridade total sobre dados confidenciais e registros auditados da igreja.</p>
          </div>
        </div>
      </div>

      <div className="bg-surface-container border border-white/5 rounded-xl overflow-hidden shadow-2xl">
        <div className="p-5 border-b border-white/5 bg-white/[0.01] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Key className="w-4 h-4 text-primary" />
            <h2 className="font-bold text-sm">Matriz de Permissões: <span className="text-primary font-mono ml-1 uppercase">{activeRole?.name}</span></h2>
          </div>
          <p className="text-xs text-on-surface-variant hidden md:block">Clique nas caixas para conceder ou revogar permissões instantaneamente.</p>
        </div>

        <div className="overflow-x-auto hide-scrollbar">
          <table className="w-full text-left whitespace-nowrap text-xs">
            <thead>
              <tr className="bg-white/5 font-mono text-[10px] uppercase tracking-wider text-on-surface-variant border-b border-white/10 select-none">
                <th className="px-5 py-4 w-1/4">Módulo do Sistema</th>
                {actions.map(act => (
                  <th key={act.id} className="px-4 py-4 text-center font-medium">{act.label}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {systemModules.map(mod => (
                <tr key={mod.id} className="hover:bg-white/[0.01] transition-colors">
                  <td className="px-5 py-3">
                    <span className="font-bold text-white text-sm">{mod.name}</span>
                    <span className="block text-[10px] text-on-surface-variant font-mono mt-0.5">módulo: {mod.id}</span>
                  </td>
                  {actions.map(act => {
                    const permId = `${mod.id}:${act.id}`;
                    // Safe verification fallback
                    const isChecked = rolePermissions 
                      ? rolePermissions.some(rp => rp.roleId === activeRoleId && rp.permissionId === permId)
                      : false;

                    const isSuper = activeRoleId === 'super_admin';

                    return (
                      <td key={act.id} className="px-4 py-3 text-center">
                        <button
                          disabled={isSuper}
                          onClick={() => updateRolePermissionsState(activeRoleId, permId, !isChecked)}
                          className={`w-5 h-5 rounded border flex items-center justify-center mx-auto transition-all ${
                            isChecked
                              ? isSuper 
                                ? 'bg-primary/20 border-primary/40 text-primary cursor-not-allowed'
                                : 'bg-green-500/20 border-green-500 text-green-400 hover:bg-green-500/10'
                              : 'bg-transparent border-white/10 text-transparent hover:border-white/30 hover:text-white/20'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Novo Cargo / Papel">
        <form onSubmit={handleAddNewRole} className="space-y-4">
          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-1">Nome do Papel</label>
            <input 
              type="text" 
              value={newRoleName}
              onChange={e => setNewRoleName(e.target.value)}
              className="w-full bg-surface-container-high border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-primary transition-colors text-sm"
              placeholder="Ex: Pastor Co-Líder"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-1">Descrição</label>
            <textarea 
              value={newRoleDesc}
              onChange={e => setNewRoleDesc(e.target.value)}
              className="w-full bg-surface-container-high border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-primary transition-colors min-h-[100px] text-sm"
              placeholder="Descreva brevemente as atribuições desse papel no ministério..."
              required
            />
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
              className="px-6 py-2 bg-primary text-on-primary rounded-lg text-sm font-bold hover:bg-primary/90 transition-colors"
            >
              Criar Papel
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
