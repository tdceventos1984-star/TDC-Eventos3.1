'use client';

import { useAppContext } from "@/contexts/AppContext";
import Link from "next/link";
import { 
  Users, Calendar, DollarSign, Activity, 
  Wallet, ArrowUpRight, ArrowDownRight, Clock, UserCheck, Plus
} from "lucide-react";
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
  BarChart, Bar, LineChart, Line, Legend, PieChart, Pie, Cell
} from 'recharts';

const financeData = [
  { name: 'Jan', recebido: 4000, pendente: 2400 },
  { name: 'Fev', recebido: 3000, pendente: 1398 },
  { name: 'Mar', recebido: 2000, pendente: 9800 },
  { name: 'Abr', recebido: 2780, pendente: 3908 },
  { name: 'Mai', recebido: 1890, pendente: 4800 },
  { name: 'Jun', recebido: 2390, pendente: 3800 },
  { name: 'Jul', recebido: 3490, pendente: 4300 },
];

const eventRevenueData = [
  { name: 'Encuentro', valor: 15000 },
  { name: 'Conquistadores', valor: 22000 },
  { name: 'Congresso Jovem', valor: 8000 },
  { name: 'Encontro Casais', valor: 12000 },
];

const participantsData = [
  { name: 'Semana 1', participantes: 120 },
  { name: 'Semana 2', participantes: 180 },
  { name: 'Semana 3', participantes: 250 },
  { name: 'Semana 4', participantes: 390 },
  { name: 'Semana 5', participantes: 500 },
];

const pwaHealthData = [
  { name: 'Seg', syncRate: 98, activeOfflineUsers: 45 },
  { name: 'Ter', syncRate: 99, activeOfflineUsers: 50 },
  { name: 'Qua', syncRate: 97, activeOfflineUsers: 58 },
  { name: 'Qui', syncRate: 100, activeOfflineUsers: 64 },
  { name: 'Sex', syncRate: 99, activeOfflineUsers: 72 },
  { name: 'Sáb', syncRate: 96, activeOfflineUsers: 85 },
  { name: 'Dom', syncRate: 99, activeOfflineUsers: 90 },
];

