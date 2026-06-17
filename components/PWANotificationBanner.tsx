'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bell, BellOff, X, Check, ShieldCheck, Sparkles } from 'lucide-react';
import { PWAService } from '@/modules/pwa/services';

export default function PWANotificationBanner() {
  const [showBanner, setShowBanner] = useState<boolean>(false);
  const [status, setStatus] = useState<'prompt' | 'granted' | 'denied' | 'success'>('prompt');
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Verificar si es la primera vez que abre la aplicación o el permiso no está otorgado
    const isFirstVisit = localStorage.getItem('notification_first_visit_prompt_shown') !== 'true';
    const currentPermission = PWAService.getNotificationPermissionStatus();

    // Si el permiso ya está otorgado por el navegador, marcamos el banner como listo y no lo mostramos de más
    if (currentPermission === 'granted') {
      localStorage.setItem('notification_first_visit_prompt_shown', 'true');
      return;
    }

    // Si es la primera visita o el permiso es 'default', mostramos el banner para invitar al usuario
    if (isFirstVisit || currentPermission === 'default') {
      // Retrasar sutilmente la aparición para lograr un efecto visualmente agradable
      const timer = setTimeout(() => {
        setShowBanner(true);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleEnableNotifications = async () => {
    setLoading(true);
    try {
      // Registrar e inscribir las notificaciones push usando el PWA Service
      const subscription = await PWAService.registerPushSubscription();
      const currentPermission = PWAService.getNotificationPermissionStatus();

      if (currentPermission === 'granted' || (subscription && subscription.permission === 'granted') || (subscription && subscription.fallbackMode)) {
        setStatus('success');
        localStorage.setItem('notification_first_visit_prompt_shown', 'true');

        // Disparar la Service Worker API nativa para lanzar la notificación de fondo que comprueba la permissão concedida
        if ('serviceWorker' in navigator) {
          navigator.serviceWorker.ready.then((registration) => {
            registration.showNotification('Permissão Concedida! 🔔', {
              body: 'Você agora receberá notificações push em segundo plano para eventos e tarefas importantes.',
              icon: '/icon-192x192.png',
              badge: '/icon-192x192.png',
              tag: 'pwa-permission',
              vibrate: [100, 50, 100],
              data: {
                url: '/notificacoes'
              }
            } as any);
          }).catch((err) => {
            console.warn('[PWA Banner] Erro ao disparar notificação com service worker:', err);
          });
        }

        // Dejar el banner verde de 'permissão concedida' visible por unos segundos y luego cerrarlo elegantemente
        setTimeout(() => {
          setShowBanner(false);
        }, 5000);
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
              className="bg-emerald-950/40 border border-emerald-500/30 shadow-2xl rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-4 overflow-hidden relative backdrop-blur-md"
              id="pwa-success-banner"
            >
              {/* Glow verde sutil */}
              <div className="absolute -top-12 -right-12 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
              
              <div className="flex gap-4 items-center">
                <div className="p-3 bg-emerald-500/20 rounded-xl text-emerald-400 flex-shrink-0 animate-scale-in">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="inline-block px-1.5 py-0.5 bg-emerald-500/10 text-[9px] font-mono font-bold text-emerald-400 rounded-md uppercase tracking-wider">
                      Service Worker Actived
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-white font-headline mt-1">
                    Permissão Concedida! 🎉
                  </h3>
                  <p className="text-xs text-emerald-300/80 mt-0.5">
                    Notificações push em segundo plano foram habilitadas. O banner informativo desaparecerá em alguns segundos.
                  </p>
                </div>
              </div>

              <button
                onClick={handleClose}
                className="text-emerald-300 hover:text-white p-1.5 hover:bg-emerald-500/10 rounded-lg transition-colors flex-shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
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
