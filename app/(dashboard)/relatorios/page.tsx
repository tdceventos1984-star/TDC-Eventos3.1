'use client';

import { PieChart, FileText, Download, FileSpreadsheet } from 'lucide-react';

export default function RelatoriosPage() {
  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto space-y-6">
      
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-2xl font-bold text-on-surface">Consultar Relatórios</h1>
          <p className="text-sm text-on-surface-variant mt-1">Geração de documentos e consolidações em PDF e Excel.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 mt-6">
        {[
          { title: 'Financeiros', desc: 'Resumo geral de entradas e saídas', icon: PieChart, color: 'text-primary', bg: 'bg-primary/10' },
          { title: 'Eventos', desc: 'Métricas de engajamento e vendas', icon: FileText, color: 'text-blue-400', bg: 'bg-blue-400/10' },
          { title: 'Participantes', desc: 'Relação completa de todos inscritos', icon: FileText, color: 'text-emerald-400', bg: 'bg-emerald-400/10' },
          { title: 'Pagamentos Pendentes', desc: 'Inscrições e boletos em aberto', icon: FileText, color: 'text-error', bg: 'bg-error/10' },
          { title: 'Pagamentos Parciais', desc: 'Controle de valores fracionados', icon: FileText, color: 'text-orange-400', bg: 'bg-orange-400/10' },
          { title: 'Pagamentos Completos', desc: 'Relação de quitações totais', icon: FileText, color: 'text-green-400', bg: 'bg-green-400/10' },
        ].map((report, i) => (
          <div key={i} className="p-5 rounded-2xl border border-white/5 bg-surface-container hover:border-white/10 transition-colors flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-3 mb-4">
                 <div className={`w-10 h-10 rounded-xl ${report.bg} flex items-center justify-center`}>
                    <report.icon className={`w-5 h-5 ${report.color}`} />
                 </div>
                 <h3 className="font-headline font-bold text-lg text-white">{report.title}</h3>
              </div>
              <p className="text-on-surface-variant text-sm mb-6 h-10">{report.desc}</p>
            </div>
            <div className="flex gap-2">
               <button className="flex-1 py-2 bg-error/10 text-error hover:bg-error/20 rounded-lg text-[10px] font-bold font-mono tracking-widest uppercase transition-colors flex justify-center items-center gap-1.5 focus:outline-none">
                  <Download className="w-3.5 h-3.5" /> PDF
               </button>
               <button className="flex-1 py-2 bg-green-500/10 text-green-400 hover:bg-green-500/20 rounded-lg text-[10px] font-bold font-mono tracking-widest uppercase transition-colors flex justify-center items-center gap-1.5 focus:outline-none">
                  <FileSpreadsheet className="w-3.5 h-3.5" /> Excel
               </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