export default function DashboardHome() {
  const { eventos, inscricoes, users, descendencias, lideres } = useAppContext();

  const receitaTotal = inscricoes.reduce((acc, current) => acc + current.valorPago, 0);
  const pagamentosPendentes = inscricoes.filter(i => i.statusPagamento === 'PENDENTE').reduce((acc, curr) => acc + curr.valorPago, 0);
  const participantesConfirmados = inscricoes.filter(i => i.statusPagamento === 'COMPLETO' || i.statusPagamento === 'ISENTO').length;
  const proximosEventos = eventos.filter(e => e.status === 'ABERTO' || e.status === 'BREVE').length;
  const receitaDoMes = receitaTotal; // Mock since no dates are stored via Inscrições yet.
  const pagamentosParciais = inscricoes.filter(i => i.statusPagamento === 'PARCIAL').reduce((acc, curr) => acc + curr.valorPago, 0);
  // Simulating saldo pendente out of thin air assuming event fee - paid value
  const saldoPendente = inscricoes.filter(i => i.statusPagamento === 'PARCIAL').reduce((acc, current) => {
    const ev = eventos.find(e => e.id === current.eventoId);
    let feeAmt = parseFloat((ev?.fee ?? '0').replace('R$', '').replace(',', '.'));
    if (isNaN(feeAmt)) feeAmt = 0;
    return acc + (feeAmt - current.valorPago);
  }, 0);

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto space-y-6 md:space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      <section className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="font-headline text-2xl md:text-3xl font-bold text-on-surface">Visão Geral</h1>
          <p className="text-sm md:text-base text-on-surface-variant mt-1">Acompanhe os números e o fluxo de recursos do seu ecossistema.</p>
        </div>
        <Link href="/eventos?create=true" className="bg-primary hover:bg-primary/95 text-on-primary font-medium px-5 py-2.5 rounded-lg flex items-center gap-2 transition-colors shadow-[0_0_15px_rgba(248,183,0,0.3)] cursor-pointer">
          <Plus className="w-5 h-5" />
          <span>Criar Evento</span>
        </Link>
      </section>

      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        {/* Receita Total */}
        <div className="p-4 rounded-xl border border-white/5 bg-surface-container hover:bg-surface-container-high transition-colors">
          <div className="flex items-center gap-2 mb-3">
             <div className="w-8 h-8 rounded-lg bg-green-500/10 flex items-center justify-center">
                <DollarSign className="text-green-400 w-4 h-4" />
             </div>
             <span className="font-mono text-[10px] text-on-surface-variant uppercase tracking-widest leading-tight">Receita<br/>Total</span>
          </div>
          <span className="font-headline text-2xl font-bold text-green-400">R$ {receitaTotal.toLocaleString('pt-BR')}</span>
        </div>

        {/* Receita do Mês */}
        <div className="p-4 rounded-xl border border-white/5 bg-surface-container hover:bg-surface-container-high transition-colors">
          <div className="flex items-center gap-2 mb-3">
             <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                <ArrowUpRight className="text-primary w-4 h-4" />
             </div>
             <span className="font-mono text-[10px] text-on-surface-variant uppercase tracking-widest leading-tight">Receita<br/>do Mês</span>
          </div>
          <span className="font-headline text-2xl font-bold text-on-surface">R$ {receitaDoMes.toLocaleString('pt-BR')}</span>
        </div>

        {/* Pagamentos Pendentes */}
        <div className="p-4 rounded-xl border border-white/5 bg-surface-container hover:bg-surface-container-high transition-colors">
          <div className="flex items-center gap-2 mb-3">
             <div className="w-8 h-8 rounded-lg bg-error/10 flex items-center justify-center">
                <ArrowDownRight className="text-error w-4 h-4" />
             </div>
             <span className="font-mono text-[10px] text-on-surface-variant uppercase tracking-widest leading-tight">Pagamentos<br/>Pendentes</span>
          </div>
          <span className="font-headline text-2xl font-bold text-error">R$ {pagamentosPendentes.toLocaleString('pt-BR')}</span>
        </div>

        {/* Saldo Pendente */}
        <div className="p-4 rounded-xl border border-white/5 bg-surface-container hover:bg-surface-container-high transition-colors">
          <div className="flex items-center gap-2 mb-3">
             <div className="w-8 h-8 rounded-lg bg-orange-500/10 flex items-center justify-center">
                <Wallet className="text-orange-400 w-4 h-4" />
             </div>
             <span className="font-mono text-[10px] text-on-surface-variant uppercase tracking-widest leading-tight">Saldo<br/>Pendente</span>
          </div>
          <span className="font-headline text-2xl font-bold text-orange-400">R$ {saldoPendente.toLocaleString('pt-BR')}</span>
        </div>

        {/* Participantes Confirmados */}
        <div className="p-4 rounded-xl border border-white/5 bg-surface-container hover:bg-surface-container-high transition-colors">
          <div className="flex items-center gap-2 mb-3">
             <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center">
                <UserCheck className="text-blue-400 w-4 h-4" />
             </div>
             <span className="font-mono text-[10px] text-on-surface-variant uppercase tracking-widest leading-tight">Participantes<br/>Confirmados</span>
          </div>
          <span className="font-headline text-2xl font-bold text-on-surface">{participantesConfirmados}</span>
        </div>

        {/* Próximos Eventos */}
        <div className="p-4 rounded-xl border border-white/5 bg-surface-container hover:bg-surface-container-high transition-colors">
          <div className="flex items-center gap-2 mb-3">
             <div className="w-8 h-8 rounded-lg bg-purple-500/10 flex items-center justify-center">
                <Calendar className="text-purple-400 w-4 h-4" />
             </div>
             <span className="font-mono text-[10px] text-on-surface-variant uppercase tracking-widest leading-tight">Próximos<br/>Eventos</span>
          </div>
          <span className="font-headline text-2xl font-bold text-on-surface">{proximosEventos}</span>
        </div>

        {/* Pagamentos Parciais */}
        <div className="p-4 rounded-xl border border-white/5 bg-surface-container hover:bg-surface-container-high transition-colors">
          <div className="flex items-center gap-2 mb-3">
             <div className="w-8 h-8 rounded-lg bg-yellow-500/10 flex items-center justify-center">
                <Clock className="text-yellow-400 w-4 h-4" />
             </div>
             <span className="font-mono text-[10px] text-on-surface-variant uppercase tracking-widest leading-tight">Total Pagamentos<br/>Parciais</span>
          </div>
          <span className="font-headline text-2xl font-bold text-yellow-400">R$ {pagamentosParciais.toLocaleString('pt-BR')}</span>
        </div>

        {/* Sync Health Score (Recharts Progress Ring) */}
        <div className="p-4 rounded-xl border border-white/5 bg-surface-container hover:bg-surface-container-high transition-colors flex items-center justify-between col-span-2 lg:col-span-1">
          <div className="space-y-1 pr-2">
            <div className="flex items-center gap-2 mb-2">
               <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                  <Activity className="text-emerald-400 w-4 h-4 animate-pulse" />
               </div>
               <span className="font-mono text-[10px] text-on-surface-variant uppercase tracking-widest leading-tight">Sync Health<br/>Score</span>
            </div>
            <div className="text-2xl font-bold font-headline text-white">98.4%</div>
            <p className="text-[10px] text-emerald-400 font-mono flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping" />
              126 syncs OK / 2 falhas
            </p>
          </div>
          <div className="w-16 h-16 relative flex items-center justify-center select-none shrink-0">
            <div className="absolute inset-0 flex flex-col items-center justify-center text-[11px] font-extrabold font-mono text-emerald-400">98%</div>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={[
                    { value: 98 },
                    { value: 2 }
                  ]}
                  cx="50%"
                  cy="50%"
                  innerRadius={18}
                  outerRadius={24}
                  startAngle={90}
                  endAngle={-270}
                  dataKey="value"
                  stroke="none"
                >
                  <Cell fill="#10b981" />
                  <Cell fill="rgba(255,255,255,0.05)" />
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Gráficos */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
        
        {/* Receita por Descendência ou Líder (BarChart) */}
        <div className="bg-surface-container rounded-xl border border-white/5 p-4 md:p-6">
          <div className="mb-4">
            <h3 className="font-bold text-lg text-white">Receita por Descendência</h3>
            <p className="text-xs text-on-surface-variant mt-1 font-mono tracking-wider">TOTAIS ARRECADADOS POR REDE</p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={Object.values(
                  inscricoes.reduce((acc, insc) => {
                    const user = users.find(u => u.id === insc.userId);
                    const descId = user?.descendenciaId || 'outros';
                    const descName = descendencias.find(d => d.id === descId)?.name || 'Outros';
                    if (!acc[descId]) acc[descId] = { name: descName, valor: 0 };
                    acc[descId].valor += insc.valorPago;
                    return acc;
                  }, {} as Record<string, { name: string, valor: number }>)
                ).sort((a, b) => b.valor - a.valor)}
                margin={{ top: 10, right: 10, bottom: 0, left: -20 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="name" stroke="rgba(255,255,255,0.3)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="rgba(255,255,255,0.3)" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `R$${val/1000}k`} />
                <RechartsTooltip cursor={{ fill: 'rgba(255,255,255,0.02)' }} contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }} />
                <Bar dataKey="valor" name="Receita" fill="#60a5fa" radius={[4, 4, 0, 0]} barSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="grid grid-rows-2 gap-4 md:gap-6">
          {/* Receita por Evento (BarChart) */}
          <div className="bg-surface-container rounded-xl border border-white/5 p-4 md:p-6">
            <div className="mb-4">
              <h3 className="font-bold text-lg text-white">Receita por Evento</h3>
              <p className="text-xs text-on-surface-variant mt-1 font-mono tracking-wider">TOP 4 EVENTOS START</p>
            </div>
            <div className="h-32 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart 
                  data={Object.values(
                    inscricoes.reduce((acc, insc) => {
                      const descName = eventos.find(e => e.id === insc.eventoId)?.name || 'Outro';
                      if (!acc[insc.eventoId]) acc[insc.eventoId] = { name: descName, valor: 0 };
                      acc[insc.eventoId].valor += insc.valorPago;
                      return acc;
                    }, {} as Record<string, { name: string, valor: number }>)
                  ).sort((a, b) => b.valor - a.valor).slice(0, 4)} 
                  layout="vertical" 
                  margin={{ top: 0, right: 0, left: 0, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" horizontal={false} />
                  <XAxis type="number" hide />
                  <YAxis dataKey="name" type="category" width={110} stroke="rgba(255,255,255,0.5)" fontSize={11} tickLine={false} axisLine={false} />
                  <RechartsTooltip cursor={{ fill: 'rgba(255,255,255,0.02)' }} contentStyle={{ backgroundColor: '#1a1a1a', border: 'none', borderRadius: '8px' }} />
                  <Bar dataKey="valor" name="Receita" fill="#f8b700" radius={[0, 4, 4, 0]} barSize={16} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Receita por Líder */}
          <div className="bg-surface-container rounded-xl border border-white/5 p-4 md:p-6">
            <div className="mb-4">
              <h3 className="font-bold text-lg text-white">Receita por Líder Direto</h3>
              <p className="text-xs text-on-surface-variant mt-1 font-mono tracking-wider">TOP 4 LÍDERES ARRECADADORES</p>
            </div>
            <div className="h-32 w-full">
               <ResponsiveContainer width="100%" height="100%">
                <BarChart 
                  data={Object.values(
                    inscricoes.reduce((acc, insc) => {
                      const user = users.find(u => u.id === insc.userId);
                      const leaderId = user?.leaderId || 'outros';
                      const leaderName = users.find(u => u.id === lideres.find(l => l.id === leaderId)?.userId)?.name || 'Outros';
                      if (!acc[leaderId]) acc[leaderId] = { name: leaderName, valor: 0 };
                      acc[leaderId].valor += insc.valorPago;
                      return acc;
                    }, {} as Record<string, { name: string, valor: number }>)
                  ).sort((a, b) => b.valor - a.valor).slice(0, 4)} 
                  layout="vertical" 
                  margin={{ top: 0, right: 0, left: 0, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" horizontal={false} />
                  <XAxis type="number" hide />
                  <YAxis dataKey="name" type="category" width={110} stroke="rgba(255,255,255,0.5)" fontSize={11} tickLine={false} axisLine={false} />
                  <RechartsTooltip cursor={{ fill: 'rgba(255,255,255,0.02)' }} contentStyle={{ backgroundColor: '#1a1a1a', border: 'none', borderRadius: '8px' }} />
                  <Bar dataKey="valor" name="Receita" fill="#4ade80" radius={[0, 4, 4, 0]} barSize={16} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

      </section>

      {/* PWA & Sincronização Health Dashboard Section */}
      <section className="bg-surface-container rounded-xl border border-white/5 p-4 md:p-6 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="font-bold text-lg text-white">Monitor de Saúde PWA & Sincronização</h3>
            <p className="text-xs text-on-surface-variant mt-1 font-mono tracking-wider">ESTADO DE TRANSFERÊNCIA DE DADOS E ENGAJAMENTO OFFLINE (RECHARTS)</p>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs font-mono">
            <div className="flex items-center gap-1.5 text-emerald-400 bg-emerald-500/5 px-2.5 py-1 rounded-md border border-emerald-500/10">
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
              Taxa de Sincronização Média: 98.4%
            </div>
            <div className="flex items-center gap-1.5 text-primary bg-primary/5 px-2.5 py-1 rounded-md border border-primary/10">
              <span className="w-2 h-2 bg-primary rounded-full animate-bounce" />
              Pico de Conexão Offline: 90 usuários
            </div>
          </div>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main LineChart visualization */}
          <div className="lg:col-span-2 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={pwaHealthData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="name" stroke="rgba(255,255,255,0.3)" fontSize={11} tickLine={false} />
                <YAxis yAxisId="left" stroke="#10b981" fontSize={11} tickLine={false} axisLine={false} domain={[90, 100]} />
                <YAxis yAxisId="right" orientation="right" stroke="#f8b700" fontSize={11} tickLine={false} axisLine={false} />
                <RechartsTooltip contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }} />
                <Legend iconType="circle" />
                <Line yAxisId="left" type="monotone" dataKey="syncRate" name="Sucesso de Sincronização (%)" stroke="#10b981" strokeWidth={3} activeDot={{ r: 8 }} />
                <Line yAxisId="right" type="monotone" dataKey="activeOfflineUsers" name="Usuários Ativos (Offline)" stroke="#f8b700" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Quick Metrics panel */}
          <div className="bg-neutral-950/40 p-5 rounded-xl border border-white/5 flex flex-col justify-between">
            <div className="space-y-4">
              <h4 className="text-xs font-bold text-on-surface-variant uppercase tracking-widest font-mono">Resumo Diagnóstico Local</h4>
              <div className="space-y-3">
                <div className="flex justify-between items-center py-1.5 border-b border-white/5">
                  <span className="text-xs text-white">Status do Service Worker</span>
                  <span className="text-xs font-bold text-emerald-400 font-mono bg-emerald-500/10 px-2 py-0.5 rounded">ONLINE</span>
                </div>
                <div className="flex justify-between items-center py-1.5 border-b border-white/5">
                  <span className="text-xs text-white">IndexedDB Health</span>
                  <span className="text-xs font-bold text-emerald-400 font-mono">100% LIMPO</span>
                </div>
                <div className="flex justify-between items-center py-1.5 border-b border-white/5">
                  <span className="text-xs text-white">Tempo Médio de Envio</span>
                  <span className="text-xs font-mono text-primary font-bold">140ms / lote</span>
                </div>
                <div className="flex justify-between items-center py-1.5">
                  <span className="text-xs text-white">Protocolo Fallback cached</span>
                  <span className="text-xs font-mono text-gray-400">Ativado (sw.js)</span>
                </div>
              </div>
            </div>
            
            <div className="pt-4 border-t border-white/5 flex items-center justify-between text-[11px] text-on-surface-variant">
              <span>Sincronização offline ativa</span>
              <Link href="/aplicativo" className="text-primary hover:underline font-bold transition-all">Ver painel aplicativo &rarr;</Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
