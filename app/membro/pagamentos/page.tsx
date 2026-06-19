'use client';

import { useAppContext, User } from "@/contexts/AppContext";
import { Banknote, Heart, CheckCircle, AlertTriangle, Clock, CreditCard, DollarSign, Sparkles, X, QrCode, Calendar, MapPin } from "lucide-react";
import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";

export default function MembroPagamentos() {
  const { currentUser, users, inscricoes, eventos, updateInscricao, updateUser, addAuditLog } = useAppContext();
  
  const myUserId = currentUser?.id || '4'; // Fallback
  const activeUser = useMemo(() => {
    return (currentUser || users.find(u => u.id === myUserId) || { id: myUserId, name: 'Juan Gómez', document: '444.444.444-44', phone: '11966666666', email: 'juan.gomez@tdc.com', profile: 'PASTOR', status: 'ATIVO' }) as User;
  }, [currentUser, users, myUserId]);

  const [isOfertaModalOpen, setIsOfertaModalOpen] = useState(false);
  const [selectedInscId, setSelectedInscId] = useState<string | null>(null);
  
  // Payment Form States
  const [paymentType, setPaymentType] = useState<'total' | 'partial' | 'parcela'>('total');
  const [partialValue, setPartialValue] = useState<string>('');
  const [installments, setInstallments] = useState<number>(2);
  const [paymentMethod, setPaymentMethod] = useState<'PIX' | 'CREDITO' | 'DEBITO' | 'TRANSFERENCIA'>('PIX');
  const [transactionRef, setTransactionRef] = useState<string>('');
  const [paymentSuccessMsg, setPaymentSuccessMsg] = useState<string>('');
  
  // Participant Info State linked to authenticated user (reading directly from currentUser in AppContext)
  const [participantForm, setParticipantForm] = useState({
    nome: currentUser?.name || '',
    documento: currentUser?.document || '',
    whatsapp: currentUser?.phone || '',
    email: currentUser?.email || ''
  });

  useEffect(() => {
    const targetUser = currentUser || activeUser;
    setParticipantForm({
      nome: targetUser?.name || '',
      documento: targetUser?.document || '',
      whatsapp: targetUser?.phone || '',
      email: targetUser?.email || ''
    });
  }, [currentUser, activeUser]);

  // Offering States
  const [offeringType, setOfferingType] = useState<string>('Dízimo');
  const [offeringValue, setOfferingValue] = useState<string>('');

  const myInscricoes = inscricoes.filter(i => i.userId === myUserId);

  // Helper helper to parse price
  const getEventPrice = (evento: any) => {
    if (!evento || !evento.fee || evento.fee.toLowerCase() === 'gratuito') return 0;
    const clean = evento.fee.replace('R$', '').replace('.', '').trim().replace(',', '.');
    return parseFloat(clean) || 0;
  };

  // Compute Metrics: Total Price, Total Paid, Remaining
  let totalCommitted = 0;
  let totalPaid = 0;
  
  myInscricoes.forEach(insc => {
    const ev = eventos.find(e => e.id === insc.eventoId);
    const price = getEventPrice(ev);
    totalCommitted += price;
    totalPaid += insc.valorPago || 0;
  });

  const remainingBalance = totalCommitted - totalPaid;
  const numPending = myInscricoes.filter(i => i.statusPagamento === 'PENDENTE').length;
  const numPartial = myInscricoes.filter(i => i.statusPagamento === 'PARCIAL').length;
  const numPago = myInscricoes.filter(i => i.statusPagamento === 'COMPLETO' || i.statusPagamento === 'ISENTO').length;

  const currentStatusDescription = remainingBalance > 0 
    ? { text: "Débito Pendente", style: "border-amber-500/20 text-amber-500 bg-amber-500/10" }
    : { text: "Regularizado", style: "border-emerald-500/20 text-emerald-400 bg-emerald-500/10" };

  const handleOpenPayment = (id: string) => {
    setSelectedInscId(id);
    const insc = myInscricoes.find(i => i.id === id);
    const ev = eventos.find(e => e.id === insc?.eventoId);
    const totalCost = getEventPrice(ev);
    const remainingForThis = totalCost - (insc?.valorPago || 0);

    setPaymentType('total');
    setPartialValue(remainingForThis.toString());
    setInstallments(2);
    setPaymentMethod('PIX');
    setTransactionRef(`TDC-${Math.floor(100000 + Math.random() * 900000)}`);
    setPaymentSuccessMsg('');

    setParticipantForm({
      nome: currentUser?.name || activeUser.name || '',
      documento: currentUser?.document || activeUser.document || '',
      whatsapp: currentUser?.phone || activeUser.phone || '',
      email: currentUser?.email || activeUser.email || ''
    });
  };

  const handleProcessPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInscId) return;

    const insc = myInscricoes.find(i => i.id === selectedInscId);
    if (!insc) return;

    // Verificação cruzada para garantir correspondência do ID do participante com a do currentUser autenticado
    const authenticatedId = currentUser?.id || activeUser.id;
    if (insc.userId !== authenticatedId) {
      alert("Erro de validação de segurança: O ID do participante vinculado a este pagamento não corresponde estritamente ao ID do currentUser autenticado.");
      return;
    }

    const ev = eventos.find(e => e.id === insc.eventoId);
    const totalCost = getEventPrice(ev);
    const oldPaid = insc.valorPago || 0;
    const remainingForThis = totalCost - oldPaid;

    let payingAmount = 0;
    if (paymentType === 'total') {
      payingAmount = remainingForThis;
    } else {
      payingAmount = parseFloat(partialValue) || 0;
    }

    if (payingAmount <= 0 || payingAmount > remainingForThis) {
      alert("Por favor, informe um valor de pagamento válido maior do que zero e menor ou igual ao saldo restante.");
      return;
    }

    // Process matching profile updating if updateUser is accessible
    if (currentUser && updateUser) {
      updateUser(currentUser.id, {
        name: activeUser.name,
        document: activeUser.document,
        phone: participantForm.whatsapp,
        email: activeUser.email
      });
    }

    const newTotalPaid = Math.min(totalCost, oldPaid + payingAmount);
    const hasRemaining = totalCost - newTotalPaid > 0.05; // avoid floating-point errors
    const nextStatus = hasRemaining ? 'PARCIAL' : 'COMPLETO';

    if (updateInscricao) {
      updateInscricao(insc.id, {
        valorPago: newTotalPaid,
        statusPagamento: nextStatus
      });
      
      if (addAuditLog) {
         addAuditLog(
           'Pagamento Efetuado', 
           'Financeiro', 
           `Usuário pagou R$ ${payingAmount.toFixed(2)} (${paymentMethod}) para o evento "${ev?.name}". Ref: ${transactionRef}.`
         );
      }
    }

    setPaymentSuccessMsg(`Pagamento de R$ ${payingAmount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} registrado com sucesso!`);
    setTimeout(() => {
      setSelectedInscId(null);
    }, 2000);
  };

  const handleProcessOffering = (e: React.FormEvent) => {
    e.preventDefault();
    const value = parseFloat(offeringValue) || 0;
    if (value <= 0) {
      alert("Por favor, digite um valor válido.");
      return;
    }

    if (addAuditLog) {
      addAuditLog(
        'Contribuição Efetuada', 
        'Financeiro', 
        `Usuário cadastrou contribuição voluntária (${offeringType}) de R$ ${value.toFixed(2)}. PIX Gerado.`
      );
    }
    
    alert(`Seu código PIX de R$ ${value.toFixed(2)} para ${offeringType} foi gerado com sucesso para a conta central da igreja!`);
    setIsOfertaModalOpen(false);
    setOfferingValue('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold font-headline text-white" id="financia_panel_title">Módulo Financeiro Pessoal</h1>
          <p className="text-sm text-on-surface-variant mt-1">Acompanhe seus demonstrativos de inscrições e realize amortizações em tempo real.</p>
        </div>
        <button 
          onClick={() => setIsOfertaModalOpen(true)}
          className="bg-primary text-on-primary px-4 py-2 rounded-lg font-bold text-sm w-full sm:w-auto flex flex-row items-center justify-center gap-2 hover:bg-primary/90 transition-all shadow-md"
          id="btn-trigger-isOfertaModal"
        >
          <Heart className="w-4 h-4 fill-current text-white" />
          Nova Oferta/Dízimo
        </button>
      </div>

      {/* DASHBOARD DE GESTÃO FINANCEIRA INDIVIDUAL */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4" id="finance-aggregate-cards">
        <div className="bg-surface-container border border-white/5 p-5 rounded-2xl relative overflow-hidden">
          <div className="text-xs font-mono uppercase tracking-widest text-on-surface-variant mb-1">Situação Financeira</div>
          <div className="text-xl font-bold text-white mb-2 flex items-center gap-2">
            <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-bold border ${currentStatusDescription.style}`}>
              {currentStatusDescription.text}
            </span>
          </div>
          <p className="text-xs text-on-surface-variant">Status da conta com base nos compromissos.</p>
        </div>

        <div className="bg-surface-container border border-white/5 p-5 rounded-2xl">
          <div className="text-xs font-mono uppercase tracking-widest text-[#22c55e] mb-1">Total Pago</div>
          <div className="text-3xl font-mono font-bold text-emerald-400">
            R$ {totalPaid.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className="text-xs text-on-surface-variant mt-1">Acumulado em inscrições</div>
        </div>

        <div className="bg-surface-container border border-white/5 p-5 rounded-2xl">
          <div className="text-xs font-mono uppercase tracking-widest text-red-400 mb-1">Saldo Restante</div>
          <div className="text-3xl font-mono font-bold text-red-500">
            R$ {remainingBalance.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className="text-xs text-on-surface-variant mt-1">Amortizações pendentes</div>
        </div>
      </div>

      {/* DETALHAMENTO DE STATUS DE PAGAMENTOS */}
      <div className="grid grid-cols-3 gap-2 md:grid-cols-3 border border-white/5 rounded-xl bg-surface-container p-3 text-center">
        <div>
          <div className="text-[10px] uppercase font-bold text-on-surface-variant">Concluídos</div>
          <div className="text-lg font-bold text-emerald-400 font-mono">{numPago}</div>
        </div>
        <div>
          <div className="text-[10px] uppercase font-bold text-on-surface-variant">Parciais</div>
          <div className="text-lg font-bold text-yellow-500 font-mono">{numPartial}</div>
        </div>
        <div>
          <div className="text-[10px] uppercase font-bold text-on-surface-variant">Pendentes</div>
          <div className="text-lg font-bold text-red-500 font-mono">{numPending}</div>
        </div>
      </div>

      <div className="bg-surface-container border border-white/5 rounded-2xl overflow-hidden">
         <div className="p-4 border-b border-white/5 bg-white/[0.02]">
            <h3 className="font-bold text-white flex items-center gap-2 text-sm uppercase tracking-wider font-mono">
              <Banknote className="w-4 h-4 text-primary" />
              Inscrições Ativas e Pagamentos Realizados
            </h3>
         </div>
         <div className="divide-y divide-white/5">
            {myInscricoes.map(insc => {
              const evento = eventos.find(e => e.id === insc.eventoId);
              const cost = getEventPrice(evento);
              const localRemaining = cost - (insc.valorPago || 0);

              return (
                <div key={insc.id} className="p-4 flex flex-col sm:flex-row justify-between sm:items-center gap-4 hover:bg-white/[0.01] transition-colors">
                   <div className="space-y-1">
                      <div className="flex items-center gap-2">
                         <span className="text-xs font-bold text-zinc-400 bg-surface border border-white/10 px-2 py-0.5 rounded">
                           {evento?.type === 'pago' ? 'Inscrição Paga' : 'Presença Confirmada'}
                         </span>
                         {insc.statusPagamento === 'COMPLETO' || insc.statusPagamento === 'ISENTO' ? (
                            <span className="text-[9px] font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/20">Pago</span>
                         ) : insc.statusPagamento === 'PARCIAL' ? (
                            <span className="text-[9px] font-bold uppercase tracking-wider bg-yellow-500/10 text-yellow-500 px-2 py-0.5 rounded border border-yellow-500/20">Parcial</span>
                         ) : (
                            <span className="text-[9px] font-bold uppercase tracking-wider bg-red-500/10 text-red-500 px-2 py-0.5 rounded border border-red-500/20">Pendente</span>
                         )}
                      </div>
                      <p className="font-bold text-white text-base">{evento?.name || 'Evento do Usuário'}</p>
                      <div className="text-[11px] text-on-surface-variant flex gap-3 font-mono">
                         <span>Valor Total: R$ {cost.toFixed(2).replace('.', ',')}</span>
                         <span>PAGO: R$ {insc.valorPago.toFixed(2).replace('.', ',')}</span>
                         {localRemaining > 0 && (
                            <span className="text-red-400 font-bold">A pagar: R$ {localRemaining.toFixed(2).replace('.', ',')}</span>
                         )}
                      </div>
                   </div>
                   
                   <div className="flex items-center justify-between sm:flex-row sm:items-center gap-4 shrink-0">
                      {localRemaining > 0 ? (
                         <button
                           onClick={() => handleOpenPayment(insc.id)}
                           className="bg-primary hover:bg-primary-hover text-on-primary font-bold px-3 py-1.5 rounded-lg text-xs flex items-center gap-1 shadow-md"
                           id={`btn-pay-${insc.id}`}
                         >
                           <CreditCard className="w-3.5 h-3.5" />
                           Efetuar Pagamento
                         </button>
                      ) : (
                         <div className="flex items-center gap-1 text-emerald-400 text-xs font-bold uppercase tracking-wider bg-emerald-500/5 px-3 py-2 rounded-lg border border-emerald-500/10">
                           <CheckCircle className="w-3.5 h-3.5" />
                           Liquidado
                         </div>
                      )}
                   </div>
                </div>
              );
            })}

            {myInscricoes.length === 0 && (
              <div className="p-8 text-center text-on-surface-variant text-sm">
                Nenhum comprovante ou inscrição ativa encontrada neste perfil. Visite o menu de <a href="/membro/eventos" className="text-primary underline">Eventos</a> para se inscrever!
              </div>
            )}
         </div>
      </div>

      {/* FORMULÁRIO DE PAGAMENTO (MODAL TRANSACTION CONTROL) */}
      <AnimatePresence>
        {selectedInscId && (
          <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-[120] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-[#0e0f14] border border-white/10 p-5 rounded-2xl w-full max-w-[420px] shadow-2xl relative text-sm text-zinc-100 overflow-y-auto max-h-[92vh] scrollbar-thin"
              id="form-pagameto-control"
            >
              {/* Header */}
              <div className="flex justify-between items-center mb-4">
                <h3 id="form-pagameto-control-title" className="text-white font-bold font-sans text-sm">
                  Pagamento: Acesso Pago
                </h3>
                <button 
                  type="button" 
                  onClick={() => setSelectedInscId(null)}
                  className="text-zinc-500 hover:text-white transition-colors p-1"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {paymentSuccessMsg ? (
                <div className="py-8 text-center space-y-3">
                   <div className="w-12 h-12 rounded-full bg-emerald-500/10 flex items-center justify-center mx-auto text-emerald-400">
                     <CheckCircle className="w-6 h-6 animate-pulse" />
                   </div>
                   <p className="font-bold text-emerald-400 text-sm">{paymentSuccessMsg}</p>
                   <p className="text-xs text-zinc-400">Integrando transação ao banco de dados...</p>
                </div>
              ) : (
                (() => {
                  const registration = myInscricoes.find(i => i.id === selectedInscId);
                  const eventObj = registration ? eventos.find(e => e.id === registration.eventoId) : null;
                  const originalCost = eventObj ? getEventPrice(eventObj) : 0;
                  const alreadyPaid = registration ? registration.valorPago : 0;
                  const remainingForThis = originalCost - alreadyPaid;
                  const payingAmount = paymentType === 'total' ? remainingForThis : (parseFloat(partialValue) || 0);
                  const isPartialValueInvalid = paymentType === 'partial' && (
                    !partialValue || 
                    isNaN(parseFloat(partialValue)) || 
                    parseFloat(partialValue) <= 0 || 
                    parseFloat(partialValue) > remainingForThis
                  );
                  const isFormInvalid = isPartialValueInvalid || payingAmount <= 0 || payingAmount > remainingForThis;

                  return (
                    <form onSubmit={handleProcessPayment} className="space-y-4">
                      {/* Event Details Card */}
                      <div className="border border-white/10 rounded-xl p-4 text-center bg-[#13141c] flex flex-col items-center justify-center">
                        <h4 className="text-base font-bold text-white mb-1">
                          {eventObj?.name || 'Evento'}
                        </h4>
                        <div className="flex items-center gap-3 text-zinc-400 text-[10px] mb-2 font-medium">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3 text-zinc-500" />
                            {eventObj?.date || 'Agenda'}
                          </span>
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-zinc-500" />
                            {eventObj?.location || 'Local'}
                          </span>
                        </div>
                        <span className="text-[#f8b700] text-2xl font-bold tracking-wide">
                          R$ {payingAmount.toFixed(2).replace('.', ',')}
                        </span>
                      </div>

                      {/* DADOS DO PARTICIPANTE */}
                      <div className="space-y-2">
                        <span className="text-[10px] font-mono tracking-widest uppercase text-zinc-500 block">
                          Dados do Participante
                        </span>
                        <input 
                          type="text" 
                          value={participantForm.nome} 
                          readOnly
                          placeholder="Nome completo"
                          className="w-full bg-[#12131a] border border-white/5 rounded-lg px-3 py-1.5 text-zinc-400 focus:outline-none text-xs cursor-not-allowed" 
                          required 
                        />
                        <input 
                          type="text" 
                          value={participantForm.documento || 'RG/CPF/RNM'} 
                          readOnly
                          placeholder="RG/CPF/RNM"
                          className="w-full bg-[#12131a] border border-white/5 rounded-lg px-3 py-1.5 text-zinc-400 focus:outline-none text-xs cursor-not-allowed" 
                          required 
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <input 
                            type="text" 
                            placeholder="WhatsApp"
                            value={participantForm.whatsapp} 
                            onChange={e => setParticipantForm({ ...participantForm, whatsapp: e.target.value })} 
                            className="w-full bg-[#12131a] border border-white/5 rounded-lg px-3 py-1.5 text-white focus:outline-none focus:border-[#f8b700]/50 text-xs" 
                          />
                          <input 
                            type="email" 
                            value={participantForm.email}
                            readOnly
                            placeholder="E-mail"
                            className="w-full bg-[#12131a] border border-white/5 rounded-lg px-3 py-1.5 text-zinc-400 focus:outline-none text-xs cursor-not-allowed" 
                            required 
                          />
                        </div>
                      </div>

                      {/* MODALIDADE DE PAGAMENTO */}
                      <div className="space-y-2">
                        <span className="text-[10px] font-mono tracking-widest uppercase text-zinc-500 block">
                          Modalidade de Pagamento
                        </span>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setPaymentType('total');
                              setPartialValue(remainingForThis.toString());
                            }}
                            className={`py-2 px-1 rounded-lg border text-center transition-all flex flex-col justify-center items-center ${
                              paymentType === 'total' 
                                ? 'bg-amber-500/[0.03] border-[#f8b700] text-[#f8b700]' 
                                : 'bg-[#12131a] border-white/5 text-zinc-400 hover:bg-white/5'
                            }`}
                          >
                            <span className="text-[10px] font-bold">Valor Integral</span>
                            <span className="text-[10px] font-mono mt-0.5 opacity-85">
                              R$ {remainingForThis.toFixed(2).replace('.', ',')}
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setPaymentType('partial');
                              setPartialValue((remainingForThis / 2).toFixed(2));
                            }}
                            className={`py-2 px-1 rounded-lg border text-center transition-all flex flex-col justify-center items-center ${
                              paymentType === 'partial' 
                                ? 'bg-amber-500/[0.03] border-[#f8b700] text-[#f8b700]' 
                                : 'bg-[#12131a] border-white/5 text-zinc-400 hover:bg-white/5'
                            }`}
                          >
                            <span className="text-[10px] font-bold">Valor Parcial (Entrada)</span>
                            <span className="text-[10px] font-mono mt-0.5 opacity-85">
                              R$ {(remainingForThis / 2).toFixed(2).replace('.', ',')}
                            </span>
                          </button>
                        </div>

                        {/* Campo de edição se o pagamento for parcial */}
                        {paymentType === 'partial' && (
                          <div className="mt-2 p-3 bg-[#12131a] border border-white/5 rounded-xl space-y-1">
                            <label className="block text-[10px] font-mono tracking-wider uppercase text-zinc-400">
                              Especificar Valor Parcial (R$)
                            </label>
                            <input
                              type="number"
                              step="0.01"
                              placeholder="0,00"
                              value={partialValue}
                              onChange={e => setPartialValue(e.target.value)}
                              className={`w-full bg-[#0e0f14] border rounded-lg px-3 py-1.5 text-white focus:outline-none text-xs font-mono font-bold ${
                                (() => {
                                  const typed = parseFloat(partialValue) || 0;
                                  return (typed <= 0 || typed > remainingForThis) 
                                    ? 'border-red-500/50 focus:border-red-500 text-red-200' 
                                    : 'border-white/10 focus:border-[#f8b700]/50';
                                })()
                              }`}
                              required
                            />
                            {(() => {
                              const typed = parseFloat(partialValue) || 0;
                              if (typed <= 0) {
                                return (
                                  <p className="text-red-400 text-[10px] flex items-center gap-1 font-mono mt-1">
                                    <AlertTriangle className="w-3 h-3 text-red-400 shrink-0" />
                                    O valor do pagamento parcial deve ser maior que zero.
                                  </p>
                                );
                              }
                              if (typed > remainingForThis) {
                                return (
                                  <p className="text-red-400 text-[10px] flex items-center gap-1 font-mono mt-1">
                                    <AlertTriangle className="w-3 h-3 text-red-400 shrink-0" />
                                    O valor excede o saldo devedor restante de R$ {remainingForThis.toFixed(2).replace('.', ',')}.
                                  </p>
                                );
                              }
                              return null;
                            })()}
                          </div>
                        )}
                      </div>

                      {/* FORMA DE PAGAMENTO */}
                      <div className="space-y-2">
                        <span className="text-[10px] font-mono tracking-widest uppercase text-zinc-500 block">
                          Forma de Pagamento
                        </span>
                        <div className="grid grid-cols-4 gap-1.5">
                          {(['PIX', 'CREDITO', 'DEBITO', 'TRANSFERENCIA'] as const).map(method => {
                            const isActive = paymentMethod === method;
                            let displayName = method === 'PIX' ? 'PIX' : method === 'CREDITO' ? 'Crédito' : method === 'DEBITO' ? 'Débito' : 'Transf.';
                            let IconElement = method === 'PIX' ? QrCode : method === 'CREDITO' ? CreditCard : method === 'DEBITO' ? CreditCard : Banknote;

                            return (
                              <button
                                type="button"
                                key={method}
                                onClick={() => setPaymentMethod(method)}
                                className={`py-2 px-0.5 rounded-lg border text-[10px] font-bold text-center transition-all flex flex-row items-center justify-center gap-1 ${
                                  isActive 
                                    ? 'bg-amber-500/[0.03] border-[#f8b700] text-[#f8b700]' 
                                    : 'bg-[#12131a] border-white/5 text-zinc-400 hover:bg-white/5'
                                }`}
                              >
                                <IconElement className="w-3 h-3 shrink-0" />
                                <span>{displayName}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* QR CODE OU INFO ADICIONAL */}
                      {paymentMethod === 'PIX' ? (
                        <div className="p-4 bg-[#12131a] border border-white/5 rounded-xl flex flex-col items-center space-y-3">
                          <div className="bg-white p-2 rounded-lg">
                            <img 
                              src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=00020101021226830014br.gov.bcb.pix2561api.itau.com/pix/v2/cob/TDC-${selectedInscId}-VAL-${payingAmount}`} 
                              alt="QR Code Pix" 
                              className="w-28 h-28 select-none"
                              referrerPolicy="no-referrer"
                            />
                          </div>
                          <span className="text-[10px] text-zinc-400 text-center font-sans">
                            Escaneie o QR Code com o app do seu banco
                          </span>
                          
                          {/* Copiar container */}
                          <div className="w-full flex items-center bg-[#0e0f14] border border-white/5 rounded-lg p-1.5 justify-between">
                            <span className="text-[10px] font-mono text-zinc-500 truncate pl-2 max-w-[190px]">
                              00020126440014br.gov.bcb.pix0114tdc.eventos1984
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard.writeText("00020126440014br.gov.bcb.pix0114tdc.eventos1984");
                                alert("Código de pagamento Pix copiado para a área de transferência!");
                              }}
                              className="bg-transparent hover:bg-white/5 text-[#f8b700] text-[10px] font-bold px-2 py-0.5 rounded flex items-center gap-1 uppercase font-mono tracking-wider transition-colors shrink-0"
                            >
                              <span>COPIAR</span>
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="p-3 bg-[#12131a] border border-white/5 rounded-xl space-y-2">
                          <label className="block text-[9px] font-mono font-bold tracking-wider text-zinc-500 uppercase">
                            {paymentMethod === 'CREDITO' ? 'Informações de Crédito (Simulação)' : paymentMethod === 'DEBITO' ? 'Informações de Débito (Simulação)' : 'Referência da Transferência'}
                          </label>
                          <input
                            type="text"
                            placeholder="Identificador ou Referência do pagamento..."
                            value={transactionRef}
                            onChange={e => setTransactionRef(e.target.value)}
                            className="w-full bg-[#0e0f14] border border-white/5 rounded-lg px-3 py-2 text-white focus:outline-[#f8b700] text-xs font-mono"
                            required
                          />
                        </div>
                      )}

                      {/* Botão de Confirmação */}
                      <button 
                        type="submit"
                        disabled={isFormInvalid}
                        className={`w-full py-3 rounded-lg font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all mt-4 ${
                          isFormInvalid 
                            ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed opacity-50' 
                            : 'bg-[#f8b700] hover:bg-[#e0a400] text-[#0e0f14]'
                        }`}
                      >
                        <CheckCircle className="w-4 h-4 text-inherit shrink-0" />
                        CONFIRMAR COMPRA {paymentMethod}
                      </button>
                    </form>
                  );
                })()
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* NOVA CONTRIBUIÇÃO / MODAL PIX DE OFERTAS */}
      <AnimatePresence>
        {isOfertaModalOpen && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-surface border border-white/10 p-6 rounded-2xl w-full max-w-md shadow-2xl relative"
            >
              <button 
                onClick={() => setIsOfertaModalOpen(false)}
                className="absolute top-4 right-4 text-zinc-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <h2 className="text-xl font-bold font-headline text-white mb-2 flex items-center gap-2">
                <Heart className="w-5 h-5 text-primary fill-primary/20" />
                Nova Contribuição Ministerial
              </h2>
              <p className="text-sm text-on-surface-variant mb-6">
                Amortize sua contribuição dízimo ou oferta voluntária de forma direta.
              </p>
              
              <form onSubmit={handleProcessOffering} className="space-y-4 text-sm">
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-1">Tipo de Contribuição</label>
                  <select 
                    value={offeringType} 
                    onChange={e => setOfferingType(e.target.value)} 
                    className="w-full bg-surface-container border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-primary text-sm appearance-none cursor-pointer"
                  >
                     <option value="Dízimo">Dízimo</option>
                     <option value="Oferta Voluntária">Oferta Voluntária</option>
                     <option value="Missões">Missões Direct</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-1">Valor (R$)</label>
                  <input 
                    type="number" 
                    step="0.01"
                    placeholder="0.00" 
                    value={offeringValue}
                    onChange={e => setOfferingValue(e.target.value)}
                    className="w-full bg-surface-container border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-primary text-xl font-mono font-bold" 
                    required
                  />
                </div>

                <div className="pt-4 flex gap-3">
                  <button 
                    type="button"
                    onClick={() => setIsOfertaModalOpen(false)}
                    className="flex-1 py-3 bg-surface-container border border-white/10 text-white rounded-lg font-bold text-sm hover:bg-white/5 transition-colors"
                  >
                    Cancelar
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 py-3 bg-primary text-on-primary rounded-lg font-bold text-sm hover:bg-primary/90 transition-colors"
                  >
                    Gerar PIX
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
