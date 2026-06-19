'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bell, BellOff, X, Check, ShieldCheck, Sparkles, Settings, Clock, Trash2, BellRing, Plus, ChevronDown, ChevronUp, Sliders } from 'lucide-react';
import { PWAService } from '@/modules/pwa/services';
import { useAppContext } from '@/contexts/AppContext';

interface CustomReminder {
  id: string;
  eventId: string;
  eventTitle: string;
  delayMs: number;
  delayLabel: string;
  message: string;
  scheduledAt: string;
}

export default function PWANotificationBanner() {
  const { eventos } = useAppContext();
  const [showBanner, setShowBanner] = useState<boolean>(false);
  const [status, setStatus] = useState<'prompt' | 'granted' | 'denied' | 'success'>('prompt');
  const [loading, setLoading] = useState<boolean>(false);

  // States for custom PWA event reminders
  const [isPanelExpanded, setIsPanelExpanded] = useState<boolean>(false);
  const [selectedEventId, setSelectedEventId] = useState<string>('');
  const [customEventTitle, setCustomEventTitle] = useState<string>('');
  const [reminderDelay, setReminderDelay] = useState<string>('5000'); // defaults to 5s fast test
  const [customDelayMinutes, setCustomDelayMinutes] = useState<string>('15');
  const [reminderMessage, setReminderMessage] = useState<string>('');
  const [scheduledReminders, setScheduledReminders] = useState<CustomReminder[]>([]);
  const [formError, setFormError] = useState<string>('');
  const [successMsg, setSuccessMsg] = useState<string>('');

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const isFirstVisit = localStorage.getItem('notification_first_visit_prompt_shown') !== 'true';
    const currentPermission = PWAService.getNotificationPermissionStatus();

    // If permission already granted, show the banner collapsed but in settings/success state so they can configure reminders
    if (currentPermission === 'granted') {
      setStatus('success');
      setShowBanner(true);
      
      // Load saved reminders from localStorage
      const saved = localStorage.getItem('tdc_pwa_custom_reminders');
      if (saved) {
        try {
          setScheduledReminders(JSON.parse(saved));
        } catch (e) {
          console.error('[PWA Banner] Erro ao carregar lembretes:', e);
        }
      }
      return;
    }

    if (isFirstVisit || currentPermission === 'default') {
      const timer = setTimeout(() => {
        setShowBanner(true);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleEnableNotifications = async () => {
    setLoading(true);
    try {
      const subscription = await PWAService.registerPushSubscription();
      const currentPermission = PWAService.getNotificationPermissionStatus();

      if (currentPermission === 'granted' || (subscription && subscription.permission === 'granted') || (subscription && subscription.fallbackMode)) {
        setStatus('success');
        localStorage.setItem('notification_first_visit_prompt_shown', 'true');

        // Só dispara a notificação real se o navegador realmente concedeu permissão nativa.
        // Em modo de simulação/iframe (fallbackMode) a permissão nativa não existe e
        // chamar showNotification lançaria "No notification permission has been granted".
        const hasNativePermission =
          typeof Notification !== 'undefined' && Notification.permission === 'granted';

        if ('serviceWorker' in navigator && hasNativePermission) {
          navigator.serviceWorker.ready
            .then((registration) => {
              return registration.showNotification('Permissão Concedida! 🔔', {
                body: 'Você agora receberá notificações push em segundo plano para eventos e tarefas importantes.',
                icon: '/icon-192x192.png',
                badge: '/icon-192x192.png',
                tag: 'pwa-permission',
                vibrate: [100, 50, 100],
                data: {
                  url: '/notificacoes'
                }
              } as any);
            })
            .catch((err) => {
              console.warn('[PWA Banner] Erro ao disparar notificação com service worker:', err);
            });
        }
      } else {
        setStatus('denied');
        setTimeout(() => {
          setShowBanner(false);
        }, 3000);
      }
    } catch (error) {
      console.error('[PWA Banner] Falha ao ativar notificações:', error);
      setStatus('denied');
      setTimeout(() => {
        setShowBanner(false);
      }, 3500);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    localStorage.setItem('notification_first_visit_prompt_shown', 'true');
    setShowBanner(false);
  };

  const handleAddReminder = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setSuccessMsg('');

    // Determine event title
    let title = '';
    if (selectedEventId === 'custom') {
      if (!customEventTitle.trim()) {
        setFormError('Por favor, informe o título customizado do evento.');
        return;
      }
      title = customEventTitle.trim();
    } else if (selectedEventId) {
      const ev = eventos.find(event => event.id === selectedEventId);
      title = ev ? ev.name : 'Evento PWA';
    } else {
      setFormError('Por favor, selecione um evento da lista ou digite um customizado.');
      return;
    }

    if (!reminderMessage.trim()) {
      setFormError('Escreva uma mensagem ou lembrete para as notificações.');
      return;
    }

    // Determine delay in ms
    let delayMs = 5000;
    let label = '5 segundos';

    if (reminderDelay === '60000') {
      delayMs = 60000;
      label = '1 minuto';
    } else if (reminderDelay === '300000') {
      delayMs = 300000;
      label = '5 minutos';
    } else if (reminderDelay === '3600000') {
      delayMs = 3600000;
      label = '1 hora';
    } else if (reminderDelay === '86400000') {
      delayMs = 86400000;
      label = '1 dia';
    } else if (reminderDelay === 'custom') {
      const mins = Number(customDelayMinutes);
      if (isNaN(mins) || mins <= 0) {
        setFormError('Informe um intervalo de tempo válido e maior que zero para o lembrete.');
        return;
      }
      delayMs = mins * 60 * 1000;
      label = `${mins} minutos`;
    }

    try {
      const scheduledAt = new Date().toISOString();
      const newReminder: CustomReminder = {
        id: Math.random().toString(36).substring(2, 9),
        eventId: selectedEventId,
        eventTitle: title,
        delayMs,
        delayLabel: label,
        message: reminderMessage.trim(),
        scheduledAt
      };

      // Set native / push schedule simulation via PWAService
      const success = await PWAService.scheduleSimulatedPush(
        `Lembrete: ${title} 🔔`,
        reminderMessage.trim(),
        delayMs
      );

      if (success) {
        const updated = [newReminder, ...scheduledReminders];
        setScheduledReminders(updated);
        localStorage.setItem('tdc_pwa_custom_reminders', JSON.stringify(updated));

        // Reset inputs
        setCustomEventTitle('');
        setReminderMessage('');
        setSuccessMsg(`Lembrete agendado para disparar em ${label}! 🎉`);
        setTimeout(() => setSuccessMsg(''), 4000);
      } else {
        setFormError('Houve um problema ao agendar a notificação simulada de segundo plano.');
      }
    } catch (err) {
      console.error(err);
      setFormError('Algum erro ocorreu ao salvar o lembrete.');
    }
  };

  const handleRemoveReminder = (id: string) => {
    const updated = scheduledReminders.filter(r => r.id !== id);
    setScheduledReminders(updated);
    localStorage.setItem('tdc_pwa_custom_reminders', JSON.stringify(updated));
  };

  const handleTestImmediately = async (reminder: CustomReminder) => {
    try {
      await PWAService.scheduleSimulatedPush(
        `Teste Imediato: ${reminder.eventTitle} 🔔`,
        reminder.message,
        1000 // 1s
      );
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <AnimatePresence>
      {showBanner && (
        <motion.div
          initial={{ opacity: 0, y: -50, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 0.95 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-4xl mx-auto px-4 sm:px-6 pt-4 relative z-[100]"
          id="pwa-notification-prompt-banner"
        >
          {status === 'prompt' && (
            <div className="bg-surface-container-high border border-primary/20 shadow-xl rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 overflow-hidden relative">
              {/* Efeito luminoso de fondo sutil */}
              <div className="absolute -top-12 -left-12 w-32 h-32 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
              
              <div className="flex gap-4 items-start relative z-10">
                <div className="p-3 bg-primary/15 rounded-xl text-primary flex-shrink-0">
                  <Bell className="w-6 h-6 animate-bounce" style={{ animationDuration: '3s' }} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white font-headline">
                    Não perca nenhuma atualização ministerial!
                  </h3>
                  <p className="text-xs text-on-surface-variant mt-1 max-w-xl">
                    Ative as notificações em segundo plano para receber alertas instantâneos de novos cultos, pedidos de discipulado e eventos da sua célula em tempo real.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 sm:self-center relative z-10 ml-auto sm:ml-0">
                <button
                  onClick={handleClose}
                  className="px-3 py-2 text-xs font-bold text-on-surface-variant hover:text-white hover:bg-white/5 rounded-lg transition-colors"
                >
                  Agora Não
                </button>
                <button
                  onClick={handleEnableNotifications}
                  disabled={loading}
                  className="px-5 py-2.5 bg-primary text-on-primary hover:bg-primary-hover active:scale-95 text-xs font-bold rounded-xl shadow-lg shadow-primary/20 transition-all flex items-center gap-1.5 disabled:opacity-50"
                >
                  {loading ? (
                    <div className="w-4 h-4 border-2 border-on-primary border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5" />
                      Ativar Notificações
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {status === 'success' && (
            <motion.div
              layoutId="pwa-banner-card"
              className="bg-surface-container-high border border-white/5 shadow-2xl rounded-2xl p-4 sm:p-5 flex flex-col gap-4 overflow-hidden relative backdrop-blur-md"
              id="pwa-success-banner"
            >
              {/* Glow verde sutil */}
              <div className="absolute -top-12 -right-12 w-32 h-32 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
              
              <div className="flex items-start justify-between gap-4">
                <div className="flex gap-4 items-center">
                  <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400 flex-shrink-0">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="inline-block px-1.5 py-0.5 bg-emerald-500/10 text-[9px] font-mono font-bold text-emerald-400 rounded-md uppercase tracking-wider">
                        Notificações Ativas
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-white font-headline mt-1">
                      Central de Notificações PWA G12 🔔
                    </h3>
                    <p className="text-xs text-on-surface-variant">
                      Configure alertas e lembretes personalizados para as reuniões, cultos e eventos ministrados.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setIsPanelExpanded(!isPanelExpanded)}
                    title="Configurar Lembretes"
                    className="p-2 bg-white/5 hover:bg-white/10 text-on-surface rounded-xl transition-all border border-white/5 active:scale-95 flex items-center gap-1.5 text-xs font-bold"
                  >
                    <Sliders className="w-4 h-4 text-primary" />
                    <span>{isPanelExpanded ? 'Ocultar Opções' : 'Configurar Lembretes'}</span>
                    {isPanelExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    onClick={handleClose}
                    className="text-on-surface-variant hover:text-white p-1.5 hover:bg-white/5 rounded-lg transition-colors flex-shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Collapsed view summary of Scheduled Reminders */}
              {!isPanelExpanded && scheduledReminders.length > 0 && (
                <div className="bg-white/5 border border-white/5 rounded-xl px-4 py-2 flex items-center justify-between text-xs font-mono text-primary/90 mt-1">
                  <span className="flex items-center gap-1.5">
                    <BellRing className="w-3.5 h-3.5 animate-pulse text-emerald-400" />
                    Você possui {scheduledReminders.length} lembrete{scheduledReminders.length > 1 ? 's' : ''} ativo{scheduledReminders.length > 1 ? 's' : ''} aguardando.
                  </span>
                  <button 
                    onClick={() => setIsPanelExpanded(true)}
                    className="text-white hover:underline text-[10px]"
                  >
                    Gerenciar
                  </button>
                </div>
              )}

              {/* Extended panel with Forms & Active list */}
              {isPanelExpanded && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3 }}
                  className="border-t border-white/5 pt-4 mt-2 flex flex-col gap-5 overflow-hidden"
                >
                  <form onSubmit={handleAddReminder} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-3">
                      <div>
                        <label className="block text-[11px] font-bold font-mono uppercase tracking-wider text-on-surface-variant mb-1.5">
                          Selecionar Evento Ministerial *
                        </label>
                        <select
                          value={selectedEventId}
                          onChange={(e) => {
                            setSelectedEventId(e.target.value);
                            if (e.target.value !== 'custom') setCustomEventTitle('');
                          }}
                          className="w-full bg-surface-container border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white outline-none focus:border-primary transition-colors font-mono"
                        >
                          <option value="">-- Selecione o Evento --</option>
                          {eventos.map(ev => (
                            <option key={ev.id} value={ev.id}>
                              {ev.name} ({ev.date})
                            </option>
                          ))}
                          <option value="custom">Outro Evento (Digitar Título...)</option>
                        </select>
                      </div>

                      {selectedEventId === 'custom' && (
                        <div>
                          <label className="block text-[11px] font-bold font-mono uppercase tracking-wider text-on-surface-variant mb-1">
                            Título do Evento Customizado *
                          </label>
                          <input
                            type="text"
                            placeholder="Ex: Reunião Geral de Célula"
                            value={customEventTitle}
                            onChange={(e) => setCustomEventTitle(e.target.value)}
                            className="w-full bg-surface-container border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white outline-none focus:border-primary transition-colors font-mono"
                          />
                        </div>
                      )}

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[11px] font-bold font-mono uppercase tracking-wider text-on-surface-variant mb-1.5">
                            Tempo Antecedência *
                          </label>
                          <select
                            value={reminderDelay}
                            onChange={(e) => setReminderDelay(e.target.value)}
                            className="w-full bg-surface-container border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white outline-none focus:border-primary transition-colors font-mono"
                          >
                            <option value="5000">5 segundos (Teste Rápido)</option>
                            <option value="60000">1 minuto</option>
                            <option value="300000">5 minutos</option>
                            <option value="3600000">1 hora</option>
                            <option value="86400000">1 dia</option>
                            <option value="custom">Minutos Customizados</option>
                          </select>
                        </div>

                        {reminderDelay === 'custom' && (
                          <div>
                            <label className="block text-[11px] font-bold font-mono uppercase tracking-wider text-on-surface-variant mb-1">
                              Minutos *
                            </label>
                            <input
                              type="number"
                              min="1"
                              value={customDelayMinutes}
                              onChange={(e) => setCustomDelayMinutes(e.target.value)}
                              className="w-full bg-surface-container border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white outline-none focus:border-primary transition-colors font-mono"
                            />
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col justify-between gap-3">
                      <div>
                        <label className="block text-[11px] font-bold font-mono uppercase tracking-wider text-on-surface-variant mb-1.5">
                          Mensagem / Descrição do Lembrete *
                        </label>
                        <textarea
                          rows={3}
                          placeholder="Ex: O Culto Iniciará em breve! Traga mais 1 discípulo consertado e louve..."
                          value={reminderMessage}
                          onChange={(e) => setReminderMessage(e.target.value)}
                          className="w-full bg-surface-container border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white outline-none focus:border-primary transition-colors font-mono resize-none"
                        />
                      </div>

                      <div>
                        {formError && (
                          <p className="text-red-400 text-[10px] font-mono mb-2">{formError}</p>
                        )}
                        {successMsg && (
                          <p className="text-emerald-400 text-[10px] font-mono mb-2">{successMsg}</p>
                        )}

                        <button
                          type="submit"
                          className="w-full py-2 bg-primary hover:bg-primary-hover active:scale-[98] text-on-primary text-xs font-bold rounded-lg transition-transform flex items-center justify-center gap-2"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          Salvar e Disparar Lembrete PWA
                        </button>
                      </div>
                    </div>
                  </form>

                  {/* List of Scheduled Reminders */}
                  <div className="border-t border-white/5 pt-3">
                    <h4 className="text-[10px] font-bold font-mono uppercase tracking-widest text-primary/90 mb-2 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-primary" />
                      {"Fila de Lembretes do Dispositivo (\"Background PWA Scheduler\")"}
                    </h4>

                    {scheduledReminders.length === 0 ? (
                      <p className="text-[11px] text-on-surface-variant font-mono italic">
                        Nenhum lembrete configurado no cache PWA local.
                      </p>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
                        {scheduledReminders.map((rem) => (
                          <div 
                            key={rem.id}
                            className="bg-white/5 border border-white/5 p-2.5 rounded-xl flex justify-between items-start gap-4 hover:border-white/10 transition-colors"
                          >
                            <div className="flex-1 min-w-0">
                              <p className="text-[11px] font-bold text-white truncate font-headline flex items-center gap-1">
                                <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse flex-shrink-0" />
                                {rem.eventTitle}
                              </p>
                              <p className="text-[10px] text-on-surface-variant font-mono mt-0.5 truncate italic">
                                &quot;{rem.message}&quot;
                              </p>
                              <div className="flex items-center gap-2 mt-1">
                                <span className="text-[9px] font-bold font-mono px-1.5 py-0.5 bg-primary/10 text-primary border border-primary/20 rounded">
                                  Em {rem.delayLabel}
                                </span>
                                <span className="text-[8px] text-zinc-500 font-mono">
                                  {new Date(rem.scheduledAt).toLocaleTimeString()}
                                </span>
                              </div>
                            </div>

                            <div className="flex items-center gap-1 flex-shrink-0">
                              <button
                                onClick={() => handleTestImmediately(rem)}
                                title="Testar agora (Atraso 1s)"
                                className="p-1 hover:bg-primary/20 text-primary hover:text-white rounded-md transition-colors text-[9px] font-bold font-mono uppercase tracking-tight border border-primary/10"
                              >
                                Testar ok
                              </button>
                              <button
                                onClick={() => handleRemoveReminder(rem.id)}
                                title="Excluir Lembrete"
                                className="p-1 hover:bg-red-500/10 text-red-400 hover:text-white rounded-md transition-colors"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}

          {status === 'denied' && (
            <div className="bg-error/10 border border-error/20 shadow-xl rounded-2xl p-4 flex items-center justify-between gap-4">
              <div className="flex gap-3 items-center">
                <div className="p-2 bg-error/10 rounded-xl text-error">
                  <BellOff className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-white font-headline">
                    Permissão Indisponível ou Recusada
                  </h3>
                  <p className="text-[11px] text-on-surface-variant mt-0.5">
                    Não foi possível ativar. Você pode habilitar manualmente nas configurações do navegador.
                  </p>
                </div>
              </div>
              <button
                onClick={handleClose}
                className="text-on-surface-variant hover:text-white p-1.5 hover:bg-white/5 rounded-lg transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
