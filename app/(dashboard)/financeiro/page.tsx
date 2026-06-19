'use client';

import React, { useState } from 'react';
import { 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  CreditCard, 
  ArrowUpRight, 
  ArrowDownRight, 
  Filter, 
  Plus, 
  Download,
  MoreVertical,
  Calendar,
  CheckCircle,
  AlertTriangle,
  Ticket
} from 'lucide-react';
import { useAppContext, Inscricao, Evento, User } from '@/contexts/AppContext';

export default function FinanceiroPage() {
  const { inscricoes, eventos, users, updateInscricao, currentUser } = useAppContext();
  const [filterType, setFilterType] = useState('all');

  // Calculate metrics
  const receitaEventos = inscricoes.reduce((acc, curr) => acc + curr.valorPago, 0);
  
  // Create mock general transactions alongside event payments
  const combinedTransactions = [
    ...inscricoes.map((insc) => {
      const user = users.find(u => u.id === insc.userId) || (currentUser && currentUser.id === insc.userId ? currentUser : null);
      const evento = eventos.find(e => e.id === insc.eventoId);
      return {
        id: insc.id,
        description: `Pagamento: ${user?.name || 'Participante'}`,
        category: 'Entrada',
        type: `Inscrição - ${evento?.name || 'Evento'}`,
        date: 'Data da Inscrição', // Placeholder since date isn't in Inscricao model yet
        amount: `R$ ${insc.valorPago.toFixed(2).replace('.', ',')}`,
        numericAmount: insc.valorPago,
        status: insc.statusPagamento,
        isInscricao: true,
        inscricaoObj: insc
      };
    }),
    {
      id: 'mock-1',
      description: 'Dízimos - Culto Jovem',
      category: 'Entrada',
      type: 'Dízimo',
      date: '11 Jun, 2026',
      amount: 'R$ 4.500,00',
      numericAmount: 4500,
      status: 'PAGO',
      isInscricao: false
    },
    {
      id: 'mock-2',
      description: 'Ofertas Diversas',
      category: 'Entrada',
      type: 'Oferta',
      date: '09 Jun, 2026',
      amount: 'R$ 2.340,50',
      numericAmount: 2340.50,
      status: 'PAGO',
      isInscricao: false
    },
    {
      id: 'mock-3',
      description: 'Pagamento de Aluguel e Internet',
      category: 'Saída',
      type: 'Despesa Fixa',
      date: '05 Jun, 2026',
      amount: '-R$ 8.000,00',
      numericAmount: -8000,
      status: 'PAGO',
      isInscricao: false
    }
  ];

  // Filtering
  const filteredTransactions = combinedTransactions.filter(tx => {
    if (filterType === 'receitas') return tx.category === 'Entrada';
    if (filterType === 'despesas') return tx.category === 'Saída';
    if (filterType === 'pendentes') return tx.status === 'PENDENTE' || tx.status === 'PARCIAL';
    return true;
  });

  const totalEntrada = combinedTransactions.filter(t => t.category === 'Entrada').reduce((acc, curr) => acc + curr.numericAmount, 0);
  const totalSaida = combinedTransactions.filter(t => t.category === 'Saída').reduce((acc, curr) => acc + Math.abs(curr.numericAmount), 0);
  const saldoFinal = totalEntrada - totalSaida;
  
  const pagamentosCompletos = inscricoes.filter(i => i.statusPagamento === 'COMPLETO').length;
  const pagamentosPendentes = inscricoes.filter(i => i.statusPagamento === 'PENDENTE').length;
  const pagamentosParciais = inscricoes.filter(i => i.statusPagamento === 'PARCIAL').length;

  const handleUpdateStatus = (id: string, newStatus: any) => {
    updateInscricao(id, { statusPagamento: newStatus });
  };

  return (
    <div className="p-4 md:p-6 max-w-[1600px] mx-auto w-full space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold font-headline mb-1 text-on-surface">Pagamentos & Financeiro</h1>
          <p className="text-sm text-on-surface-variant">Monitore fluxo de caixa, pagamentos de eventos e conciliações.</p>
        </div>
        <div className="flex-shrink-0 flex items-center gap-2 w-full md:w-auto">
          <button className="flex-1 md:flex-none justify-center bg-surface-container-high border border-white/10 text-on-surface font-bold text-sm px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-white/5 transition-colors">
            <Download className="w-4 h-4" />
            Exportar
          </button>
          <button className="flex-1 md:flex-none justify-center bg-primary text-on-primary font-bold text-sm px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-primary/90 transition-colors">
            <Plus className="w-4 h-4" />
            Nova Transação
          </button>
        </div>
      </div>

      {/* Overview Cards (Metrics) */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Saldo Atual', value: `R$ ${saldoFinal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, icon: DollarSign, color: 'text-white' },
          { label: 'Entradas (Total)', value: `R$ ${totalEntrada.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, icon: TrendingUp, color: 'text-green-400' },
          { label: 'Saídas (Total)', value: `R$ ${totalSaida.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, icon: TrendingDown, color: 'text-error' },
          { label: 'Recebido de Eventos', value: `R$ ${receitaEventos.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, icon: Ticket, color: 'text-primary' },
        ].map((stat, i) => (
          <div key={i} className="bg-surface-container rounded-xl p-4 border border-white/5 flex flex-col gap-2">
             <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-md bg-white/5 flex items-center justify-center">
                   <stat.icon className={`w-3.5 h-3.5 ${stat.color}`} />
                </div>
                <div className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider leading-tight">{stat.label}</div>
             </div>
             <div className={`text-xl md:text-2xl font-bold font-mono ${stat.color}`}>{stat.value}</div>
          </div>
        ))}
      </div>
      
      {/* Pagamentos de Eventos Status */}
      <div className="grid grid-cols-3 gap-4">
          <div className="bg-surface-container rounded-xl p-4 border border-white/5 flex items-center justify-between">
              <div>
                 <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider block mb-1">Insc. Pagas</span>
                 <span className="text-xl font-bold text-green-400 font-mono">{pagamentosCompletos}</span>
              </div>
              <CheckCircle className="w-6 h-6 text-green-500/50" />
          </div>
          <div className="bg-surface-container rounded-xl p-4 border border-white/5 flex items-center justify-between">
              <div>
                 <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider block mb-1">Insc. Parciais</span>
                 <span className="text-xl font-bold text-yellow-400 font-mono">{pagamentosParciais}</span>
              </div>
              <AlertTriangle className="w-6 h-6 text-yellow-500/50" />
          </div>
          <div className="bg-surface-container rounded-xl p-4 border border-white/5 flex items-center justify-between">
              <div>
                 <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider block mb-1">Insc. Pendentes</span>
                 <span className="text-xl font-bold text-error font-mono">{pagamentosPendentes}</span>
              </div>
              <AlertTriangle className="w-6 h-6 text-error/50" />
          </div>
      </div>

      {/* Filters Area */}
      <div className="bg-surface-container rounded-xl p-3 border border-white/5 flex flex-col sm:flex-row justify-between items-center gap-3">
        <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto pb-2 sm:pb-0">
          <button onClick={() => setFilterType('all')} className={`px-4 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors whitespace-nowrap ${filterType === 'all' ? 'bg-white/10 text-white' : 'text-on-surface-variant hover:bg-white/5'}`}>
            Tudo
          </button>
          <button onClick={() => setFilterType('receitas')} className={`px-4 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors whitespace-nowrap ${filterType === 'receitas' ? 'bg-green-500/10 text-green-400' : 'text-on-surface-variant hover:bg-white/5'}`}>
            Entradas
          </button>
          <button onClick={() => setFilterType('despesas')} className={`px-4 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors whitespace-nowrap ${filterType === 'despesas' ? 'bg-error/10 text-error' : 'text-on-surface-variant hover:bg-white/5'}`}>
            Saídas
          </button>
          <button onClick={() => setFilterType('pendentes')} className={`px-4 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors whitespace-nowrap ${filterType === 'pendentes' ? 'bg-yellow-500/10 text-yellow-400' : 'text-on-surface-variant hover:bg-white/5'}`}>
            Pendentes
          </button>
        </div>
      </div>

      {/* Transactions Table Container */}
      <div className="bg-surface-container border border-white/5 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/5 text-[10px] uppercase tracking-widest text-on-surface-variant font-bold bg-white/[0.02]">
                <th className="p-4">Descrição</th>
                <th className="p-4 hidden sm:table-cell">Referência</th>
                <th className="p-4 hidden md:table-cell">Data</th>
                <th className="p-4 text-right">Valor</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-center">Gestão</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-sm">
              {filteredTransactions.map((tx) => (
                <tr key={tx.id} className="hover:bg-white/[0.02] transition-colors group">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border ${
                        tx.category === 'Entrada' ? 'bg-green-500/10 border-green-500/20 text-green-400' : 'bg-error/10 border-error/20 text-error'
                      }`}>
                        {tx.category === 'Entrada' ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
                      </div>
                      <div className="font-bold text-white text-xs md:text-sm">{tx.description}</div>
                    </div>
                  </td>
                  <td className="p-4 hidden sm:table-cell">
                    <span className="inline-flex items-center px-2 py-1 rounded bg-surface border border-white/10 text-[10px] uppercase tracking-wider font-mono text-on-surface-variant whitespace-nowrap">
                      {tx.type}
                    </span>
                  </td>
                  <td className="p-4 text-[11px] font-mono text-on-surface-variant hidden md:table-cell">
                    {tx.date}
                  </td>
                  <td className={`p-4 text-right font-mono text-xs md:text-sm font-bold ${tx.category === 'Entrada' ? 'text-green-400' : 'text-error'}`}>
                    {tx.amount}
                  </td>
                  <td className="p-4">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm text-[10px] font-bold uppercase tracking-wider border ${
                        tx.status === 'COMPLETO' || tx.status === 'PAGO' ? 'border-green-500/30 text-green-400 bg-green-500/10' : 
                        tx.status === 'PENDENTE' ? 'border-error/30 text-error bg-error/10' : 
                        tx.status === 'ISENTO' ? 'border-blue-500/30 text-blue-400 bg-blue-500/10' : 
                        'border-white/10 text-on-surface-variant bg-white/5'
                    }`}>
                      {tx.status}
                    </span>
                  </td>
                  <td className="p-4 text-center">
                    {tx.isInscricao && (tx.status === 'PENDENTE' || tx.status === 'PARCIAL') ? (
                       <div className="flex items-center justify-center gap-2">
                           <button onClick={() => handleUpdateStatus(tx.id as string, 'COMPLETO')} title="Marcar como Pago" className="text-green-400 hover:text-white p-1.5 rounded hover:bg-green-500/20 transition-colors">
                             <CheckCircle className="w-4 h-4" />
                           </button>
                       </div>
                    ) : (
                      <span className="text-[10px] text-on-surface-variant italic dark:text-gray-500">-</span>
                    )}
                  </td>
                </tr>
              ))}
              {filteredTransactions.length === 0 && (
                <tr>
                   <td colSpan={6} className="p-8 text-center text-on-surface-variant text-sm">Nenhuma transação encontrada.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
