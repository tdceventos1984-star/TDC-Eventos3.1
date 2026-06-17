'use client';

import { useAppContext } from "@/contexts/AppContext";
import { User, Shield, Key } from "lucide-react";

export default function MembroPerfil() {
  const { currentUser, users, descendencias, lideres } = useAppContext();
  const myUserId = currentUser?.id || '4'; // João Silva
  const profileUser = users.find(u => u.id === myUserId) || currentUser;

  const desc = descendencias.find(d => d.id === profileUser?.descendenciaId);
  const lider = users.find(u => u.id === lideres.find(l => l.id === profileUser?.leaderId)?.userId);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-headline text-white">Meu Perfil</h1>
        <p className="text-sm text-on-surface-variant mt-1">Gerencie suas informações e sua jornada.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         <div className="md:col-span-1 space-y-6">
            <div className="bg-surface-container border border-white/5 p-6 rounded-2xl flex flex-col items-center text-center">
               <div className="w-24 h-24 rounded-full bg-white/10 flex items-center justify-center mb-4">
                 <User className="w-10 h-10 text-on-surface-variant" />
               </div>
               <h2 className="text-xl font-bold text-white">{profileUser?.name}</h2>
               <p className="text-primary text-sm font-bold uppercase tracking-wider font-mono mt-1">{profileUser?.profile}</p>
               <span className="inline-flex bg-white/5 border border-white/10 text-on-surface-variant text-[10px] font-bold uppercase py-1 px-2 mt-3 rounded-full">
                 {profileUser?.status}
               </span>
            </div>

            <div className="bg-surface-container border border-white/5 p-5 rounded-2xl">
               <h3 className="text-xs font-bold font-mono tracking-widest uppercase text-primary mb-4 flex items-center gap-2">
                 <Shield className="w-4 h-4" />
                 Estrutura
               </h3>
               <div className="space-y-4 text-sm">
                  <div>
                    <span className="block text-on-surface-variant text-[10px] uppercase font-bold tracking-wider mb-0.5">Descendência</span>
                    <span className="font-bold text-white">{desc?.name || 'Nenhuma'}</span>
                  </div>
                  <div>
                    <span className="block text-on-surface-variant text-[10px] uppercase font-bold tracking-wider mb-0.5">Líder Direto</span>
                    <span className="font-bold text-white">{lider?.name || 'Nenhum'}</span>
                  </div>
               </div>
            </div>
         </div>

         <div className="md:col-span-2 space-y-6">
            <div className="bg-surface-container border border-white/5 p-6 rounded-2xl">
               <h3 className="text-lg font-bold text-white mb-5">Dados Cadastrais</h3>
               <form className="space-y-4">
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                   <div>
                     <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-1">Nome Completo</label>
                     <input type="text" defaultValue={profileUser?.name} className="w-full bg-surface border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-primary text-sm" />
                   </div>
                   <div>
                     <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-1">E-mail</label>
                     <input type="email" defaultValue={profileUser?.email} className="w-full bg-surface border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-primary text-sm" />
                   </div>
                   <div>
                     <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-1">WhatsApp</label>
                     <input type="text" defaultValue={profileUser?.phone} className="w-full bg-surface border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-primary text-sm" />
                   </div>
                   <div>
                     <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-1">Documento (CPF/RG)</label>
                     <input type="text" defaultValue={profileUser?.document} className="w-full bg-surface border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-primary text-sm" />
                   </div>
                 </div>
                 <div className="pt-4 flex justify-end">
                    <button type="button" className="bg-primary text-on-primary px-5 py-2.5 rounded-lg font-bold text-sm hover:bg-primary/90 transition-colors">
                      Salvar Alterações
                    </button>
                 </div>
               </form>
            </div>

            <div className="bg-surface-container border border-white/5 p-6 rounded-2xl">
               <h3 className="text-lg font-bold text-white mb-5 flex items-center gap-2">
                 <Key className="w-5 h-5 text-on-surface-variant" />
                 Senha e Segurança
               </h3>
               <form className="space-y-4">
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                   <div>
                     <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-1">Nova Senha</label>
                     <input type="password" placeholder="••••••••" className="w-full bg-surface border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-primary text-sm" />
                   </div>
                   <div>
                     <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-1">Confirmar Senha</label>
                     <input type="password" placeholder="••••••••" className="w-full bg-surface border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-primary text-sm" />
                   </div>
                 </div>
                 <div className="pt-2 flex justify-start">
                    <button type="button" className="bg-surface text-white border border-white/10 px-5 py-2.5 rounded-lg font-bold text-sm hover:bg-white/5 transition-colors">
                      Atualizar Senha
                    </button>
                 </div>
               </form>
            </div>
         </div>
      </div>
    </div>
  )
}
