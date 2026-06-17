'use client';

import { 
  Users, 
  Network, 
  Crown, 
  UserPlus, 
  Home, 
  Settings, 
  LayoutDashboard,
  LogOut,
  FolderTree,
  Calendar,
  DollarSign,
  Map,
  PieChart,
  Smartphone,
  Shield,
  FileText,
  PlayCircle,
  Banknote,
  Bell,
  MessageCircle
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';

import { useAppContext } from "@/contexts/AppContext";

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { currentUser, signOut, syncing, offlineQueueLength, syncQueueWithSupabase, hasPermission } = useAppContext();

  const [online, setOnline] = useState(true);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setOnline(navigator.onLine);
      const handleOnline = () => setOnline(true);
      const handleOffline = () => setOnline(false);
      window.addEventListener('online', handleOnline);
      window.addEventListener('offline', handleOffline);
      return () => {
        window.removeEventListener('online', handleOnline);
        window.removeEventListener('offline', handleOffline);
      };
    }
  }, []);

  const menuGroups = [
    {
      title: 'Visão Geral',
      items: [
        { href: '/', icon: LayoutDashboard, label: 'Dashboard', module: 'dashboard', action: 'visualizar' },
        { href: '/mensagens', icon: MessageCircle, label: 'Mensagens', badge: 'New', module: 'mensagens', action: 'visualizar' },
        { href: '/eventos', icon: Calendar, label: 'Eventos', module: 'eventos', action: 'visualizar' },
        { href: '/participantes', icon: Users, label: 'Participantes', module: 'participantes', action: 'visualizar' },
        { href: '/financeiro', icon: DollarSign, label: 'Pagamentos & Financeiro', module: 'financeiro', action: 'visualizar' },
        { href: '/colaboradores', icon: Users, label: 'Colaborador', module: 'colaboradores', action: 'visualizar' },
        { href: '/relatorios', icon: PieChart, label: 'Relatórios', module: 'relatorios', action: 'visualizar' },
      ]
    },
    {
      title: 'Estrutura Ministerial',
      items: [
        { href: '/lideres', icon: Crown, label: 'Líderes', module: 'lideres', action: 'visualizar' },
        { href: '/descendencias', icon: Network, label: 'Descendências', module: 'descendencias', action: 'visualizar' },
        { href: '/celulas', icon: Home, label: 'Células', module: 'celulas', action: 'visualizar' },
        { href: '/discipulado', icon: UserPlus, label: 'Discipulado', module: 'discipulado', action: 'visualizar' },
        { href: '/hierarquia', icon: FolderTree, label: 'Árvore Hierárquica', module: 'hierarquia', action: 'visualizar' },
        { href: '/mapa-estrategico', icon: Map, label: 'Mapa Estratégico', module: 'mapa-estrategico', action: 'visualizar' },
      ]
    },
    {
      title: 'Administração',
      items: [
        { href: '/usuarios', icon: Shield, label: 'Gerenciamento de Usuários', module: 'usuarios', action: 'visualizar' },
        { href: '/notificacoes', icon: Bell, label: 'Notificações', module: 'notificacoes', action: 'visualizar' },
        { href: '/atividades', icon: PlayCircle, label: 'Controle de Atividades', module: 'atividades', action: 'visualizar' },
        { href: '/logs-auditoria', icon: FileText, label: 'Logs de Auditoria', module: 'logs-auditoria', action: 'visualizar' },
        { href: '/cargos', icon: Users, label: 'Hierarquias e Papéis', module: 'cargos', action: 'visualizar' },
        { href: '/configuracoes', icon: Settings, label: 'Configurações Globais', module: 'configuracoes', action: 'visualizar' },
      ]
    }
  ];

  const handleLogout = async () => {
    await signOut();
    router.push('/login');
  };

  return (
    <aside className="w-64 bg-surface border-r border-white/5 h-screen sticky top-0 flex flex-col hidden md:flex">
      <div className="p-6 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
          <Crown className="w-5 h-5 text-on-primary" />
        </div>
        <div>
          <h1 className="font-headline font-bold text-lg leading-none tracking-tight">TDC Eventos</h1>
          <p className="font-mono text-[9px] text-primary uppercase tracking-widest mt-1">G12 Sistema</p>
        </div>
      </div>

      <nav className="flex-1 px-4 space-y-6 mt-4 overflow-y-auto hide-scrollbar">
        {menuGroups.map((group) => {
          const visibleItems = group.items.filter(item => {
            if (!hasPermission) return true;
            return hasPermission(item.module, item.action);
          });

          if (visibleItems.length === 0) return null;

          return (
            <div key={group.title}>
              <h3 className="px-3 text-[10px] font-bold text-on-surface-variant uppercase tracking-widest mb-2 font-mono">
                {group.title}
              </h3>
              <div className="space-y-1">
                {visibleItems.map((item) => {
                  const isActive = pathname === item.href;
                  const Icon = item.icon;
                  return (
                    <Link 
                      key={item.href} 
                      href={item.href}
                      className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors group ${
                        isActive 
                          ? 'bg-primary/10 text-primary' 
                          : 'text-on-surface-variant hover:bg-white/5 hover:text-on-surface'
                      }`}
                    >
                      <Icon className={`w-5 h-5 ${isActive ? 'text-primary' : 'text-on-surface-variant group-hover:text-on-surface'}`} />
                      <div className="flex items-center justify-between flex-1">
                        <span className={`text-sm font-medium ${isActive ? 'font-bold' : ''}`}>
                          {item.label}
                        </span>
                        {item.href === '/notificacoes' && (
                          <span className="w-5 h-5 rounded-full bg-primary text-on-primary flex items-center justify-center text-[10px] font-bold">
                            3
                          </span>
                        )}
                        {(item as any).badge && (
                          <span className="bg-primary/20 text-primary text-[10px] uppercase font-bold px-1.5 py-0.5 rounded-md">
                            {(item as any).badge}
                          </span>
                        )}
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/5 mt-auto">
        {/* Status de Sincronização offline */}
        <div className="px-3 py-2.5 bg-white/[0.02] border border-white/10 rounded-lg mb-4 text-xs flex flex-col gap-1.5 shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-on-surface-variant font-medium">Status de Rede:</span>
            <span className={`inline-flex items-center gap-1.5 font-bold ${online ? 'text-emerald-400' : 'text-amber-400 animate-pulse'}`}>
              <span className={`w-2 h-2 rounded-full ${online ? 'bg-emerald-500' : 'bg-amber-500'}`} />
              {online ? 'Online' : 'Offline'}
            </span>
          </div>
          {offlineQueueLength > 0 && (
            <div className="flex flex-col gap-1.5 mt-1.5 border-t border-white/10 pt-2">
              <div className="flex items-center justify-between text-on-surface-variant">
                <span>Pendente para Sync:</span>
                <span className="font-mono font-bold bg-amber-500/10 border border-amber-500/20 text-amber-400 px-1.5 py-0.5 rounded-md text-[10px]">
                  {offlineQueueLength} ações
                </span>
              </div>
              {online && (
                <button
                  onClick={() => syncQueueWithSupabase()}
                  disabled={syncing}
                  className="w-full mt-1 px-2.5 py-1.5 text-[10px] bg-primary text-on-primary text-center font-bold tracking-wider uppercase rounded-md hover:bg-primary-hover disabled:opacity-50 transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
                >
                  {syncing ? 'Sincronizando...' : 'Sincronizar Agora'}
                </button>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-3 px-2 mb-4">
          <div className="w-10 h-10 rounded-full bg-surface-container-high border border-white/10 flex items-center justify-center">
             <span className="font-bold text-sm uppercase text-primary">
               {currentUser?.name ? currentUser.name.charAt(0).toUpperCase() : 'U'}
             </span>
          </div>
          <div className="flex-1 overflow-hidden">
            <p className="text-sm font-bold truncate">{currentUser?.name || 'Usuário'}</p>
            <p className="text-[10px] text-on-surface-variant font-mono uppercase truncate">Perfil: {currentUser?.profile || 'MEMBRO'}</p>
          </div>
        </div>
        <button onClick={handleLogout} className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-error hover:bg-error/10 transition-colors text-sm font-medium">
          <LogOut className="w-4 h-4" />
          <span>Sair do Sistema</span>
        </button>
      </div>
    </aside>
  );
}
