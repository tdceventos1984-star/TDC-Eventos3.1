'use client';
import React, { useState, useEffect } from 'react';
import { 
  Bell, 
  CheckCircle, 
  MessageSquare, 
  AlertTriangle, 
  UserPlus, 
  Calendar,
  X,
  CheckCheck,
  ShieldCheck,
  BellRing,
  Wifi,
  Volume2
} from 'lucide-react';
import { PWAService } from '@/modules/pwa/services';


const initialNotifications = [
  {
    id: 1,
    title: 'Novo pedido de discipulado',
    message: 'João Pedro solicitou para ser discipulado por Marcos Silva.',
    time: 'Há 5 minutos',
    type: 'request',
    unread: true,
    actionNeeded: true,
    icon: UserPlus,
    color: 'text-primary',
    bg: 'bg-primary/10'
  },
  {
    id: 2,
    title: 'Aviso Financeiro',
    message: 'O pagamento do aluguel vence amanhã (15 Jun).',
    time: 'Há 2 horas',
    type: 'alert',
    unread: true,
    icon: AlertTriangle,
    color: 'text-error',
    bg: 'bg-error/10'
  },
  {
    id: 3,
    title: 'Novo Evento Criado',
    message: 'TDC Innovation Summit foi publicado no aplicativo para todos os membros.',
    time: 'Há 4 horas',
    type: 'info',
    unread: false,
    icon: Calendar,
    color: 'text-green-500',
    bg: 'bg-green-500/10'
  },
  {
    id: 4,
    title: 'Mensagem do Pastor Principal',
    message: 'Reunião de liderança reagendada para sexta-feira às 20h.',
    time: 'Ontem',
    type: 'message',
    unread: false,
    icon: MessageSquare,
    color: 'text-orange-500',
    bg: 'bg-orange-500/10'
  },
  {
    id: 5,
    title: 'Relatório Semanal Disponível',
    message: 'O fechamento ministerial da última semana está pronto para download.',
    time: 'Ontem',
    type: 'system',
    unread: false,
    icon: CheckCircle,
    color: 'text-blue-500',
    bg: 'bg-blue-500/10'
  }
];

