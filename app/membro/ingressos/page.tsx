'use client';

import { Suspense, useState, useEffect } from "react";
import { useAppContext } from "@/contexts/AppContext";
import { useSearchParams } from "next/navigation";
import { 
  Ticket, 
  CalendarIcon, 
  CheckCircle, 
  Clock, 
  QrCode, 
  X, 
  Share2, 
  Check, 
  CreditCard,
  History,
  TrendingUp,
  AlertCircle,
  QrCode as QrIcon
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

function IngressosList() {
  const { currentUser, eventos, inscricoes, updateInscricao } = useAppContext();
  const searchParams = useSearchParams();
  
  // States
  const [selectedTicket, setSelectedTicket] = useState<any | null>(null);
  const [paymentTicket, setPaymentTicket] = useState<any | null>(null);
  const [isPaying, setIsPaying] = useState(false);
  const [paySuccess, setPaySuccess] = useState(false);

  const myUserId = currentUser?.id || '4'; // João Silva fallback
  const myInscricoes = inscricoes.filter(i => i.userId === myUserId);

  // Filters from search parameters
  const showQrOnly = searchParams.get('show_qr') === 'true';
  const forceHistory = searchParams.get('filter') === 'historial';

  // State filtering internally
  const [activeTab, setActiveTab] = useState<'ativos' | 'historial'>(forceHistory ? 'historial' : 'ativos');

  useEffect(() => {
    if (forceHistory) {
      setActiveTab('historial');
    } else {
      setActiveTab('ativos');
    }
  }, [forceHistory]);

  // If showQrOnly search param is true, preset first confirmed ticket as selected to present QR
  useEffect(() => {
    if (showQrOnly && myInscricoes.length > 0) {
      const confirmed = myInscricoes.find(i => i.statusPagamento === 'COMPLETO' || i.statusPagamento === 'ISENTO');
      if (confirmed) {
        setSelectedTicket(confirmed);
      }
    }
  }, [showQrOnly]);

  // Filter events based on active tab
  const filteredInscricoes = myInscricoes.filter(insc => {
    const evento = eventos.find(e => e.id === insc.eventoId);
    if (!evento) return false;

    // We can assume events are active if their status is not Closed, or custom checks.
    const isPastEvent = evento.status === 'FECHADO';

    if (activeTab === 'historial') {
      return isPastEvent;
    } else {
      return !isPastEvent;
    }
  });

  const triggerPayment = (insc: any) => {
    setPaymentTicket(insc);
    setPaySuccess(false);
    setIsPaying(false);
  };

  const handleConfirmMockPayment = () => {
    setIsPaying(true);
    setTimeout(() => {
      setIsPaying(false);
      setPaySuccess(true);
      
      // Update registration status to COMPLETO using AppContext updateInscricao
      if (updateInscricao && paymentTicket) {
        updateInscricao(paymentTicket.id, {
          statusPagamento: 'COMPLETO'
        });
      }
      
      setTimeout(() => {
        setPaymentTicket(null);
      }, 1500);
    }, 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header section with tabs */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold font-headline text-white" id="membro_ingressos_title">
            {activeTab === 'historial' ? 'Historial de Eventos' : 'Mis Inscripciones'}
          </h1>
          <p className="text-sm text-on-surface-variant mt-1">
            {activeTab === 'historial' 
              ? 'Consulte sus participaciones anteriores y certificados.' 
              : 'Gestione sus pases rápidos de acceso y códigos QR de Check-in.'}
          </p>
        </div>

        {/* Tab selector */}
        <div className="bg-surface-container border border-white/5 rounded-xl p-1 flex gap-1 w-full sm:w-auto">
          <button
            onClick={() => setActiveTab('ativos')}
            className={`flex-1 sm:flex-none px-4 py-2 rounded-lg text-xs font-bold transition-colors ${activeTab === 'ativos' ? 'bg-primary text-on-primary' : 'text-[#8a919e] hover:text-white'}`}
          >
            Activos ({myInscricoes.filter(i => {
              const ev = eventos.find(e => e.id === i.eventoId);
              return ev && ev.status !== 'FECHADO';
            }).length})
          </button>
          <button
            onClick={() => setActiveTab('historial')}
            className={`flex-1 sm:flex-none px-4 py-2 rounded-lg text-xs font-bold transition-colors ${activeTab === 'historial' ? 'bg-primary text-on-primary' : 'text-[#8a919e] hover:text-white'}`}
          >
            Historial ({myInscricoes.filter(i => {
              const ev = eventos.find(e => e.id === i.eventoId);
              return ev && ev.status === 'FECHADO';
            }).length})
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {filteredInscricoes.length === 0 ? (
          <div className="bg-surface-container border border-white/5 p-12 rounded-2xl text-center" id="empty_tickets_state">
             <Ticket className="w-16 h-16 text-on-surface-variant mx-auto mb-4 opacity-40 animate-pulse" />
             <h3 className="text-white font-bold text-lg mb-1">Nenhum ingresso</h3>
             <p className="text-sm text-on-surface-variant max-w-sm mx-auto">
               Você não possui contribuições ou registros {activeTab === 'historial' ? 'no histórico anterior' : 'ativos para os próximos eventos'}.
             </p>
          </div>
        ) : (
          filteredInscricoes.map(insc => {
            const evento = eventos.find(e => e.id === insc.eventoId);
            if (!evento) return null;

            const isPaid = insc.statusPagamento === 'COMPLETO' || insc.statusPagamento === 'ISENTO';

            return (
              <div key={insc.id} className="bg-surface-container border border-white/5 rounded-2xl overflow-hidden flex flex-col sm:flex-row hover:border-white/10 transition-colors">
                  <div className="w-full sm:w-32 h-32 bg-white/10 relative shrink-0">
                    <img src={evento.image || 'https://picsum.photos/seed/church/300/300'} alt={evento.name} className="absolute inset-0 w-full h-full object-cover" />
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between">
                     <div>
                       <div className="flex items-start justify-between gap-4">
                         <div>
                           <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-primary mb-1 block">
                             {evento.type === 'pago' ? 'Evento Pago' : 'Entrada Libre'}
                           </span>
                           <h3 className="font-bold text-lg text-white">{evento.name}</h3>
                         </div>
                         {insc.statusPagamento === 'PENDENTE' ? (
                            <span className="bg-error/10 text-error border border-error/20 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider shrink-0 flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              Pendente
                            </span>
                         ) : (
                            <span className="bg-green-500/10 text-green-400 border border-green-500/20 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider shrink-0 flex items-center gap-1">
                              <CheckCircle className="w-3 h-3" />
                              Confirmado
                            </span>
                         )}
                       </div>
                       <div className="flex flex-wrap gap-4 mt-3 text-sm text-on-surface-variant">
                          <div className="flex items-center gap-1.5 font-mono text-xs">
                            <CalendarIcon className="w-4 h-4 text-primary" />
                            {evento.date}
                          </div>
                       </div>
                     </div>

                     {/* Action to trigger QR scanner display */}
                     {isPaid && (
                       <div className="mt-4 flex gap-2">
                         <button 
                           onClick={() => setSelectedTicket(insc)}
                           className="flex items-center gap-2 px-3 py-1.5 bg-primary/10 hover:bg-primary/20 border border-primary/20 text-primary rounded-lg text-xs font-bold transition-all"
                         >
                           <QrIcon className="w-4 h-4" />
                           Mostrar Código QR de Acceso
                         </button>
                       </div>
                     )}
                  </div>
                  <div className="bg-[#0f1118] p-5 sm:w-44 border-t sm:border-t-0 sm:border-l border-white/5 flex flex-col justify-center items-center relative overflow-hidden">
                     <div className="absolute -left-2 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-[#07080b] hidden sm:block"></div>
                     <div className="absolute -right-2 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-[#07080b] hidden sm:block"></div>
                     <div className="absolute left-1/2 top-0 -translate-x-1/2 h-full border-l border-dashed border-white/10 hidden sm:block"></div>
                     
                     <div className="text-center w-full z-10 relative">
                        <p className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest mb-1">Cód. Inscrição</p>
                        <p className="font-mono text-white text-base tracking-wider">#{insc.id.slice(0,6).toUpperCase()}</p>
                        
                        {insc.statusPagamento === 'PENDENTE' ? (
                          <button 
                            onClick={() => triggerPayment(insc)}
                            className="mt-4 w-full py-2 bg-primary text-on-primary rounded-lg text-xs font-bold hover:bg-primary/90 transition-colors shadow-lg"
                          >
                            Pagar Compra
                          </button>
                        ) : (
                          <span className="block mt-4 text-xs font-bold text-on-surface-variant uppercase tracking-wider font-mono">
                            Código Activo
                          </span>
                        )}
                     </div>
                  </div>
              </div>
            )
          })
        )}
      </div>

      {/* Code QR Detail Dialog */}
      <AnimatePresence>
        {selectedTicket && (() => {
          const ev = eventos.find(e => e.id === selectedTicket.eventoId);
          return (
            <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-[100] flex items-center justify-center p-4">
              <motion.div 
                initial={{ opacity: 0, scale: 0.95, y: 15 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 15 }}
                className="bg-[#0c0d12] border border-white/10 p-6 md:p-8 rounded-[32px] w-full max-w-sm text-center relative shadow-2xl"
              >
                <button 
                  onClick={() => setSelectedTicket(null)}
                  className="absolute top-4 right-4 text-on-surface-variant hover:text-white p-1 rounded-full bg-white/5"
                >
                  <X className="w-5 h-5" />
                </button>

                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Ticket className="w-6 h-6 text-primary" />
                </div>

                <span className="text-[10px] font-mono uppercase tracking-wider text-primary font-bold">Check-in Digital</span>
                <h3 className="text-xl font-bold text-white mt-1">{ev?.name}</h3>
                <p className="text-xs text-on-surface-variant mt-1">{ev?.date}</p>

                {/* Simulated high-quality QR module representation */}
                <div className="my-6 bg-white p-4 rounded-2xl inline-block shadow-inner relative group select-none">
                  <div className="absolute inset-0 bg-primary/5 rounded-2xl pointer-events-none group-hover:bg-primary/0 transition-colors" />
                  {/* Generated QR Code lines simulation visually neat client-side */}
                  <div className="w-48 h-48 flex flex-col justify-between items-center bg-white p-1">
                    {/* Visual QR Code grids mockup */}
                    <div className="flex justify-between w-full h-[30%]">
                      <div className="w-[30%] h-full border-[6px] border-black bg-white flex items-center justify-center"><div className="w-[40%] h-[40%] bg-black"></div></div>
                      <div className="w-[30%] h-full flex flex-wrap gap-[4%] p-1">
                        <div className="w-[20%] h-[20%] bg-black"></div><div className="w-[20%] h-[20%] bg-black"></div><div className="w-[20%] h-[20%] bg-black"></div><div className="w-[20%] h-[20%] bg-black"></div>
                        <div className="w-[20%] h-[20%] bg-black"></div><div className="w-[20%] h-[20%] bg-black"></div><div className="w-[20%] h-[20%] bg-black"></div><div className="w-[20%] h-[20%] bg-black"></div>
                      </div>
                      <div className="w-[30%] h-full border-[6px] border-black bg-white flex items-center justify-center"><div className="w-[40%] h-[40%] bg-black"></div></div>
                    </div>
                    <div className="flex justify-between w-full h-[30%] my-1">
                      <div className="w-[30%] h-full flex flex-wrap gap-[4%] p-1">
                        <div className="w-[20%] h-[20%] bg-black"></div><div className="w-[20%] h-[20%] bg-black"></div><div className="w-[20%] h-[20%] bg-black text-white"></div><div className="w-[20%] h-[20%] bg-black"></div>
                      </div>
                      <div className="w-[30%] h-full bg-black rounded-sm flex items-center justify-center">
                        <div className="w-6 h-6 rounded-full bg-white flex items-center justify-center font-bold text-black text-[9px]">G12</div>
                      </div>
                      <div className="w-[30%] h-full flex flex-wrap gap-[5%] p-1">
                        <div className="w-[20%] h-[20%] bg-black"></div><div className="w-[20%] h-[20%] bg-black"></div><div className="w-[20%] h-[20%] bg-black"></div>
                      </div>
                    </div>
                    <div className="flex justify-between w-full h-[30%]">
                      <div className="w-[30%] h-full border-[6px] border-black bg-white flex items-center justify-center"><div className="w-[40%] h-[40%] bg-black"></div></div>
                      <div className="w-[30%] h-full flex flex-wrap gap-[4%] p-1">
                        <div className="w-[20%] h-[20%] bg-black gallery-item"></div><div className="w-[20%] h-[20%] bg-black gap-[5%]"></div>
                      </div>
                      <div className="w-[30%] h-full flex flex-col justify-end p-1"><div className="w-4 h-4 bg-black"></div></div>
                    </div>
                  </div>
                </div>

                <div className="bg-[#12131a] rounded-xl p-3 border border-white/5 mb-6">
                  <span className="block text-[9px] uppercase tracking-wider font-mono text-on-surface-variant font-bold">Estado del Código</span>
                  <span className="inline-flex items-center gap-1.5 text-xs text-green-400 font-bold mt-1 uppercase tracking-widest font-mono">
                    <span className="w-2 h-2 rounded-full bg-green-400 animate-ping"></span>
                    Activo / Listo para Escaneo
                  </span>
                </div>

                <p className="text-xs text-on-surface-variant max-w-xs mx-auto">
                  Apresente este código QR único no guichê de credenciamento do evento para registrar instantaneamente a sua presença.
                </p>
              </motion.div>
            </div>
          );
        })()}
      </AnimatePresence>

      {/* Online Payments Checkout Gate Modal */}
      <AnimatePresence>
        {paymentTicket && (() => {
          const ev = eventos.find(e => e.id === paymentTicket.eventoId);
          return (
            <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-[100] flex items-center justify-center p-4">
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-[#0c0d12] border border-white/10 p-6 md:p-8 rounded-[32px] w-full max-w-md shadow-2xl relative"
              >
                {!paySuccess ? (
                  <>
                    <button 
                      onClick={() => setPaymentTicket(null)}
                      className="absolute top-4 right-4 text-on-surface-variant hover:text-white p-1 rounded-full bg-white/5"
                    >
                      <X className="w-5 h-5" />
                    </button>

                    <h2 className="text-xl font-bold font-headline text-white mb-2 flex items-center gap-2">
                      <CreditCard className="w-5 h-5 text-primary" />
                      Pasarela de Pagos
                    </h2>
                    <p className="text-sm text-on-surface-variant mb-6">
                      Sincronizando de forma segura com o faturamento G12.
                    </p>

                    <div className="bg-[#12131a] border border-white/5 rounded-xl p-4 mb-6 space-y-2">
                       <span className="text-[10px] font-mono uppercase tracking-wider text-[#8a919e]">Evento Selecionado</span>
                       <h3 className="font-bold text-white text-sm">{ev?.name}</h3>
                       <div className="pt-2 border-t border-white/5 flex justify-between items-center">
                         <span className="text-xs text-on-surface-variant">Valor Total do Ingresso</span>
                         <span className="text-xl font-mono font-bold text-primary">R$ {paymentTicket.valorPago?.toFixed(2).replace('.', ',')}</span>
                       </div>
                    </div>

                    {/* PIX generation mockup simulated */}
                    <div className="space-y-4">
                       <div className="bg-surface-container border border-white/10 rounded-xl p-4 flex items-center gap-4">
                          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-bold font-mono text-sm">
                             PIX
                          </div>
                          <div className="flex-1 text-left">
                            <span className="block text-xs font-bold text-white">Pagamento Instantâneo</span>
                            <span className="text-[10px] text-on-surface-variant block">Liberação imediata da inscrição e geração do QR</span>
                          </div>
                       </div>
                    </div>

                    <div className="mt-8 flex gap-3">
                      <button 
                        onClick={() => setPaymentTicket(null)}
                        className="flex-1 py-3 bg-[#12131a] border border-white/10 text-white rounded-lg font-bold text-sm hover:bg-white/5 transition-colors"
                      >
                        Cancelar
                      </button>
                      <button 
                        onClick={handleConfirmMockPayment}
                        disabled={isPaying}
                        className="flex-1 py-3 bg-primary text-on-primary rounded-lg font-bold text-sm hover:bg-primary/90 transition-colors flex items-center justify-center gap-2"
                      >
                        {isPaying ? (
                          <>
                            <span className="w-4 h-4 border-2 border-on-primary/30 border-t-on-primary rounded-full animate-spin"></span>
                            Processando...
                          </>
                        ) : 'Confirmar & Pagar'}
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="text-center py-6">
                     <div className="w-16 h-16 bg-green-500/10 border border-green-500/20 text-green-400 rounded-full flex items-center justify-center mx-auto mb-4 scale-110">
                        <Check className="w-8 h-8" />
                     </div>
                     <h2 className="text-xl font-bold font-headline text-white mb-2">Pagamento Confirmado!</h2>
                     <p className="text-sm text-on-surface-variant max-w-xs mx-auto mb-2">
                       Sua inscrição foi confirmada e as credenciais foram registradas no Supabase.
                     </p>
                     <span className="text-[10px] bg-green-500/10 text-green-400 px-3 py-1 rounded-full font-mono uppercase font-bold tracking-wider">
                        Check-in QR Gerado
                     </span>
                  </div>
                )}
              </motion.div>
            </div>
          );
        })()}
      </AnimatePresence>
    </div>
  )
}

export default function MembroIngressos() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex flex-col items-center justify-center">
        <div className="w-8 h-8 border-4 border-[#f8b700]/30 border-t-[#f8b700] rounded-full animate-spin" />
      </div>
    }>
      <IngressosList />
    </Suspense>
  )
}
