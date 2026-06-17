'use client';

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAppContext } from "@/contexts/AppContext";
import Sidebar from "@/components/Sidebar";
import BottomNav from "@/components/BottomNav";
import PWANotificationBanner from "@/components/PWANotificationBanner";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { currentUser, authLoading, hasPermission, addAuditLog } = useAppContext();

  useEffect(() => {
    if (!authLoading) {
      if (!currentUser) {
        router.push('/login');
        return;
      }

      if (currentUser.profile === 'MEMBRO') {
        router.push('/membro');
        return;
      }

      // Map paths to modules
      const pathModuleMap: Record<string, string> = {
        '/mensagens': 'mensagens',
        '/eventos': 'eventos',
        '/participantes': 'participantes',
        '/financeiro': 'financeiro',
        '/colaboradores': 'colaboradores',
        '/relatorios': 'relatorios',
        '/lideres': 'lideres',
        '/descendencias': 'descendencias',
        '/celulas': 'celulas',
        '/discipulado': 'discipulado',
        '/hierarquia': 'hierarquia',
        '/mapa-estrategico': 'mapa-estrategico',
        '/usuarios': 'usuarios',
        '/notificacoes': 'notificacoes',
        '/atividades': 'atividades',
        '/logs-auditoria': 'logs-auditoria',
        '/cargos': 'cargos',
        '/configuracoes': 'configuracoes'
      };

      // Match the main path prefix
      const match = Object.keys(pathModuleMap).find(path => pathname === path || pathname.startsWith(path + '/'));
      if (match) {
        const requiredModule = pathModuleMap[match];
        if (hasPermission && !hasPermission(requiredModule, 'visualizar')) {
          console.warn(`Redirecting unauthorized access to module: ${requiredModule}`);
          if (addAuditLog) {
            addAuditLog('Tentativa de Acesso Negado', 'Segurança', `Usuário tentou acessar o módulo restrito "${requiredModule}" sem permissões.`, 'NEGADO');
          }
          router.push('/');
        }
      }
    }
  }, [authLoading, currentUser, pathname, router, hasPermission, addAuditLog]);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#07080b] flex flex-col items-center justify-center relative overflow-hidden" id="auth_locker_loading">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[12rem] h-[12rem] bg-[#f8b700] rounded-full blur-[140px] opacity-10 pointer-events-none animate-pulse" />
        <div className="w-16 h-16 border-4 border-[#f8b700]/30 border-t-[#f8b700] rounded-full animate-spin mb-4" />
        <p className="text-[#94a3b8] text-sm font-mono tracking-widest uppercase animate-pulse">Sincronizando portal...</p>
      </div>
    );
  }

  if (!currentUser) {
    return null; // Prevents flashing of content while redirecting
  }

  return (
    <div className="flex h-screen bg-surface overflow-hidden w-full" id="dashboard_secured_layout">
      <Sidebar />
      <div className="flex-1 overflow-y-auto">
        {/* Mobile header (only visible on mobile) */}
        <div className="md:hidden p-4 border-b border-white/5 mx-auto flex items-center justify-between sticky top-0 z-50 bg-surface">
          <h1 className="font-headline font-bold text-lg">TDC Eventos</h1>
          <div className="flex items-center gap-3">
            <a href="/notificacoes" className="relative text-on-surface-variant hover:text-white transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-primary text-on-primary text-[9px] font-bold rounded-full flex items-center justify-center">3</span>
            </a>
            <div className="w-8 h-8 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold text-sm">
               {currentUser.name ? currentUser.name.charAt(0).toUpperCase() : 'U'}
            </div>
          </div>
        </div>
        <PWANotificationBanner />
        <main className="min-h-full pb-20 md:pb-0">
          {children}
        </main>
      </div>
      <BottomNav />
    </div>
  )
}
