'use client';

import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Search, 
  Filter, 
  Clock, 
  User, 
  Database, 
  ShieldAlert,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Download,
  AlertOctagon
} from 'lucide-react';
import { useAppContext } from '@/contexts/AppContext';

interface AuditLog {
  id: string;
  timestamp: string;
  user: string;
  role: string;
  action: string;
  module: string;
  details: string;
  status: string;
  ip: string;
}

const mockLogs: AuditLog[] = [
  {
    id: 'LOG-001',
    timestamp: '2026-06-11 16:45:22',
    user: 'Alex Thompson',
    role: 'Super Administrador',
    action: 'Criação de Evento',
    module: 'Administração de Eventos',
    details: 'Criou o evento "TDC Innovation Summit 2024" com ID 459.',
    status: 'SUCESSO',
    ip: '192.168.1.105'
  },
  {
    id: 'LOG-002',
    timestamp: '2026-06-11 15:30:05',
    user: 'Maria Silva',
    role: 'Administrador',
    action: 'Exclusão de Célula',
    module: 'Controle de Atividades',
    details: 'Excluiu a célula "Célula Nova Vida" (ID 12).',
    status: 'ALERTA',
    ip: '172.16.0.44'
  },
  {
    id: 'LOG-003',
    timestamp: '2026-06-11 14:15:00',
    user: 'João Pedro',
    role: 'Financeiro',
    action: 'Lançamento Financeiro',
    module: 'Auxiliar Pagamentos',
    details: 'Lançou despesa "Aluguel Maio" no valor de R$ 8.000,00.',
    status: 'SUCESSO',
    ip: '10.0.0.12'
  },
  {
    id: 'LOG-004',
    timestamp: '2026-06-11 11:20:10',
    user: 'Sistema',
    role: 'Sistema',
    action: 'Backup Automático',
    module: 'Sistema',
    details: 'Backup completo do banco de dados realizado com sucesso.',
    status: 'SUCESSO',
    ip: '127.0.0.1'
  },
  {
    id: 'LOG-005',
    timestamp: '2026-06-11 09:05:41',
    user: 'Visitante_44',
    role: 'Desconhecido',
    action: 'Tentativa de Login',
    module: 'Segurança',
    details: '5 tentativas falhas de login para o usuário "admin".',
    status: 'FALHA',
    ip: '203.0.113.45'
  },
  {
    id: 'LOG-006',
    timestamp: '2026-06-10 18:40:12',
    user: 'Ana Beatriz',
    role: 'Líder',
    action: 'Atualização de Permissões',
    module: 'Hierarquias e Papéis',
    details: 'Tentativa de acessar o módulo Financeiro sem permissão.',
    status: 'FALHA',
    ip: '192.168.1.200'
  },
  {
    id: 'LOG-007',
    timestamp: '2026-06-10 11:32:05',
    user: 'Carolina Dias',
    role: 'Membro',
    action: 'Falha de Pagamento (Premium)',
    module: 'Financeiro',
    details: 'Tentativa de inscrição no TDC Conexão G12 falhou devido a saldo insuficiente no cartão.',
    status: 'FALHA',
    ip: '191.220.12.35'
  },
  {
    id: 'LOG-008',
    timestamp: '2026-06-09 14:12:04',
    user: 'Pedro Souza',
    role: 'Membro',
    action: 'Falha de Pagamento (Premium)',
    module: 'Financeiro',
    details: 'Cartão recusado pelo banco emissor na compra do ingresso premium para o Workshop Ministerial.',
    status: 'FALHA',
    ip: '187.104.9.22'
  }
];

