'use client';

import { Suspense, useState, useEffect, useRef } from "react";
import { useAppContext } from "@/contexts/AppContext";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import { 
  Ticket, 
  CalendarIcon, 
  CheckCircle, 
  Clock, 
  X, 
  Share2, 
  Check, 
  CreditCard,
  History,
  TrendingUp,
  AlertCircle,
  Camera,
  Loader2,
  QrCode as QrIcon
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

// Robust dynamic helper to parse dates like "15-17 Nov, 2026", "12 Dez, 2026", or standard ISO string formats
function isEventPast(dateStr: string): boolean {
  if (!dateStr) return false;
  
  // Try parsing as ISO format if possible
  const isoMatch = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) {
    const d = new Date(dateStr);
    if (!isNaN(d.getTime())) {
      d.setHours(23, 59, 59, 999);
      return d.getTime() < Date.now();
    }
  }

  try {
    const cleanStr = dateStr.trim();
    const parts = cleanStr.split(',');
    if (parts.length === 2) {
      const year = parseInt(parts[1].trim(), 10);
      const dayAndMonth = parts[0].trim();
      const dmParts = dayAndMonth.split(/\s+/);
      if (dmParts.length === 2) {
        const dayPart = dmParts[0].trim();
        const monthPart = dmParts[1].trim().toLowerCase();
        
        let day = 1;
        if (dayPart.includes('-')) {
          const range = dayPart.split('-');
          day = parseInt(range[range.length - 1].trim(), 10);
        } else {
          day = parseInt(dayPart, 10);
        }

        const monthsMap: Record<string, number> = {
          jan: 0,
          feb: 1, fev: 1,
          mar: 2,
          apr: 3, abr: 3,
          may: 4, mai: 4,
          jun: 5,
          jul: 6,
          aug: 7, ago: 7,
          sep: 8, set: 8,
          oct: 9, out: 9,
          nov: 10,
          dec: 11, dez: 11
        };

        const month = monthsMap[monthPart.substring(0, 3)] ?? 0;
        const eventDate = new Date(year, month, day, 23, 59, 59, 999);
        return eventDate.getTime() < Date.now();
      }
    }
  } catch (e) {
    console.error("Error parsing custom event date:", e);
  }

  const parsed = Date.parse(dateStr);
  if (!isNaN(parsed)) {
    return parsed < Date.now();
  }

  return false;
}

// Play a quick satisfying QR-detected "beep" tone using native client Web Audio API
function playScannerBeep() {
  try {
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1200, ctx.currentTime);
    
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    osc.start();
    osc.stop(ctx.currentTime + 0.15);
  } catch (e) {
    console.warn("Audio Context not allowed or blocked by gesture:", e);
  }
}