export default function NotificacoesPage() {
  const [notifications, setNotifications] = useState(initialNotifications);
  const [filter, setFilter] = useState('all'); // all, unread

  const [notificationPermission, setNotificationPermission] = useState<string>('default');
  const [loading, setLoading] = useState<boolean>(false);
  const [successMsg, setSuccessMsg] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [simulating, setSimulating] = useState<boolean>(false);
  const [delaySecs, setDelaySecs] = useState<number>(5);
  const [prefDeadlines, setPrefDeadlines] = useState<boolean>(true);
  const [prefGeneral, setPrefGeneral] = useState<boolean>(true);

  const handleSimulateDeadlinePush = async () => {
    setSimulating(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const ms = delaySecs * 1000;
      const success = await PWAService.scheduleSimulatedPush(
        '⌛ Prazo do Evento Expirando!',
        'Atenção líder! As inscrições VIP para a Conferência Conexão G12 encerram em pouquíssimas horas. Garanta já!',
        ms
      );
      
      if (success) {
        setSuccessMsg(`Notificação de prazo de evento agendada para daqui a ${delaySecs} segundos! Altere a aba ou minimize para testar o recebimento.`);
        setTimeout(() => setSuccessMsg(''), 10000);
      } else {
        setErrorMsg('Service Worker ativo não encontrado para despacho de agendamentos.');
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'Erro ao simular envio de prazo do Service Worker.');
    } finally {
      setSimulating(false);
    }
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setNotificationPermission(PWAService.getNotificationPermissionStatus());
    }
  }, []);

  const handleEnablePush = async () => {
    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      await PWAService.registerPushSubscription();
      setNotificationPermission(PWAService.getNotificationPermissionStatus());
      setSuccessMsg('Serviço de Notificações Push configurado com sucesso! Agora você receberá notificações em tempo real.');
      
      // Adicionar uma notificação local na central para celebrar o sucesso!
      setNotifications(prev => [
        {
          id: Date.now(),
          title: 'Notificações Push Ativadas',
          message: 'Você configurou o suporte a notificações em tempo real com Service Worker com sucesso!',
          time: 'Agora mesmo',
          type: 'system',
          unread: true,
          actionNeeded: false,
          icon: ShieldCheck,
          color: 'text-emerald-400',
          bg: 'bg-emerald-500/10'
        },
        ...prev
      ]);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'Falha ao sincronizar inscrições de push no Service Worker.');
    } finally {
      setLoading(false);
    }
  };

  const handleSimulateOfflinePush = async () => {
    setSimulating(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const ms = delaySecs * 1000;
      const success = await PWAService.scheduleSimulatedPush(
        'TDC Eventos G12 (Segundo Plano)',
        `Parabéns! Sua notificação funcionou em segundo plano. Agendada com sucesso por ${delaySecs}s.`,
        ms
      );
      
      if (success) {
        setSuccessMsg(`Notificação agendada! Você pode fechar, minimizar a aba ou bloquear o celular para testar. O Service Worker disparará o alerta em ${delaySecs} segundos.`);
        setTimeout(() => setSuccessMsg(''), 10000);
      } else {
        setErrorMsg('Service Worker ativo não encontrado para despacho.');
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'Erro ao agendar notificação via Service Worker.');
    } finally {
      setSimulating(false);
    }
  };

  const handleMarkAsRead = (id: number) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, unread: false } : n));
  };

  const handleMarkAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, unread: false })));
  };

  const handleDismiss = (id: number) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const filteredNotifications = notifications.filter(n => filter === 'all' || (filter === 'unread' && n.unread));
  const unreadCount = notifications.filter(n => n.unread).length;

  return (
    <div className="p-6 md:p-8 max-w-[1000px] w-full mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <div className="flex items-center gap-2 text-sm text-on-surface-variant mb-2">
            <span>Sistema</span>
            <span>/</span>
            <span className="text-primary font-medium">Notificações</span>
          </div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold font-headline text-primary">Central de Notificações</h1>
            {unreadCount > 0 && (
              <span className="bg-primary text-on-primary text-xs font-bold px-2 py-0.5 rounded-full flex items-center justify-center">
                {unreadCount} novas
              </span>
            )}
          </div>
          <p className="text-on-surface-variant mt-2">Gerencie mensagens urgentes, alertas e atualizações do sistema.</p>
        </div>
        
        {unreadCount > 0 && (
          <button 
            onClick={handleMarkAllAsRead}
            className="text-primary hover:bg-primary/10 transition-colors px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 border border-primary/20"
          >
            <CheckCheck className="w-4 h-4" />
            Marcar todas como lidas
          </button>
        )}
      </div>

      {/* Painel de Notificações Push com Service Worker */}
      <div className="bg-surface-container border border-white/5 rounded-2xl p-6 mb-8 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-white/5">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-primary/10 rounded-xl text-primary shrink-0">
              <BellRing className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                Notificações Push em Tempo Real
                <span className="text-[10px] font-mono bg-primary/10 text-primary border border-primary/20 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">
                  Service Worker
                </span>
              </h2>
              <p className="text-sm text-on-surface-variant mt-1">
                Ative o recebimento de avisos importantes e solicitações ministeriais mesmo quando o aplicativo estiver fechado ou em segundo plano.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 md:self-center shrink-0">
            <span className="text-xs text-on-surface-variant font-medium">Permissão:</span>
            {notificationPermission === 'granted' ? (
              <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-lg">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Permitido (Ativo)
              </span>
            ) : notificationPermission === 'denied' ? (
              <span className="inline-flex items-center gap-1 text-xs font-bold text-red-400 bg-red-500/10 border border-red-500/20 px-2.5 py-1 rounded-lg">
                Bloqueado
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2.5 py-1 rounded-lg">
                Pendente
              </span>
            )}
          </div>
        </div>

        {/* Feedback Messages */}
        {successMsg && (
          <div className="mt-4 p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl text-sm font-semibold flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}
        {errorMsg && (
          <div className="mt-4 p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-sm font-semibold flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="mt-6 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-6 bg-white/[0.01] p-4 border border-white/5 rounded-xl">
          <div className="space-y-1">
            <h4 className="text-sm font-bold text-white">Configurar Alertas Push</h4>
            <p className="text-xs text-on-surface-variant">Conecte o seu navegador ao nosso servidor de push seguro.</p>
          </div>
          <button
            onClick={handleEnablePush}
            disabled={loading}
            className="px-5 py-2.5 bg-primary hover:bg-primary/95 text-on-primary font-bold text-sm rounded-xl transition-all disabled:opacity-50 flex items-center gap-2 justify-center cursor-pointer shadow-md"
          >
            <ShieldCheck className="w-4 h-4" />
            {loading ? 'Configurando...' : notificationPermission === 'granted' ? 'Reconfigurar Push Service' : 'Ativar Notificações Push'}
          </button>
        </div>

        {/* Preferências de Tipos de Notificação Push */}
        <div className="mt-6 border-t border-white/5 pt-6">
          <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-primary" />
            Preferências de Alerta do Service Worker
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-white/[0.01] border border-white/5 rounded-xl flex items-center justify-between">
              <div>
                <h4 className="text-sm font-bold text-white">Prazos de Inscrição de Eventos</h4>
                <p className="text-xs text-on-surface-variant">Notificar quando as vagas estiverem acabando ou o prazo expirar.</p>
              </div>
              <div 
                className={`w-11 h-6 rounded-full p-1 cursor-pointer transition-colors ${prefDeadlines ? 'bg-primary' : 'bg-white/10'}`}
                onClick={() => setPrefDeadlines(!prefDeadlines)}
              >
                <div className={`bg-black w-4 h-4 rounded-full shadow-md transform duration-300 ${prefDeadlines ? 'translate-x-5' : 'translate-x-0'}`} />
              </div>
            </div>
            
            <div className="p-4 bg-white/[0.01] border border-white/5 rounded-xl flex items-center justify-between">
              <div>
                <h4 className="text-sm font-bold text-white">Avisos e Informativos Gerais</h4>
                <p className="text-xs text-on-surface-variant">Atualizações de escalas, reuniões de líderes e avisos gerais.</p>
              </div>
              <div 
                className={`w-11 h-6 rounded-full p-1 cursor-pointer transition-colors ${prefGeneral ? 'bg-primary' : 'bg-white/10'}`}
                onClick={() => setPrefGeneral(!prefGeneral)}
              >
                <div className={`bg-black w-4 h-4 rounded-full shadow-md transform duration-300 ${prefGeneral ? 'translate-x-5' : 'translate-x-0'}`} />
              </div>
            </div>
          </div>
        </div>

        {/* Simulação de Envio em Segundo Plano */}
        {notificationPermission === 'granted' && (
          <div className="mt-6 border-t border-white/5 pt-6">
            <h3 className="text-sm font-bold text-white mb-2 flex items-center gap-1.5">
              <Volume2 className="w-4 h-4 text-primary" />
              Testar Notificações via Service Worker
            </h3>
            <p className="text-xs text-on-surface-variant mb-4">
              Agende um alerta do Service Worker para simular o recebimento em segundo plano (minimize a janela ou mude de aba).
            </p>
            
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-2 bg-neutral-900 border border-white/5 px-3 py-1.5 rounded-lg w-fit">
                <span className="text-xs text-on-surface-variant">Atraso para disparo:</span>
                <select 
                  value={delaySecs}
                  onChange={(e) => setDelaySecs(Number(e.target.value))}
                  className="bg-transparent text-white font-mono text-xs font-bold focus:outline-none border-none pr-1 select"
                >
                  <option value={3} className="bg-neutral-900">3 segundos</option>
                  <option value={5} className="bg-neutral-900">5 segundos</option>
                  <option value={10} className="bg-neutral-900">10 segundos</option>
                </select>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  onClick={handleSimulateDeadlinePush}
                  disabled={simulating || !prefDeadlines}
                  className="px-4 py-2.5 bg-primary/20 border border-primary/30 hover:bg-primary/30 text-white font-bold text-xs rounded-lg transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
                  title="Simular notificação de encerramento de prazo"
                >
                  <Calendar className="w-3.5 h-3.5 text-primary" />
                  {simulating ? 'Agendando...' : 'Simular Prazo de Evento'}
                </button>

                <button
                  onClick={handleSimulateOfflinePush}
                  disabled={simulating || !prefGeneral}
                  className="px-4 py-2.5 bg-white/5 border border-white/10 hover:bg-white/10 text-white font-bold text-xs rounded-lg transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
                  title="Simular atualização informativa geral"
                >
                  <BellRing className="w-3.5 h-3.5 text-primary" />
                  {simulating ? 'Agendando...' : 'Simular Alerta Geral'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 mb-6 p-1 bg-surface-container/50 border border-white/5 rounded-lg w-fit">
        <button 
          onClick={() => setFilter('all')}
          className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors ${filter === 'all' ? 'bg-white/10 text-white' : 'text-on-surface-variant hover:text-white'}`}
        >
          Todas
        </button>
        <button 
          onClick={() => setFilter('unread')}
          className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors flex items-center gap-2 ${filter === 'unread' ? 'bg-white/10 text-white' : 'text-on-surface-variant hover:text-white'}`}
        >
          Não lidas
        </button>
      </div>

      <div className="space-y-4">
        {filteredNotifications.length === 0 ? (
          <div className="bg-surface-container rounded-xl p-12 text-center border border-white/5 flex flex-col items-center justify-center">
             <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-4">
               <Bell className="w-8 h-8 text-on-surface-variant" />
             </div>
             <h3 className="text-lg font-bold text-white mb-2">Nenhuma notificação</h3>
             <p className="text-sm text-on-surface-variant max-w-sm">Você está atualizado! Não há novas mensagens ou alertas no momento.</p>
          </div>
        ) : (
          filteredNotifications.map(notification => (
            <div 
              key={notification.id} 
              className={`bg-surface-container border rounded-xl p-5 flex gap-4 relative transition-colors ${
                notification.unread ? 'border-primary/30 bg-primary/[0.02]' : 'border-white/5'
              }`}
            >
              <div className={`w-12 h-12 rounded-full shrink-0 flex items-center justify-center ${notification.bg}`}>
                <notification.icon className={`w-6 h-6 ${notification.color}`} />
              </div>
              
              <div className="flex-1">
                <div className="flex justify-between items-start gap-4 mb-1">
                  <h3 className={`font-bold ${notification.unread ? 'text-white' : 'text-on-surface-variant'}`}>
                    {notification.title}
                  </h3>
                  <span className="text-xs font-mono text-on-surface-variant shrink-0">{notification.time}</span>
                </div>
                
                <p className="text-sm text-on-surface-variant mb-4 leading-relaxed max-w-3xl">
                  {notification.message}
                </p>

                <div className="flex items-center gap-3">
                  {notification.actionNeeded && notification.unread && (
                    <div className="flex gap-2">
                       <button className="bg-primary text-on-primary text-xs font-bold px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors">
                         Aprovar
                       </button>
                       <button className="bg-surface border border-white/10 text-white text-xs font-bold px-4 py-2 rounded-lg hover:bg-white/5 transition-colors">
                         Recusar
                       </button>
                    </div>
                  )}

                  {notification.unread && !notification.actionNeeded && (
                    <button 
                      onClick={() => handleMarkAsRead(notification.id)}
                      className="text-xs font-medium text-primary hover:underline flex items-center gap-1"
                    >
                      <CheckCheck className="w-3.5 h-3.5" />
                      Marcar como lida
                    </button>
                  )}
                </div>
              </div>

              <button 
                onClick={() => handleDismiss(notification.id)}
                className="absolute top-4 right-4 text-on-surface-variant hover:text-white p-1 rounded-md hover:bg-white/5 transition-colors"
                title="Remover"
              >
                <X className="w-4 h-4" />
              </button>
              
              {notification.unread && (
                <div className="absolute top-5 left-5 w-3 h-3 bg-primary rounded-full ring-4 ring-surface-container border border-surface shadow-sm" />
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
