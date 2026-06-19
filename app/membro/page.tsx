'use client';

import { useAppContext } from "@/contexts/AppContext";
import { Ticket, Calendar, Banknote, Plus, CheckSquare, Heart, MessageCircle, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { isEventExpired } from "./eventos/dateUtils";

export default function MembroHome() {
  const { currentUser, eventos, inscricoes } = useAppContext();
  const [isQuickActionsOpen, setIsQuickActionsOpen] = useState(false);
  
  const myUserId = currentUser?.id || '4';
  const myInscricoes = inscricoes.filter(i => i.userId === myUserId);
  const proximosEventos = eventos.filter(e => e.status !== 'FECHADO' && !isEventExpired(e.date));

  const quickActions = [
    { icon: CheckSquare, label: "Confirmar Presença", color: "bg-green-500", href: "/membro/eventos" },
    { icon: Heart, label: "Nova Oferta/Dízimo", color: "bg-blue-500", href: "/membro/pagamentos" },
    { icon: MessageCircle, label: "Contatar Líder", color: "bg-primary text-on-primary", href: "/mensagens" }
  ];

  return (
    <div className="space-y-6 relative pb-16">
      <div className="bg-surface-container border border-white/5 p-6 rounded-2xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 pl-6 bg-gradient-to-r from-primary via-[#f8b700] to-[#cca01d]"></div>
        <h1 className="text-2xl font-bold font-headline text-white">Olá, {currentUser?.name || 'Membro'}</h1>
        <p className="text-sm text-on-surface-variant mt-1">Bem-vindo(a) ao aplicativo da igreja TDC.</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <Link href="/membro/ingressos" className="bg-surface-container border border-white/5 rounded-xl p-4 flex flex-col items-center justify-center gap-2 hover:bg-white/5 transition-colors group">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
            <Ticket className="w-5 h-5 text-primary" />
          </div>
          <span className="font-bold text-sm tracking-wide">Meus Ingressos</span>
          <span className="text-[10px] font-mono text-on-surface-variant uppercase tracking-widest">{myInscricoes.length} Itens</span>
        </Link>
        <Link href="/membro/pagamentos" className="bg-surface-container border border-white/5 rounded-xl p-4 flex flex-col items-center justify-center gap-2 hover:bg-white/5 transition-colors group">
          <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center group-hover:bg-blue-500/20 transition-colors">
            <Banknote className="w-5 h-5 text-blue-400" />
          </div>
          <span className="font-bold text-sm tracking-wide">Pagamentos</span>
          <span className="text-[10px] font-mono text-on-surface-variant uppercase tracking-widest">Financeiro</span>
        </Link>
        <Link href="/membro/eventos" className="bg-surface-container border border-white/5 rounded-xl p-4 flex flex-col items-center justify-center gap-2 hover:bg-white/5 transition-colors group col-span-2 md:col-span-1">
          <div className="w-10 h-10 rounded-full bg-green-500/10 flex items-center justify-center group-hover:bg-green-500/20 transition-colors">
            <Calendar className="w-5 h-5 text-green-400" />
          </div>
          <span className="font-bold text-sm tracking-wide">Próximos Eventos</span>
          <span className="text-[10px] font-mono text-on-surface-variant uppercase tracking-widest">{proximosEventos.length} Eventos</span>
        </Link>
      </div>

      <div className="space-y-4">
        <h2 className="text-lg font-bold font-headline text-white flex items-center gap-2">
          <Calendar className="w-5 h-5 text-primary" />
          Agenda em Destaque
        </h2>
        <div className="space-y-4">
           {proximosEventos.slice(0, 3).map(evento => (
             <div key={evento.id} className="bg-surface-container border border-white/5 rounded-xl overflow-hidden flex flex-row h-28 group hover:border-primary/50 transition-colors">
               <div className="w-24 shrink-0 bg-white/10 relative">
                 <img src={evento.image} alt={evento.name} className="absolute inset-0 w-full h-full object-cover" />
               </div>
               <div className="p-4 flex flex-col justify-center flex-1">
                 <h3 className="font-bold text-sm text-white group-hover:text-primary transition-colors">{evento.name}</h3>
                 <p className="text-[10px] uppercase tracking-widest font-mono text-on-surface-variant mt-1">{evento.date}</p>
               </div>
             </div>
           ))}
        </div>
      </div>

      {/* Quick Actions FAB */}
      <div className="fixed bottom-20 md:bottom-8 right-4 md:right-8 z-50 flex flex-col items-end">
        <AnimatePresence>
          {isQuickActionsOpen && (
            <motion.div 
              initial={{ opacity: 0, y: 20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.9 }}
              transition={{ duration: 0.2 }}
              className="flex flex-col gap-3 mb-4 items-end"
            >
              {quickActions.map((action, idx) => (
                <Link key={idx} href={action.href} passHref>
                  <motion.div 
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="flex items-center gap-3 group cursor-pointer"
                  >
                    <span className="bg-surface border border-white/10 px-3 py-1.5 rounded-lg text-sm font-bold shadow-lg whitespace-nowrap text-white group-hover:bg-white/5 transition-colors">
                      {action.label}
                    </span>
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center shadow-lg ${action.color} text-white hover:scale-105 transition-transform`}>
                      <action.icon className="w-5 h-5" />
                    </div>
                  </motion.div>
                </Link>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
        
        <button 
          onClick={() => setIsQuickActionsOpen(!isQuickActionsOpen)}
          className={`w-14 h-14 rounded-full flex items-center justify-center shadow-lg hover:scale-105 transition-all duration-300 ${isQuickActionsOpen ? 'bg-surface border border-white/10 text-white' : 'bg-primary text-on-primary'}`}
        >
          <motion.div animate={{ rotate: isQuickActionsOpen ? 135 : 0 }} transition={{ duration: 0.3 }}>
            <Plus className="w-6 h-6" />
          </motion.div>
        </button>
      </div>

    </div>
  )
}