export default function AuditLogsPage() {
  const { addAuditLog } = useAppContext();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedModule, setSelectedModule] = useState('Todos os Módulos');
  const [selectedStatus, setSelectedStatus] = useState('Todos os Status');
  const [logs, setLogs] = useState<AuditLog[]>(mockLogs);

  const loadLogs = () => {
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem('tdc_audit_logs');
        const liveLogs = stored ? JSON.parse(stored) : [];
        const mappedLogs = liveLogs.map((item: any) => ({
          id: item.id || `LOG-REAL-${Math.floor(Math.random() * 1000)}`,
          timestamp: item.timestamp || new Date().toISOString(),
          user: item.user || 'Geraldo Martins',
          role: item.role || 'LIDER',
          action: item.action || 'Ação Sockets',
          module: item.module || 'Chat Realtime',
          details: item.details || '',
          status: item.status || 'SUCESSO',
          ip: item.ip || '127.0.0.1'
        }));
        setLogs([...mappedLogs, ...mockLogs]);
      } catch (e) {
        console.error('Failed to parse logs from localStorage', e);
      }
    }
  };

  useEffect(() => {
    loadLogs();
  }, []);

  const handleSimulatePaymentFailure = async () => {
    const names = ['Mateus Neves', 'Beatriz Castelo', 'Tiago Abreu', 'Júlia Nogueira'];
    const events = ['Encuentro com Deus', 'Conquistadores', 'Congressos Alinhamento', 'Retiros Jovem'];
    const randomName = names[Math.floor(Math.random() * names.length)];
    const randomEvent = events[Math.floor(Math.random() * events.length)];
    const details = `Tentativa de pagamento recusada: Inscrição Premium de ${randomName} no evento "${randomEvent}" falhou. Detalhe: Cartão com saldo insuficiente ou recusado pelo emissor.`;
    
    if (addAuditLog) {
      await addAuditLog('Falha de Pagamento (Premium)', 'Financeiro', details, 'FALHA');
      loadLogs();
    } else {
      // Fallback local state save if context function is not loaded
      const newEntry = {
        id: `LOG-SM-${Math.floor(100000 + Math.random() * 900000)}`,
        timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
        user: randomName,
        role: 'Membro',
        action: 'Falha de Pagamento (Premium)',
        module: 'Financeiro',
        details: details,
        status: 'FALHA',
        ip: '186.204.4.15'
      };
      setLogs(prev => [newEntry, ...prev]);
    }
  };

  const handleExport = () => {
    try {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(logs, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", `churchcloud_logs_${Date.now()}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    } catch (err) {
      console.warn("Failed to trigger automated export path in sandboxed frame.", err);
    }
  };

  const handleExportFilteredJSON = () => {
    try {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(filteredLogs, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", `current_audit_logs_${Date.now()}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    } catch (err) {
      console.warn("Failed to trigger automated export path in sandboxed frame.", err);
    }
  };

  // Filter logs reactively
  const filteredLogs = logs.filter(log => {
    const term = searchTerm.toLowerCase().trim();
    
    // Check if user typed a numeric or IP-like string (only digits, dots, colons)
    const isIpOrNumeric = /^[0-9.:]+$/.test(term);
    
    let matchesSearch = !term;
    if (term) {
      if (isIpOrNumeric) {
        matchesSearch = log.ip.toLowerCase().includes(term);
      } else {
        matchesSearch = 
          log.user.toLowerCase().includes(term) ||
          log.action.toLowerCase().includes(term) ||
          log.details.toLowerCase().includes(term) ||
          log.module.toLowerCase().includes(term) ||
          log.ip.toLowerCase().includes(term);
      }
    }

    // Module filter matching
    let matchesModule = true;
    if (selectedModule !== 'Todos os Módulos') {
      const lm = log.module.toLowerCase();
      const la = log.action.toLowerCase();
      if (selectedModule === 'Segurança') {
        matchesModule = lm.includes('segurança') || lm.includes('socket') || lm.includes('conexao') || lm.includes('chat');
      } else if (selectedModule === 'Financeiro') {
        matchesModule = lm.includes('pagamentos') || lm.includes('financeiro');
      } else if (selectedModule === 'Eventos') {
        matchesModule = lm.includes('eventos');
      } else if (selectedModule === 'Sincronização') {
        matchesModule = lm.includes('sincroniz') || lm.includes('pwa') || lm.includes('sync') || la.includes('sincroniz') || la.includes('sync');
      } else if (selectedModule === 'Usuários') {
        matchesModule = !lm.includes('eventos') && !lm.includes('financeiro') && !lm.includes('segurança') && !lm.includes('chat') && !lm.includes('sincroniz') && !lm.includes('pwa') && !lm.includes('sync');
      } else if (selectedModule === 'Chat Realtime') {
        matchesModule = lm.includes('chat') || lm.includes('sockets');
      } else {
        matchesModule = lm.includes(selectedModule.toLowerCase());
      }
    }

    // Status filter matching
    const matchesStatus = selectedStatus === 'Todos os Status' || log.status.toUpperCase() === selectedStatus.toUpperCase();

    return matchesSearch && matchesModule && matchesStatus;
  });

  return (
    <div className="p-6 md:p-8 max-w-[1600px] mx-auto w-full animate-in fade-in duration-300">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <div className="flex items-center gap-2 text-sm text-on-surface-variant mb-2">
            <span>Configurações</span>
            <span>/</span>
            <span className="text-primary font-medium">Logs de Auditoria</span>
          </div>
          <h1 className="text-3xl font-bold font-headline mb-2 text-primary">Logs de Auditoria</h1>
          <p className="text-on-surface-variant">Monitore todas as ações de usuários, alterações de dados e acessos ao sistema em tempo real.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button 
            onClick={handleSimulatePaymentFailure}
            className="bg-red-500/15 border border-red-500/30 text-red-400 font-medium px-4 py-2.5 rounded-lg flex items-center gap-2 hover:bg-red-500/25 transition-colors text-sm"
          >
            <AlertOctagon className="w-5 h-5 text-red-200 animate-pulse" />
            Simular Falha de Pagamento (Premium)
          </button>

          <button 
            onClick={handleExport}
            className="bg-surface border border-white/10 text-on-surface font-medium px-4 py-2.5 rounded-lg flex items-center gap-2 hover:bg-white/5 hover:text-white transition-colors"
          >
            <Download className="w-5 h-5" />
            Exportar Logs
          </button>

          <button 
            onClick={handleExportFilteredJSON}
            className="bg-primary hover:bg-primary/95 text-black font-semibold px-4 py-2.5 rounded-lg flex items-center gap-2 transition-all text-sm shadow-md"
            id="btn-export-filtered-json"
          >
            <Download className="w-5 h-5" />
            Exportar JSON
          </button>
        </div>
      </div>

      <div className="bg-surface-container rounded-xl p-4 border border-white/5 mb-6 flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="w-full sm:w-96 relative">
          <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant" />
          <input 
            type="text" 
            placeholder="Buscar por usuário, ação, módulo ou IP..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-surface border border-white/10 rounded-lg pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-primary text-white placeholder:text-on-surface-variant"
          />
        </div>
        
        <div className="flex items-center gap-3 w-full sm:w-auto overflow-x-auto pb-2 sm:pb-0">
          <div className="flex items-center gap-2 text-sm font-medium mr-2 text-on-surface-variant">
            <Filter className="w-4 h-4" />
            Filtros
          </div>
          <select 
            value={selectedModule}
            onChange={(e) => setSelectedModule(e.target.value)}
            className="bg-surface border border-white/10 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-primary text-white cursor-pointer"
          >
            <option>Todos os Módulos</option>
            <option>Segurança</option>
            <option>Financeiro</option>
            <option>Eventos</option>
            <option>Sincronização</option>
            <option>Usuários</option>
            <option>Chat Realtime</option>
          </select>
          <select 
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="bg-surface border border-white/10 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-primary text-white cursor-pointer"
          >
            <option>Todos os Status</option>
            <option>SUCESSO</option>
            <option>FALHA</option>
            <option>ALERTA</option>
          </select>
        </div>
      </div>

      <div className="bg-surface-container border border-white/5 rounded-xl overflow-hidden">
        <div className="overflow-x-auto border-b border-white/5">
          <table className="w-full text-left border-collapse min-w-[1000px]">
            <thead>
              <tr className="border-b border-white/5 text-[10px] uppercase tracking-widest text-on-surface-variant font-bold bg-white/[0.02]">
                <th className="p-4 w-48">Data/Hora</th>
                <th className="p-4 w-48">Usuário</th>
                <th className="p-4 w-48">Ação/Módulo</th>
                <th className="p-4">Detalhes</th>
                <th className="p-4 w-32">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-sm">
              {filteredLogs.length > 0 ? (
                filteredLogs.map(log => (
                  <tr 
                    key={log.id} 
                    className={`transition-colors group ${
                      log.status.toUpperCase().includes('FALHA') 
                        ? 'bg-red-500/10 hover:bg-red-500/15 text-red-200 border-l-[3px] border-l-red-500' 
                        : 'hover:bg-white/[0.02]'
                    }`}
                  >
                    <td className="p-4">
                      <div className="flex items-center gap-2 text-on-surface-variant font-mono text-xs">
                        <Clock className="w-3.5 h-3.5 text-primary" />
                        {log.timestamp}
                      </div>
                      <div className="text-[10px] text-on-surface-variant mt-1 font-mono">
                        IP: {log.ip}
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-primary shrink-0" />
                        <span className="font-bold text-white truncate max-w-[130px]">{log.user}</span>
                      </div>
                      <span className="text-[10px] uppercase font-mono tracking-widest text-on-surface-variant block mt-1">
                        {log.role}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="font-medium text-white mb-1 truncate max-w-[150px]">{log.action}</div>
                      <div className="flex items-center gap-1 text-[10px] uppercase font-mono tracking-widest text-on-surface-variant">
                        <Database className="w-3 h-3 text-primary shrink-0" />
                        {log.module}
                      </div>
                    </td>
                    <td className="p-4 text-on-surface-variant text-xs leading-relaxed max-w-[360px] truncate group-hover:text-white transition-colors" title={log.details}>
                      {log.details}
                    </td>
                    <td className="p-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                        log.status === 'SUCESSO' 
                          ? 'border-green-500/30 text-green-400 bg-green-500/10' 
                          : log.status === 'FALHA'
                          ? 'border-red-500/30 text-red-400 bg-red-500/10'
                          : 'border-orange-500/30 text-orange-400 bg-orange-500/10'
                      }`}>
                        {log.status === 'SUCESSO' && <CheckCircle className="w-3 h-3" />}
                        {log.status === 'FALHA' && <XCircle className="w-3 h-3" />}
                        {log.status === 'ALERTA' && <AlertTriangle className="w-3 h-3" />}
                        {log.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="p-12 text-center text-sm font-mono text-on-surface-variant">
                    Nenhum registro de auditoria corresponde aos filtros ativos.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        
        <div className="p-4 border-t border-white/5 flex items-center justify-between text-sm text-on-surface-variant bg-white/[0.01]">
          <div>
            Mostrando {filteredLogs.length} de {logs.length} registros
          </div>
          <div className="flex items-center gap-1 font-mono text-xs">
            <button className="w-8 h-8 flex items-center justify-center rounded-md hover:bg-white/5 transition-colors">&lt;</button>
            <button className="w-8 h-8 flex items-center justify-center rounded-md bg-primary text-on-primary font-bold">1</button>
            <button className="w-8 h-8 flex items-center justify-center rounded-md hover:bg-white/5 transition-colors">&gt;</button>
          </div>
        </div>
      </div>
    </div>
  );
}
