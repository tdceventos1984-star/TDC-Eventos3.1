'use client';

import { useAppContext } from "@/contexts/AppContext";
import { Banknote, Heart, CheckCircle, AlertTriangle } from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";

export default function MembroPagamentos() {
  const { currentUser, inscricoes, eventos } = useAppContext();
  
  const [isOfertaModalOpen, setIsOfertaModalOpen] = useState(false);
  
  const myUserId = currentUser?.id || '4'; // João Silva
  const myInscricoes = inscricoes.filter(i => i.userId === myUserId);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold font-headline text-white">Pagamentos & Ofertas</h1>
          <p className="text-sm text-on-surface-variant mt-1">Acompanhe seu financeiro, inscrições e entregue suas ofertas.</p>
        </div>
        <button 
          onClick={() => setIsOfertaModalOpen(true)}
          className="bg-primary text-on-primary px-4 py-2 rounded-lg font-bold text-sm w-full sm:w-auto flex flex-row items-center justify-center gap-2 hover:bg-primary/90 transition-colors"
        >
          <Heart className="w-4 h-4 fill-current" />
          Nova Oferta/Dízimo
        </button>
      </div>

      <div className="bg-surface-container border border-white/5 rounded-2xl overflow-hidden">
         <div className="p-4 border-b border-white/5 bg-white/[0.02]">
            <h3 className="font-bold text-white flex items-center gap-2 text-sm uppercase tracking-wider font-mono">
              <Banknote className="w-4 h-4 text-primary" />
              Histórico de Compromissos
            </h3>
         </div>
         <div className="divide-y divide-white/5">
            {myInscricoes.map(insc => {
              const evento = eventos.find(e => e.id === insc.eventoId);
              return (
                <div key={insc.id} className="p-4 flex flex-col sm:flex-row justify-between sm:items-center gap-4 hover:bg-white/[0.01] transition-colors">
                   <div>
                     <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-bold text-on-surface-variant uppercase tracking-wider bg-surface border border-white/10 px-2 py-0.5 rounded">Inscrição Evento</span>
                     </div>
                     <p className="font-bold text-white">{evento?.name}</p>
                     <p className="text-xs text-on-surface-variant mt-1 font-mono">Realizado via PIX</p>
                   </div>
                   <div className="flex items-center justify-between sm:flex-col sm:items-end gap-2 shrink-0">
                      <div className="font-mono font-bold text-white text-lg">
                        R$ {insc.valorPago.toFixed(2).replace('.', ',')}
                      </div>
                      {insc.statusPagamento === 'COMPLETO' || insc.statusPagamento === 'ISENTO' ? (
                        <div className="flex items-center gap-1 text-green-400 text-xs font-bold uppercase tracking-wider">
                          <CheckCircle className="w-3 h-3" />
                          {insc.statusPagamento === 'ISENTO' ? 'Gratuito' : 'Pago'}
                        </div>
                      ) : (
                        <div className="flex items-center gap-1 text-error text-xs font-bold uppercase tracking-wider">
                          <AlertTriangle className="w-3 h-3" />
                          Pendente
                        </div>
                      )}
                   </div>
                </div>
              );
            })}
            
            {/* Mock Offering for history example */}
            <div className="p-4 flex flex-col sm:flex-row justify-between sm:items-center gap-4 hover:bg-white/[0.01] transition-colors">
               <div>
                 <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-bold text-on-surface-variant uppercase tracking-wider bg-surface border border-white/10 px-2 py-0.5 rounded">Dízimo</span>
                 </div>
                 <p className="font-bold text-white">Contribuição Mensal</p>
                 <p className="text-xs text-on-surface-variant mt-1 font-mono">10 Jun, 2026 • PIX</p>
               </div>
               <div className="flex items-center justify-between sm:flex-col sm:items-end gap-2 shrink-0">
                  <div className="font-mono font-bold text-green-400 text-lg">
                    R$ 500,00
                  </div>
                  <div className="flex items-center gap-1 text-green-400 text-xs font-bold uppercase tracking-wider">
                    <CheckCircle className="w-3 h-3" />
                    Pago
                  </div>
               </div>
            </div>
         </div>
      </div>

      <AnimatePresence>
        {isOfertaModalOpen && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-surface border border-white/10 p-6 rounded-2xl w-full max-w-md shadow-2xl"
            >
              <h2 className="text-xl font-bold font-headline text-white mb-2 flex items-center gap-2">
                <Heart className="w-5 h-5 text-primary fill-primary/20" />
                Nova Contribuição
              </h2>
              <p className="text-sm text-on-surface-variant mb-6">
                Sua generosidade faz o reino avançar.
              </p>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-1">Tipo de Contribuição</label>
                  <select className="w-full bg-surface-container border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-primary text-sm appearance-none">
                     <option>Dízimo</option>
                     <option>Oferta Voluntária</option>
                     <option>Missões</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-1">Valor (R$)</label>
                  <input type="number" placeholder="0.00" className="w-full bg-surface-container border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-primary text-xl font-mono font-bold" />
                </div>
              </div>

              <div className="mt-8 flex gap-3">
                <button 
                  onClick={() => setIsOfertaModalOpen(false)}
                  className="flex-1 py-3 bg-surface-container border border-white/10 text-white rounded-lg font-bold text-sm hover:bg-white/5 transition-colors"
                >
                  Cancelar
                </button>
                <button 
                  onClick={() => setIsOfertaModalOpen(false)}
                  className="flex-1 py-3 bg-primary text-on-primary rounded-lg font-bold text-sm hover:bg-primary/90 transition-colors"
                >
                  Gerar PIX
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