function IngressosList() {
  const { currentUser, eventos, inscricoes, updateInscricao } = useAppContext();
  const searchParams = useSearchParams();
  
  // States
  const [selectedTicket, setSelectedTicket] = useState<any | null>(null);
  const [paymentTicket, setPaymentTicket] = useState<any | null>(null);
  const [isPaying, setIsPaying] = useState(false);
  const [paySuccess, setPaySuccess] = useState(false);

  // QR Scanner States
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [scannerLoading, setScannerLoading] = useState(false);
  const [scannerVideoError, setScannerVideoError] = useState(false);
  const [scannedSuccess, setScannedSuccess] = useState(false);
  const [scannedTicketName, setScannedTicketName] = useState("");
  const [checkedInTickets, setCheckedInTickets] = useState<string[]>([]);
  
  // Use a Ref to keep track of the stream to avoid useEffect dependency warnings
  const cameraStreamRef = useRef<MediaStream | null>(null);

  const myUserId = currentUser?.id || '4'; // João Silva fallback
  const myInscricoes = inscricoes.filter(i => i.userId === myUserId);

  // Statistics & Recharts calculations for the participation Rate Doughnut chart
  const totalInscricoesCount = myInscricoes.length;
  const checkedInCount = myInscricoes.filter(i => checkedInTickets.includes(i.id)).length;
  const uncheckedInCount = Math.max(0, totalInscricoesCount - checkedInCount);
  const participationRate = totalInscricoesCount > 0 ? Math.round((checkedInCount / totalInscricoesCount) * 100) : 0;

  const chartData = totalInscricoesCount > 0 ? [
    { name: "Checked In", value: checkedInCount, color: "#10b981" },
    { name: "Pendente", value: uncheckedInCount, color: "#374151" }
  ] : [
    { name: "Sem Inscrições", value: 1, color: "#1f2937" }
  ];

  // Filters from search parameters
  const showQrOnly = searchParams.get('show_qr') === 'true';
  const forceHistory = searchParams.get('filter') === 'historial';

  // State filtering internally
  const [activeTab, setActiveTab] = useState<'ativos' | 'historial'>(forceHistory ? 'historial' : 'ativos');

  // Load persistence for checked-in records & synchronize tab
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('tdc_pwa_checked_in_tickets');
      if (saved) {
        try {
          setCheckedInTickets(JSON.parse(saved));
        } catch (e) {
          console.error("Error loading checked list:", e);
        }
      }
    }
  }, []);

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
  }, [showQrOnly, myInscricoes]);

  // Handle live camera capture stream binding for QR Scanner
  useEffect(() => {
    if (isScannerOpen) {
      setScannerVideoError(false);
      setScannerLoading(true);
      
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } })
          .then((stream) => {
            cameraStreamRef.current = stream;
            setScannerLoading(false);
            const videoElement = document.getElementById('scanner-video') as HTMLVideoElement;
            if (videoElement) {
              videoElement.srcObject = stream;
              videoElement.play().catch(e => console.warn("Video play aborted:", e));
            }
          })
          .catch((err) => {
            console.warn("Camera hardware access failed, falling back safely:", err);
            setScannerVideoError(true);
            setScannerLoading(false);
          });
      } else {
        setScannerVideoError(true);
        setScannerLoading(false);
      }
    } else {
      if (cameraStreamRef.current) {
        cameraStreamRef.current.getTracks().forEach(track => track.stop());
        cameraStreamRef.current = null;
      }
    }
    return () => {
      if (cameraStreamRef.current) {
        cameraStreamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, [isScannerOpen]);

  // Filter events based on active tab + Automated Dates Past filter
  const filteredInscricoes = myInscricoes.filter(insc => {
    const evento = eventos.find(e => e.id === insc.eventoId);
    if (!evento) return false;

    // Checks BOTH the CLOSED status and if current server/client date has passed event date
    const isPastEvent = evento.status === 'FECHADO' || isEventPast(evento.date);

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

  const markTicketCheckedIn = (ticketId: string) => {
    const updated = [...checkedInTickets, ticketId];
    setCheckedInTickets(updated);
    localStorage.setItem('tdc_pwa_checked_in_tickets', JSON.stringify(updated));
  };

  return (
    <div className="space-y-6">
      {/* Header section with tabs & Action button for QR camera scan */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-surface-container/35 p-5 border border-white/5 rounded-2xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          {/* Doughnut Chart summary indicator near title */}
          <div className="relative w-14 h-14 shrink-0 bg-white/5 border border-white/10 rounded-full flex items-center justify-center p-0.5" id="ticket-participation-chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={16}
                  outerRadius={22}
                  paddingAngle={1}
                  dataKey="value"
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-[10px] font-mono font-bold text-emerald-400">{participationRate}%</span>
            </div>
          </div>

          <div>
            <h1 className="text-2xl font-bold font-headline text-white flex items-center gap-2.5" id="membro_ingressos_title">
              {activeTab === 'historial' ? 'Historial de Eventos' : 'Mis Inscripciones'}
              <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider shrink-0">
                check-in: {checkedInCount}/{totalInscricoesCount}
              </span>
            </h1>
            <p className="text-sm text-on-surface-variant mt-1 font-medium">
              {activeTab === 'historial' 
                ? 'Consulte sus participaciones anteriores e históricos.' 
                : 'Gestione sus pases rápidos de acceso y códigos QR de Check-in.'}
            </p>
          </div>
        </div>

        {/* Action button & Tab selector */}
        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
          {/* Active QR Code Scanner Button option for members */}
          <button
            onClick={() => setIsScannerOpen(true)}
            className="flex items-center justify-center gap-2 px-5 py-2 bg-emerald-500 hover:bg-emerald-600 border border-emerald-400 text-white rounded-xl text-xs font-bold transition-all h-10 shadow-lg shrink-0"
            id="btn-scan-qr-checkin"
          >
            <QrIcon className="w-4 h-4 text-white" />
            QR Check-in
          </button>

          <div className="bg-surface-container border border-white/5 rounded-xl p-1 flex gap-1 h-10 items-center">
            <button
              onClick={() => setActiveTab('ativos')}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all h-8 flex items-center ${activeTab === 'ativos' ? 'bg-primary text-on-primary shadow' : 'text-[#8a919e] hover:text-white'}`}
            >
              Activos ({myInscricoes.filter(i => {
                const ev = eventos.find(e => e.id === i.eventoId);
                return ev && ev.status !== 'FECHADO' && !isEventPast(ev.date);
              }).length})
            </button>
            <button
              onClick={() => setActiveTab('historial')}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all h-8 flex items-center ${activeTab === 'historial' ? 'bg-primary text-on-primary shadow' : 'text-[#8a919e] hover:text-white'}`}
            >
              Historial ({myInscricoes.filter(i => {
                const ev = eventos.find(e => e.id === i.eventoId);
                return ev && (ev.status === 'FECHADO' || isEventPast(ev.date));
              }).length})
            </button>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {filteredInscricoes.length === 0 ? (
          <div className="bg-surface-container border border-white/5 p-12 rounded-2xl text-center flex flex-col items-center justify-center gap-4" id="empty_tickets_state">
             <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center text-on-surface-variant mb-2">
               <Ticket className="w-8 h-8 text-on-surface-variant opacity-60 animate-pulse" />
             </div>
             <div>
               <h3 className="text-white font-bold text-lg mb-1">Nenhum ingresso</h3>
               <p className="text-sm text-on-surface-variant max-w-sm mx-auto">
                 Você não possui contribuições ou registros {activeTab === 'historial' ? 'no histórico anterior' : 'ativos para os próximos eventos'}.
               </p>
             </div>
             
             <div className="mt-4 bg-[#12131a] border border-white/5 p-6 rounded-2xl max-w-md w-full flex flex-col items-center shadow-lg">
               <span className="text-[10px] font-mono font-bold text-primary uppercase tracking-wider mb-2">Participe dos Eventos</span>
               <h4 className="text-sm font-bold text-white mb-2">Confira a Programação Disponível</h4>
               <p className="text-xs text-on-surface-variant mb-6 text-center leading-relaxed">
                 Descubra novos cultos, conferências, seminários e atividades com as inscrições abertas na nossa plataforma.
               </p>
               <Link 
                 href="/membro/eventos"
                 className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-3 bg-[#f8b700] hover:bg-[#ffc11a] active:scale-95 text-black font-extrabold text-xs uppercase tracking-wider rounded-xl transition-all shadow-lg"
               >
                 Explorar Eventos Disponíveis
               </Link>
             </div>
          </div>
        ) : (
          filteredInscricoes.map(insc => {
            const evento = eventos.find(e => e.id === insc.eventoId);
            if (!evento) return null;

            const isPaid = insc.statusPagamento === 'COMPLETO' || insc.statusPagamento === 'ISENTO';
            const isCheckedIn = checkedInTickets.includes(insc.id);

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
                         <div className="flex gap-2">
                           {isCheckedIn && (
                             <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider shrink-0 flex items-center gap-1">
                               <CheckCircle className="w-3 h-3" />
                               Check-in OK
                             </span>
                           )}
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
                       </div>
                       <div className="flex flex-wrap gap-4 mt-3 text-sm text-on-surface-variant">
                          <div className="flex items-center gap-1.5 font-mono text-xs">
                            <CalendarIcon className="w-4 h-4 text-primary" />
                            {evento.date}
                          </div>
                       </div>
                     </div>

                     {/* Actions to present QR trigger & manual checkin */}
                     {isPaid && (
                       <div className="mt-4 flex flex-wrap gap-2">
                         <button 
                           onClick={() => setSelectedTicket(insc)}
                           className="flex items-center gap-2 px-3 py-1.5 bg-primary/10 hover:bg-primary/20 border border-primary/20 text-primary rounded-lg text-xs font-bold transition-all"
                         >
                           <QrIcon className="w-4 h-4" />
                           Mostrar Código QR de Acceso
                         </button>

                         {isCheckedIn ? (
                           <span className="flex items-center gap-1 px-2.5 py-1 bg-emerald-500/5 text-emerald-400 border border-emerald-500/10 rounded-lg text-[10px] font-bold font-mono">
                             ✓ Presença Validada
                           </span>
                         ) : (
                           <button
                             onClick={() => {
                               playScannerBeep();
                               markTicketCheckedIn(insc.id);
                               alert(`Presença confirmada no evento: ${evento.name}! 🎉`);
                             }}
                             className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700/80 border border-white/5 text-on-surface-variant hover:text-white rounded-lg text-[11px] font-medium transition-all"
                           >
                             <Check className="w-3.5 h-3.5" />
                             Check-in Manual
                           </button>
                         )}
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

                {/* Simulated high-quality QR module representation with Framer Motion entrance animation */}
                <motion.div 
                  initial={{ opacity: 0, scale: 0.75, rotate: -8 }}
                  animate={{ opacity: 1, scale: 1, rotate: 0 }}
                  transition={{ type: "spring", stiffness: 220, damping: 15, delay: 0.12 }}
                  className="my-6 bg-white p-4 rounded-2xl inline-block shadow-inner relative group select-none cursor-pointer"
                >
                  <div className="absolute inset-0 bg-primary/5 rounded-2xl pointer-events-none group-hover:bg-primary/0 transition-colors" />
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
                        <div className="w-[20%] h-[20%] bg-black"></div><div className="w-[20%] h-[20%] bg-black"></div>
                      </div>
                      <div className="w-[30%] h-full flex flex-col justify-end p-1"><div className="w-4 h-4 bg-black"></div></div>
                    </div>
                  </div>
                </motion.div>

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

      {/* Camera Live QR Scanner Dialog */}
      <AnimatePresence>
        {isScannerOpen && (
          <div className="fixed inset-0 bg-black/90 backdrop-blur-md z-[110] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-[#0c0d12] border border-white/10 p-6 rounded-[32px] w-full max-w-md text-center relative shadow-2xl"
              id="qr-scanner-window"
            >
              <button
                onClick={() => setIsScannerOpen(false)}
                className="absolute top-4 right-4 text-on-surface-variant hover:text-white p-1 rounded-full bg-white/5 z-20"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="w-12 h-12 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Camera className="w-6 h-6 text-emerald-400" />
              </div>

              <h3 className="text-xl font-bold text-white font-headline">Validador de Código QR</h3>
              <p className="text-xs text-on-surface-variant mt-1 font-medium">
                Aponte a câmera para focar o QR code ou simule um escaneamento pelo painel de controle.
              </p>

              {/* Live Scanner Video & Frame Overlay */}
              <div className="relative my-6 aspect-video bg-zinc-950 rounded-2xl overflow-hidden border border-white/10 flex flex-col items-center justify-center shadow-inner">
                {scannerLoading && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-zinc-950 z-10 gap-2">
                    <Loader2 className="w-8 h-8 text-emerald-400 animate-spin" />
                    <span className="text-xs text-on-surface-variant font-mono">Iniciando câmera...</span>
                  </div>
                )}

                {scannerVideoError ? (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#13151f] p-5 text-center z-10">
                    <AlertCircle className="w-8 h-8 text-[#f8b700] mb-2 shrink-0" />
                    <span className="text-xs font-bold text-white mb-1">Câmera indisponível</span>
                    <p className="text-[10px] text-[#8a919e] leading-relaxed max-w-[280px] mx-auto">
                      Não foi possível conectar uma webcam física ou as permissões foram bloqueadas. Use o painel simulador abaixo!
                    </p>
                  </div>
                ) : (
                  <video
                    id="scanner-video"
                    playsInline
                    className="w-full h-full object-cover"
                  />
                )}

                {/* Overlaid reticles and scanning neon laser line */}
                <div className="absolute inset-0 pointer-events-none border border-emerald-500/10 flex items-center justify-center z-10">
                  <div className="w-40 h-40 border border-emerald-400/20 rounded-xl relative flex items-center justify-center">
                    {/* Corners */}
                    <div className="absolute top-0 left-0 w-3.5 h-3.5 border-t-2 border-l-2 border-emerald-400"></div>
                    <div className="absolute top-0 right-0 w-3.5 h-3.5 border-t-2 border-r-2 border-emerald-400"></div>
                    <div className="absolute bottom-0 left-0 w-3.5 h-3.5 border-b-2 border-l-2 border-emerald-400"></div>
                    <div className="absolute bottom-0 right-0 w-3.5 h-3.5 border-b-2 border-r-2 border-emerald-400"></div>
                    {/* Glowing scanning laser */}
                    <motion.div
                      animate={{ y: [-80, 80] }}
                      transition={{ repeat: Infinity, duration: 2.2, ease: "linear" }}
                      className="absolute left-0 right-0 h-0.5 bg-emerald-400/80 shadow-[0_0_8px_rgba(52,211,153,0.85)]"
                    />
                  </div>
                </div>
              </div>

              {/* Simulation section for check-in validation */}
              <div className="bg-[#12131a] rounded-xl p-4 border border-white/5 text-left space-y-3">
                <span className="block text-[10px] uppercase font-mono tracking-wider text-on-surface-variant font-bold">
                  Simulador de Inspeção (G12 Validar)
                </span>
                
                {scannedSuccess ? (
                  <motion.div 
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center gap-2.5 p-2 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-emerald-400"
                  >
                    <CheckCircle className="w-5 h-5 shrink-0" />
                    <div>
                      <h4 className="text-xs font-bold">Inscrição Validada! 🎫</h4>
                      <p className="text-[10px] text-emerald-300/80 max-w-[260px] truncate">
                        Check-in ativo: {scannedTicketName}
                      </p>
                    </div>
                  </motion.div>
                ) : (
                  <div className="space-y-2">
                    <p className="text-[10px] text-on-surface-variant leading-relaxed">
                      Selecione um ingresso de seus eventos ativos para simular uma leitura instantânea via QR Code:
                    </p>
                    <div className="max-h-28 overflow-y-auto space-y-1 pr-1 scrollbar-thin">
                      {myInscricoes
                        .filter(i => {
                          const ev = eventos.find(e => e.id === i.eventoId);
                          return ev && ev.status !== 'FECHADO' && !isEventPast(ev.date);
                        })
                        .map(i => {
                          const ev = eventos.find(e => e.id === i.eventoId);
                          const isAlreadyChecked = checkedInTickets.includes(i.id);
                          return (
                            <button
                              key={i.id}
                              disabled={isAlreadyChecked}
                              onClick={() => {
                                playScannerBeep();
                                markTicketCheckedIn(i.id);
                                setScannedTicketName(ev?.name || 'Evento');
                                setScannedSuccess(true);
                                setTimeout(() => {
                                  setScannedSuccess(false);
                                }, 3000);
                              }}
                              className={`w-full text-left p-1.5 rounded text-[11px] transition-colors flex justify-between items-center ${
                                isAlreadyChecked 
                                  ? 'bg-zinc-900/50 border border-white/5 text-zinc-600 cursor-not-allowed' 
                                  : 'bg-zinc-800/80 hover:bg-zinc-700 border border-white/10 text-white'
                              }`}
                            >
                              <span className="truncate max-w-[190px] font-bold">{ev?.name}</span>
                              <span className="font-mono text-[9px] text-[#f8b700] hover:text-[#fff]">
                                {isAlreadyChecked ? '✓ Feito' : 'Scan'}
                              </span>
                            </button>
                          );
                        })}
                      {myInscricoes.filter(i => {
                        const ev = eventos.find(e => e.id === i.eventoId);
                        return ev && ev.status !== 'FECHADO' && !isEventPast(ev.date);
                      }).length === 0 && (
                        <p className="text-[10px] text-on-surface-variant italic text-center py-2">
                          Seu usuário não possui inscrições ativas e pendentes para check-in.
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-6">
                <button
                  onClick={() => setIsScannerOpen(false)}
                  className="w-full py-2.5 bg-surface-container border border-white/10 text-white rounded-lg font-bold text-sm hover:bg-white/5 transition-colors"
                >
                  Fechar Scanner de Check-in
                </button>
              </div>
            </motion.div>
          </div>
        )}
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
                  <div className="text-center py-6 block">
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
  );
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
