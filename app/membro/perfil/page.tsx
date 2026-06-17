'use client';

import { useState, useEffect } from "react";
import { useAppContext } from "@/contexts/AppContext";
import { User, Shield, Key, Bell, BellOff, Check, Loader2, Sparkles } from "lucide-react";
import { PWAService } from "@/modules/pwa/services";

export default function MembroPerfil() {
  const { currentUser, users, descendencias, lideres } = useAppContext();
  const myUserId = currentUser?.id || '4'; // João Silva
  const profileUser = users.find(u => u.id === myUserId) || currentUser;

  const desc = descendencias.find(d => d.id === profileUser?.descendenciaId);
  const lider = users.find(u => u.id === lideres.find(l => l.id === profileUser?.leaderId)?.userId);

  // States for push notifications setup flow
  const [notificationsEnabled, setNotificationsEnabled] = useState<boolean>(false);
  const [loadingNotifications, setLoadingNotifications] = useState<boolean>(false);
  const [notificationStatusMsg, setNotificationStatusMsg] = useState<string>('');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const isEnabled = localStorage.getItem('tdc_pwa_push_subscription') !== null &&
                        localStorage.getItem('tdc_pwa_push_notifications_enabled') !== 'false';
      setNotificationsEnabled(isEnabled);
    }
  }, []);

  const handleToggleNotifications = async () => {
    setLoadingNotifications(true);
    setNotificationStatusMsg('');
    try {
      if (notificationsEnabled) {
        // Desativar notificações (Opt-out)
        await PWAService.optOutPushNotifications();
        setNotificationsEnabled(false);
        setNotificationStatusMsg('Notificações de eventos e atualizações desativadas.');
      } else {
        // Ativar / Configurar notificações (Opt-in)
        const subscription = await PWAService.registerPushSubscription();
        const active = localStorage.getItem('tdc_pwa_push_subscription') !== null;
        setNotificationsEnabled(active);
        
        if (active) {
          setNotificationStatusMsg('Notificações PWA ativadas com sucesso! 🔔');
          // Dispara notificação de boas-vindas
          if ('serviceWorker' in navigator) {
            navigator.serviceWorker.ready.then((registration) => {
              registration.showNotification('TDC Eventos - Ativado! 🔔', {
                body: 'Você agora receberá lembretes de eventos e notícias importantes.',
                icon: '/icon-192x192.png',
                badge: '/icon-192x192.png',
              });
            }).catch(() => {});
          }
        } else {
          setNotificationStatusMsg('Não foi possível obter inscrição de notificações.');
        }
      }
    } catch (error) {
      console.error('Erro ao configurar notificações push:', error);
      setNotificationStatusMsg('Falha ao processar solicitação de notificações.');
    } finally {
      setLoadingNotifications(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-headline text-white" id="membro-perfil-title">Meu Perfil</h1>
        <p className="text-sm text-on-surface-variant mt-1">Gerencie suas informações e sua jornada.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         <div className="md:col-span-1 space-y-6">
            <div className="bg-surface-container border border-white/5 p-6 rounded-2xl flex flex-col items-center text-center" id="card-principal-perfil">
               <div className="w-24 h-24 rounded-full bg-white/10 flex items-center justify-center mb-4">
                 <User className="w-10 h-10 text-on-surface-variant" />
               </div>
               <h2 className="text-xl font-bold text-white">{profileUser?.name}</h2>
               <p className="text-primary text-sm font-bold uppercase tracking-wider font-mono mt-1">{profileUser?.profile}</p>
               <span className="inline-flex bg-white/5 border border-white/10 text-on-surface-variant text-[10px] font-bold uppercase py-1 px-2 mt-3 rounded-full">
                 {profileUser?.status}
               </span>
            </div>

            <div className="bg-surface-container border border-white/5 p-5 rounded-2xl" id="card-estrutura-hierarquia">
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
            {/* Seção de Preferências PWA Push */}
            <div className="bg-surface-container border border-white/5 p-6 rounded-2xl" id="card-config-notificacoes">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                <div>
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <Bell className="w-5 h-5 text-primary" />
                    Notificações do Sistema
                  </h3>
                  <p className="text-xs text-on-surface-variant mt-1">
                    Ative ou desative o recebimento de alertas de novos eventos, convites e lembretes do PWA no seu dispositivo.
                  </p>
                </div>
                <div className="flex items-center">
                  <span className={`text-[10px] uppercase font-mono tracking-wider px-2 py-1 rounded border ${
                    notificationsEnabled 
                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                      : 'bg-zinc-500/10 text-zinc-400 border-zinc-500/20'
                  }`}>
                    {notificationsEnabled ? '🔔 Ativas' : '🔕 Desativadas'}
                  </span>
                </div>
              </div>

              <div className="bg-surface border border-white/5 p-4 rounded-xl space-y-3 mb-5">
                <div className="flex items-start gap-3">
                  <Sparkles className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-bold text-white">Alertas de Atualizações e Eventos</h4>
                    <p className="text-[11px] text-on-surface-variant">
                      Esteja ciente toda vez que sua liderança publicar um novo evento ministerial ou célula e receba atualizações imediatas.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-bold text-white">Controle de Privacidade do Usuário</h4>
                    <p className="text-[11px] text-on-surface-variant">
                      Você pode optar por desativar o recebimento de notificações push a qualquer momento clicando no botão abaixo.
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-3 justify-between border-t border-white/5 pt-4">
                {notificationStatusMsg && (
                  <p className="text-xs font-medium text-emerald-400 text-center sm:text-left">
                    {notificationStatusMsg}
                  </p>
                )}
                <div className="flex gap-2 ml-auto w-full sm:w-auto justify-end">
                  <button
                    type="button"
                    onClick={handleToggleNotifications}
                    disabled={loadingNotifications}
                    className={`px-5 py-2 rounded-lg font-bold text-sm transition-all flex items-center gap-2 w-full sm:w-auto justify-center ${
                      notificationsEnabled
                        ? 'bg-zinc-800 text-white border border-white/10 hover:bg-zinc-700'
                        : 'bg-primary text-on-primary hover:bg-primary/90'
                    }`}
                    id="btn-toggle-notificacoes"
                  >
                    {loadingNotifications ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Sincronizando...
                      </>
                    ) : notificationsEnabled ? (
                      <>
                        <BellOff className="w-4 h-4" />
                        Desativar Notificações
                      </>
                    ) : (
                      <>
                        <Bell className="w-4 h-4" />
                        Ativar Notificações Push
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            <div className="bg-surface-container border border-white/5 p-6 rounded-2xl" id="card-dados-cadastro">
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

            <div className="bg-surface-container border border-white/5 p-6 rounded-2xl" id="card-alterar-senha">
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
  );
}
