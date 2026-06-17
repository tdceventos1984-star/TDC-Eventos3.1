'use client';

import React, { useState, useEffect } from 'react';
import { 
  Bell, 
  CheckCircle, 
  MessageSquare, 
  AlertTriangle, 
  Calendar,
  X,
  CheckCheck,
  BellRing,
  Check
} from 'lucide-react';
import { PWAService } from '@/modules/pwa/services';

const initialMemberNotifications = [
  {
    id: 1,
    title: '¡Bienvenido a la Iglesia TDC!',
    message: 'Su cuenta ha sido configurada excelentemente. Complete su perfil para participar activamente.',
    time: 'Hace 5 minutos',
    type: 'info',
    unread: true,
    icon: BellRing,
    color: 'text-primary',
    bg: 'bg-primary/10'
  },
  {
    id: 2,
    title: 'Recibo de Pago Aprobado',
    message: 'Su pago de inscripción para el "Congreso Joven" fue confirmado dinámicamente.',
    time: 'Hace 2 horas',
    type: 'payment',
    unread: true,
    icon: CheckCircle,
    color: 'text-green-400',
    bg: 'bg-green-500/10'
  },
  {
    id: 3,
    title: 'Nuevo Evento Abierto',
    message: 'Se ha habilitado la reserva de entradas para la "Conquistadores de Fe: Convención". ¡Asegure su cupo!',
    time: 'Hace 1 día',
    type: 'event',
    unread: false,
    icon: Calendar,
    color: 'text-blue-400',
    bg: 'bg-blue-500/10'
  }
];

export default function MembroNotificacoes() {
  const [notifications, setNotifications] = useState(initialMemberNotifications);
  const [filter, setFilter] = useState('all'); // all, unread
  const [notificationPermission, setNotificationPermission] = useState<string>('default');
  const [loading, setLoading] = useState<boolean>(false);
  const [successMsg, setSuccessMsg] = useState<string>('');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setNotificationPermission(PWAService.getNotificationPermissionStatus());
    }
  }, []);

  const handleEnablePush = async () => {
    setLoading(true);
    setSuccessMsg('');
    try {
      const granted = await PWAService.requestNotificationPermission();
      setNotificationPermission(granted ? 'granted' : 'denied');
      if (granted) {
        setSuccessMsg('¡Notificaciones Push activadas con éxito!');
        // Add a simulator notification
        setNotifications(prev => [
          {
            id: Date.now(),
            title: 'Suscripción Instantánea',
            message: 'Has activado las alertas móviles G12 para check-ins y mensajes de líderes.',
            time: 'Ahora',
            type: 'info',
            unread: true,
            icon: Bell,
            color: 'text-primary',
            bg: 'bg-primary/10'
          },
          ...prev
        ]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, unread: false })));
  };

  const handleDismiss = (id: number) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const filteredList = notifications.filter(n => {
    if (filter === 'unread') return n.unread;
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold font-headline text-white" id="membro_notificacoes_title">Notificaciones</h1>
          <p className="text-sm text-on-surface-variant mt-1">Manténgase al día con boletines, alertas de pagos y accesos.</p>
        </div>
        
        {notifications.some(n => n.unread) && (
          <button 
            onClick={handleMarkAllRead}
            className="text-xs font-bold text-primary hover:text-primary/90 flex items-center gap-1.5 transition-colors self-end sm:self-auto"
          >
            <CheckCheck className="w-4 h-4" />
            Marcar todas como leídas
          </button>
        )}
      </div>

      {notificationPermission !== 'granted' && (
        <div className="bg-[#0c0d12] border border-primary/20 rounded-2xl p-5 flex flex-col md:flex-row items-start md:items-center gap-4 shadow-xl">
           <div className="w-12 h-12 rounded-xl bg-primary/15 flex items-center justify-center shrink-0">
             <BellRing className="w-6 h-6 text-primary animate-bounce" />
           </div>
           <div className="flex-1 space-y-1">
             <h4 className="font-bold text-white text-sm">Habilitar Alertas Inmediatas</h4>
             <p className="text-xs text-on-surface-variant max-w-xl">
               Reciba recordatorios automáticos de check-in y avisos de líderes directamente en su teléfono o computadora en tiempo real.
             </p>
           </div>
           <button 
             onClick={handleEnablePush}
             disabled={loading}
             className="w-full md:w-auto bg-primary hover:bg-primary/95 text-on-primary text-xs font-bold px-4 py-2.5 rounded-lg transition-colors cursor-pointer shrink-0 disabled:opacity-50"
           >
             {loading ? 'Activando...' : 'Habilitar Notificaciones'}
           </button>
        </div>
      )}

      {successMsg && (
        <div className="bg-green-500/10 border border-green-500/20 text-green-400 p-4 rounded-xl text-xs font-bold flex items-center gap-2">
           <Check className="w-4 h-4" />
           {successMsg}
        </div>
      )}

      <div className="bg-[#0c0d12]/80 backdrop-blur-xl border border-white/5 rounded-2xl p-4">
         <div className="flex gap-2 mb-4 border-b border-white/5 pb-4">
            <button 
              onClick={() => setFilter('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${filter === 'all' ? 'bg-white/10 text-white' : 'text-on-surface-variant hover:text-white'}`}
            >
              Todas
            </button>
            <button 
              onClick={() => setFilter('unread')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${filter === 'unread' ? 'bg-primary/15 text-primary' : 'text-on-surface-variant hover:text-white'}`}
            >
              No leídas
            </button>
         </div>

         {filteredList.length === 0 ? (
           <div className="text-center py-12 text-on-surface-variant">
              <Bell className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p className="text-sm">No tienes más notificaciones por el momento.</p>
           </div>
         ) : (
           <div className="divide-y divide-white/5">
              {filteredList.map((item) => {
                const IconComponent = item.icon;
                return (
                  <div key={item.id} className={`py-4 flex gap-4 transition-colors relative group ${item.unread ? 'bg-white/[0.01]' : ''}`}>
                     <div className={`w-10 h-10 rounded-xl ${item.bg} flex items-center justify-center shrink-0`}>
                        <IconComponent className={`w-5 h-5 ${item.color}`} />
                     </div>
                     <div className="flex-1 text-left space-y-1 pr-6">
                        <div className="flex items-center gap-2">
                           <h4 className={`text-sm font-bold ${item.unread ? 'text-white font-semibold' : 'text-[#e2e8f0]'}`}>{item.title}</h4>
                           {item.unread && (
                             <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                           )}
                        </div>
                        <p className="text-xs text-on-surface-variant leading-relaxed">{item.message}</p>
                        <span className="block text-[10px] font-mono text-on-surface-variant font-bold">{item.time}</span>
                     </div>
                     <button 
                       onClick={() => handleDismiss(item.id)}
                       className="opacity-0 group-hover:opacity-100 absolute top-4 right-2 text-on-surface-variant hover:text-white p-1 rounded transition-opacity"
                     >
                        <X className="w-4 h-4" />
                     </button>
                  </div>
                );
              })}
           </div>
         )}
      </div>
    </div>
  );
}
