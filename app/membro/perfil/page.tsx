'use client';

import { useState, useEffect } from "react";
import { useAppContext } from "@/contexts/AppContext";
import { 
  User, Shield, Key, Bell, BellOff, Check, Loader2, Sparkles, 
  ChevronDown, ChevronUp, Calendar, MapPin, Tag, AlertTriangle, 
  Users, BookOpen, AlertCircle, Sparkle, RefreshCw
} from "lucide-react";
import { PWAService } from "@/modules/pwa/services";
import { isEventExpired } from "../eventos/dateUtils";

export default function MembroPerfil() {
  const { 
    currentUser, 
    users, 
    descendencias, 
    lideres, 
    updateUser, 
    inscricoes = [], 
    eventos = [] 
  } = useAppContext();
  
  const myUserId = currentUser?.id || '4'; // João Silva
  const profileUser = users.find(u => u.id === myUserId) || currentUser;

  const desc = descendencias.find(d => d.id === profileUser?.descendenciaId);
  const lider = users.find(u => u.id === lideres.find(l => l.id === profileUser?.leaderId)?.userId);
  const myInscricoes = (inscricoes || []).filter(i => i.userId === myUserId);

  // Accordion Expand States
  const [personalExpanded, setPersonalExpanded] = useState<boolean>(true);
  const [eventsExpanded, setEventsExpanded] = useState<boolean>(true);
  const [ministryExpanded, setMinistryExpanded] = useState<boolean>(false);
  const [pushExpanded, setPushExpanded] = useState<boolean>(false);

  // States for push notifications setup flow (Urgent Message Channel)
  const [notificationsEnabled, setNotificationsEnabled] = useState<boolean>(false);
  const [urgentSubscribed, setUrgentSubscribed] = useState<boolean>(false);
  const [loadingNotifications, setLoadingNotifications] = useState<boolean>(false);
  const [notificationStatusMsg, setNotificationStatusMsg] = useState<string>('');

  // Profile edit fields state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [documentVal, setDocumentVal] = useState('');
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    if (profileUser) {
      setName(profileUser.name || '');
      setEmail(profileUser.email || '');
      setPhone(profileUser.phone || '');
      setDocumentVal(profileUser.document || '');
    }
  }, [profileUser]);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (updateUser) {
      updateUser(myUserId, {
        name,
        email,
        phone,
        document: documentVal
      });
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    }
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const isEnabled = localStorage.getItem('tdc_pwa_push_subscription') !== null &&
                        localStorage.getItem('tdc_pwa_push_notifications_enabled') !== 'false';
      setNotificationsEnabled(isEnabled);

      const isUrgentActive = localStorage.getItem('tdc_pwa_urgent_messages_subscribed') === 'true';
      setUrgentSubscribed(isUrgentActive);
    }
  }, []);

  const handleToggleNotifications = async () => {
    setLoadingNotifications(true);
    setNotificationStatusMsg('');
    try {
      if (notificationsEnabled) {
        // Desativar notificações (Opt-out)
        await PWAService.optOutPushNotifications();
        localStorage.removeItem('tdc_pwa_urgent_messages_subscribed');
        setNotificationsEnabled(false);
        setUrgentSubscribed(false);
        setNotificationStatusMsg('Notificações e Canal Urgente desativados.');
      } else {
        // Ativar / Configurar notificações (Opt-in)
        const subscription = await PWAService.registerPushSubscription();
        const active = localStorage.getItem('tdc_pwa_push_subscription') !== null;
        setNotificationsEnabled(active);
        
        if (active) {
          setNotificationStatusMsg('Notificações PWA ativadas com sucesso! Geral 🔔');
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

  const handleSubscribeUrgentChannel = async () => {
    setLoadingNotifications(true);
    setNotificationStatusMsg('');
    try {
      // Register Push subscription using SW if not registered
      const subscription = await PWAService.registerPushSubscription();
      const active = localStorage.getItem('tdc_pwa_push_subscription') !== null;
      
      if (active) {
        setNotificationsEnabled(true);
        setUrgentSubscribed(true);
        localStorage.setItem('tdc_pwa_urgent_messages_subscribed', 'true');
        setNotificationStatusMsg('Inscrito com sucesso no Canal de Mensagens Urgentes! 🚨');
        
        // Schedule test simulated push notification for urgent channel using SW after 2 seconds
        await PWAService.scheduleSimulatedPush(
          'TDC Urgente Lançado! 🚨',
          'Inscrição confirmada no Canal de Mensagens Urgentes do G12. Você receberá alertas prioritários.',
          2000
        );
      } else {
        setNotificationStatusMsg('Por favor, conceda permissão de notificações no navegador.');
      }
    } catch (err) {
      console.error('Erro ao assinar canal de mensagens urgentes:', err);
      setNotificationStatusMsg('Erro ao configurar inscrição do canal urgente.');
    } finally {
      setLoadingNotifications(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-headline text-white" id="membro-perfil-title">Meu Perfil</h1>
        <p className="text-sm text-on-surface-variant mt-1">Gerencie suas informações pessoais, inscrições e conexões ministeriais.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         {/* Left Column: Brief Avatar Card */}
         <div className="md:col-span-1 space-y-6">
            <div className="bg-surface-container border border-white/5 p-6 rounded-2xl flex flex-col items-center text-center" id="card-principal-perfil">
                <div className="w-24 h-24 rounded-full bg-white/10 flex items-center justify-center mb-4 border-2 border-primary/20 relative">
                  <User className="w-10 h-10 text-on-surface-variant" />
                  <span className="absolute bottom-0 right-1 w-5 h-5 bg-emerald-500 border-2 border-[#0e0f14] rounded-full" />
                </div>
                <h2 className="text-xl font-bold text-white">{profileUser?.name}</h2>
                <p className="text-primary text-xs font-bold uppercase tracking-wider font-mono mt-1">{profileUser?.profile || 'Membro'}</p>
                <span className="inline-flex bg-primary/10 border border-primary/20 text-primary text-[10px] font-bold uppercase py-1 px-3 mt-3 rounded-full">
                  {profileUser?.status || 'Ativo'}
                </span>
                
                <div className="w-full mt-6 pt-6 border-t border-white/5 grid grid-cols-2 gap-2 text-center">
                  <div className="bg-surface p-2 rounded-lg">
                    <span className="block text-[10px] font-mono uppercase text-on-surface-variant">Inscrições</span>
                    <span className="text-lg font-bold text-white">{myInscricoes.length}</span>
                  </div>
                  <div className="bg-surface p-2 rounded-lg">
                    <span className="block text-[10px] font-mono uppercase text-on-surface-variant">Visionário</span>
                    <span className="text-lg font-bold text-white">{desc ? 'Sim' : 'Não'}</span>
                  </div>
                </div>
            </div>

            {/* Subscripción Canal Mensajes Urgentes (Push Notification SW UI) */}
            <div className="bg-surface-container border border-white/5 p-5 rounded-2xl" id="card-fluxo-push-urgente">
              <h3 className="text-xs font-bold font-mono tracking-widest uppercase text-primary mb-3 flex items-center gap-2">
                <Bell className="w-4 h-4 text-primary" />
                Alertas do Dispositivo
              </h3>
              <p className="text-xs text-on-surface-variant mb-4 leading-relaxed">
                Inscreva este celular ou computador nos canais urgentes utilizando o Service Worker para alertas em tempo real.
              </p>

              <div className="space-y-3">
                <button
                  type="button"
                  onClick={handleSubscribeUrgentChannel}
                  disabled={loadingNotifications}
                  className={`w-full py-2.5 rounded-lg font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all ${
                    urgentSubscribed
                      ? 'bg-red-500/10 border border-red-500/20 text-red-100 hover:bg-neutral-800'
                      : 'bg-[#f8b700] hover:bg-[#e0a400] text-[#0e0f14]'
                  }`}
                >
                  {loadingNotifications ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      Inscrevendo...
                    </>
                  ) : urgentSubscribed ? (
                    <>
                      <BellOff className="w-3.5 h-3.5" />
                      Inscrito Urgências 🚨
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5 animate-pulse" />
                      Assinar Canal Urgente 🚨
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleToggleNotifications}
                  disabled={loadingNotifications}
                  className="w-full py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-lg text-xs font-mono border border-white/5 transition-colors"
                >
                  {notificationsEnabled ? 'Desativar Todos Alertas' : 'Ativar Alertas Gerais'}
                </button>
              </div>

              {notificationStatusMsg && (
                <div className="mt-3 p-2 bg-white/5 rounded border border-white/10 text-center">
                  <p className="text-[11px] font-medium text-emerald-400">
                    {notificationStatusMsg}
                  </p>
                </div>
              )}
            </div>
         </div>

         {/* Right Column: Beautiful Interactive Accordion Lists */}
         <div className="md:col-span-2 space-y-4">
            
            {/* accordion CARD 1: Datos Personales (Dados Pessoais) */}
            <div className="bg-surface-container border border-white/5 rounded-2xl overflow-hidden shadow-lg transition-all" id="accordion-dados-pessoais">
               <button 
                 onClick={() => setPersonalExpanded(!personalExpanded)}
                 className="w-full flex items-center justify-between p-5 bg-white/2 hover:bg-white/5 transition-colors text-left"
               >
                 <div className="flex items-center gap-3">
                   <div className="p-2 bg-primary/10 rounded-lg">
                     <User className="w-5 h-5 text-primary" />
                   </div>
                   <div>
                     <h3 className="text-md font-bold text-white">Dados Pessoais</h3>
                     <p className="text-xs text-on-surface-variant">Seu nome, documento, e-mail e dados de contato</p>
                   </div>
                 </div>
                 {personalExpanded ? <ChevronUp className="w-5 h-5 text-zinc-400" /> : <ChevronDown className="w-5 h-5 text-zinc-400" />}
               </button>

               {personalExpanded && (
                 <div className="p-6 border-t border-white/5 space-y-4 bg-surface-container">
                   <form onSubmit={handleSaveProfile} className="space-y-4">
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                       <div>
                         <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-1">Nome Completo</label>
                         <input 
                           type="text" 
                           value={name} 
                           onChange={e => setName(e.target.value)} 
                           className="w-full bg-surface border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-primary text-sm" 
                           required 
                         />
                       </div>
                       <div>
                         <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-1">E-mail</label>
                         <input 
                           type="email" 
                           value={email} 
                           onChange={e => setEmail(e.target.value)} 
                           className="w-full bg-surface border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-primary text-sm" 
                           required 
                         />
                       </div>
                       <div>
                         <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-1">WhatsApp</label>
                         <input 
                           type="text" 
                           value={phone} 
                           onChange={e => setPhone(e.target.value)} 
                           className="w-full bg-surface border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-primary text-sm" 
                         />
                       </div>
                       <div>
                         <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-1">Documento (CPF/RG)</label>
                         <input 
                           type="text" 
                           value={documentVal} 
                           onChange={e => setDocumentVal(e.target.value)} 
                           className="w-full bg-surface border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-primary text-sm" 
                         />
                       </div>
                     </div>
                     <div className="pt-2 flex items-center justify-between">
                        {saveSuccess ? (
                          <span className="text-xs text-emerald-400 font-bold bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded">
                            ✓ Dados atualizados e sincronizados localmente!
                          </span>
                        ) : <div />}
                        <button type="submit" className="bg-[#f8b700] hover:bg-[#e0a400] text-[#0e0f14] px-5 py-2.5 rounded-lg font-bold text-xs uppercase tracking-wider ml-auto">
                          Salvar Alterações
                        </button>
                     </div>
                   </form>
                 </div>
               )}
            </div>

            {/* accordion CARD 2: Historial de Eventos */}
            <div className="bg-surface-container border border-white/5 rounded-2xl overflow-hidden shadow-lg transition-all" id="accordion-historial-eventos">
               <button 
                 onClick={() => setEventsExpanded(!eventsExpanded)}
                 className="w-full flex items-center justify-between p-5 bg-white/2 hover:bg-white/5 transition-colors text-left"
               >
                 <div className="flex items-center gap-3">
                   <div className="p-2 bg-emerald-500/10 rounded-lg">
                     <Calendar className="w-5 h-5 text-emerald-400" />
                   </div>
                   <div>
                     <h3 className="text-md font-bold text-white">Historial de Eventos</h3>
                     <p className="text-xs text-on-surface-variant">Inscrições ativas, histórico de presenças e ingressos adquiridos</p>
                   </div>
                 </div>
                 {eventsExpanded ? <ChevronUp className="w-5 h-5 text-zinc-400" /> : <ChevronDown className="w-5 h-5 text-zinc-400" />}
               </button>

               {eventsExpanded && (
                 <div className="p-6 border-t border-white/5 space-y-4 bg-surface-container">
                   {myInscricoes.length === 0 ? (
                     <div className="text-center py-6">
                       <p className="text-sm text-on-surface-variant mb-3">Você ainda não possui inscrições ativas ou histórico registrado.</p>
                       <a href="/membro/eventos" className="inline-flex bg-primary/10 border border-primary/25 hover:bg-primary/20 text-primary text-xs font-bold py-2 px-4 rounded-lg uppercase tracking-wider">
                         Ver Eventos Disponíveis
                       </a>
                     </div>
                   ) : (
                     <div className="space-y-3">
                       {myInscricoes.map(insc => {
                         const matchEvent = eventos.find(e => e.id === insc.eventoId);
                         if (!matchEvent) return null;
                         const isExpired = isEventExpired(matchEvent.date);

                         return (
                           <div key={insc.id} className="bg-surface border border-white/5 p-4 rounded-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:border-white/10 transition-colors">
                             <div className="space-y-1">
                               <div className="flex items-center gap-2">
                                 <h4 className="text-sm font-bold text-white">{matchEvent.name}</h4>
                                 {isExpired ? (
                                   <span className="bg-red-500/10 border border-red-500/20 text-red-400 text-[9px] font-bold uppercase px-1.5 py-0.5 rounded">
                                     Vencido
                                   </span>
                                 ) : (
                                   <span className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[9px] font-bold uppercase px-1.5 py-0.5 rounded">
                                     Ativo
                                   </span>
                                 )}
                               </div>
                               <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-on-surface-variant">
                                 <span className="flex items-center gap-1">
                                   <Calendar className="w-3.5 h-3.5 text-primary" />
                                   {matchEvent.date}
                                 </span>
                                 <span className="flex items-center gap-1">
                                   <MapPin className="w-3.5 h-3.5 text-primary" />
                                   {matchEvent.location}
                                 </span>
                               </div>
                             </div>
                             
                             <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end border-t sm:border-t-0 border-white/5 pt-2 sm:pt-0">
                               <div className="text-right">
                                 <span className="block text-[10px] font-mono text-on-surface-variant uppercase">Valor Pago</span>
                                 <span className="text-xs font-bold text-white">R$ {insc.valorPago?.toFixed(2) || '0,00'}</span>
                               </div>
                               <div>
                                 <span className={`inline-flex items-center text-[10px] font-bold uppercase tracking-wider py-1 px-2.5 rounded border ${
                                   insc.statusPagamento === 'COMPLETO' 
                                     ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                                     : insc.statusPagamento === 'PARCIAL'
                                       ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                                       : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                                 }`}>
                                   {insc.statusPagamento}
                                 </span>
                               </div>
                             </div>
                           </div>
                         );
                       })}
                     </div>
                   )}
                 </div>
               )}
            </div>

            {/* accordion CARD 3: Estructura Ministerial (Estrutura Ministerial) */}
            <div className="bg-surface-container border border-white/5 rounded-2xl overflow-hidden shadow-lg transition-all" id="accordion-estrutura-ministerial">
               <button 
                 onClick={() => setMinistryExpanded(!ministryExpanded)}
                 className="w-full flex items-center justify-between p-5 bg-white/2 hover:bg-white/5 transition-colors text-left"
               >
                 <div className="flex items-center gap-3">
                   <div className="p-2 bg-indigo-500/10 rounded-lg">
                     <Users className="w-5 h-5 text-indigo-400" />
                   </div>
                   <div>
                     <h3 className="text-md font-bold text-white">Estrutura Ministerial G12</h3>
                     <p className="text-xs text-on-surface-variant">Sua liderança directa, descendência e designação oficial</p>
                   </div>
                 </div>
                 {ministryExpanded ? <ChevronUp className="w-5 h-5 text-zinc-400" /> : <ChevronDown className="w-5 h-5 text-zinc-400" />}
               </button>

               {ministryExpanded && (
                 <div className="p-6 border-t border-white/5 space-y-4 bg-surface-container">
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     <div className="bg-surface border border-white/5 p-4 rounded-xl space-y-1">
                       <span className="block text-[10px] font-mono text-on-surface-variant uppercase">Descendência Ministerial</span>
                       <span className="text-md font-bold text-white block">{desc?.name || 'Nenhuma Registrada'}</span>
                       <p className="text-xs text-on-surface-variant mt-1">Conexão direta à visão apostólica integrada da igreja.</p>
                     </div>

                     <div className="bg-surface border border-white/5 p-4 rounded-xl space-y-1">
                       <span className="block text-[10px] font-mono text-on-surface-variant uppercase">Líder G12 Direto</span>
                       <span className="text-md font-bold text-white block">{lider?.name || 'Liderança Primária'}</span>
                       <p className="text-xs text-on-surface-variant mt-1">Contato direto responsável por discipulado e envio de presenças.</p>
                     </div>
                   </div>

                   <div className="bg-white/2 border border-white/5 p-4 rounded-xl flex items-start gap-3">
                     <AlertCircle className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                     <div className="space-y-1 text-xs">
                       <h4 className="font-bold text-white">Sobre a visão de 12</h4>
                       <p className="text-on-surface-variant leading-relaxed">
                         Sua estrutura ministerial visa a capacitação para multiplicação celular contínua. Caso precise solicitar alteração de líder ou descendência, por favor, envie uma mensagem à secretaria geral através do menu de Mensagens.
                       </p>
                     </div>
                   </div>
                 </div>
               )}
            </div>

            {/* Configurações de Senha e Segurança (Mantida como parte da experiência e expandida conforme necessidade) */}
            <div className="bg-surface-container border border-white/5 rounded-2xl overflow-hidden shadow-lg transition-all" id="accordion-senha-seguranca">
               <button 
                 onClick={() => setPushExpanded(!pushExpanded)}
                 className="w-full flex items-center justify-between p-5 bg-white/2 hover:bg-white/5 transition-colors text-left"
               >
                 <div className="flex items-center gap-3">
                   <div className="p-2 bg-zinc-500/10 rounded-lg">
                     <Key className="w-5 h-5 text-zinc-400" />
                   </div>
                   <div>
                     <h3 className="text-md font-bold text-white">Senha e Segurança</h3>
                     <p className="text-xs text-on-surface-variant">Atualize suas credenciais de acesso de forma segura</p>
                   </div>
                 </div>
                 {pushExpanded ? <ChevronUp className="w-5 h-5 text-zinc-400" /> : <ChevronDown className="w-5 h-5 text-zinc-400" />}
               </button>

               {pushExpanded && (
                 <div className="p-6 border-t border-white/5 space-y-4 bg-surface-container">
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
                        <button type="button" className="bg-zinc-800 text-white border border-white/10 px-5 py-2.5 rounded-lg font-bold text-xs uppercase tracking-wider hover:bg-zinc-700 transition-colors">
                          Atualizar Senha
                        </button>
                     </div>
                   </form>
                 </div>
               )}
            </div>

         </div>
      </div>
    </div>
  );
}
