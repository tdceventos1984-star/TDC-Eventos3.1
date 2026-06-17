'use client';

import { ReactNode, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAppContext } from "@/contexts/AppContext";
import { 
  Home, 
  Calendar, 
  Ticket, 
  CreditCard, 
  User, 
  LogOut, 
  MessageCircle, 
  Bell, 
  QrCode, 
  History 
} from "lucide-react";

export default function MembroLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const useRouterObj = useRouter();
  const { currentUser, authLoading, signOut } = useAppContext();

  useEffect(() => {
    if (!authLoading && !currentUser) {
      useRouterObj.push("/login");
    }
  }, [currentUser, authLoading, useRouterObj]);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#07080b] flex flex-col items-center justify-center relative overflow-hidden text-center" id="auth_locker_loading">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[12rem] h-[12rem] bg-[#f8b700] rounded-full blur-[140px] opacity-10 pointer-events-none animate-pulse" />
        <div className="w-16 h-16 border-4 border-[#f8b700]/30 border-t-[#f8b700] rounded-full animate-spin mb-4 mx-auto" />
        <p className="text-[#94a3b8] text-sm font-mono tracking-widest uppercase animate-pulse">Sincronizando portal...</p>
      </div>
    );
  }

  if (!currentUser) {
    return null;
  }

  const navItems = [
    { href: "/membro", icon: Home, label: "Home" },
    { href: "/membro/eventos", icon: Calendar, label: "Eventos Disponíveis" },
    { href: "/membro/ingressos", icon: Ticket, label: "Mis Inscripciones" },
    { href: "/membro/ingressos?show_qr=true", icon: QrCode, label: "Mi Código QR" },
    { href: "/membro/pagamentos", icon: CreditCard, label: "Mis Pagos" },
    { href: "/membro/perfil", icon: User, label: "Mi Perfil" },
    { href: "/membro/notificacoes", icon: Bell, label: "Notificaciones" },
    { href: "/mensagens", icon: MessageCircle, label: "Mensajes" },
  ];

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-[#07080b]">
       {/* Desktop Side Navigation */}
       <aside className="hidden md:flex flex-col w-64 border-r border-white/10 bg-[#0c0d12]/80 backdrop-blur-xl">
         <div className="p-6 flex items-center gap-3 border-b border-white/10">
           <div className="w-8 h-8 rounded bg-primary flex items-center justify-center font-bold text-on-primary">
             G12
           </div>
           <div>
             <span className="font-headline font-bold text-white tracking-wider block text-sm">TDC Igreja</span>
             <span className="text-[10px] text-on-surface-variant font-mono block truncate max-w-[150px]">{currentUser.name}</span>
           </div>
         </div>
         <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
            {navItems.map((item) => {
               const isActive = pathname === item.href || (item.href.includes('?') && `${pathname}?${item.href.split('?')[1]}` === item.href);
               return (
                 <Link key={item.href} href={item.href} className={`flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all ${isActive ? 'bg-primary/10 text-primary border border-primary/20 shadow-[0_0_10px_rgba(248,183,0,0.1)]' : 'text-[#8a919e] hover:bg-white/5 hover:text-white border border-transparent'}`}>
                   <item.icon className={`w-4 h-4 ${isActive ? 'text-primary' : 'text-[#8a919e]'}`} />
                   <span className="font-bold text-xs tracking-wide">{item.label}</span>
                 </Link>
               )
            })}
         </nav>
         <div className="p-4 border-t border-white/10">
           <button onClick={() => signOut()} className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-error hover:bg-error/10 transition-colors text-left font-bold text-xs">
              <LogOut className="w-4 h-4" />
              <span>Sair</span>
           </button>
         </div>
       </aside>

       <main className="flex-1 overflow-y-auto pb-24 md:pb-0 relative">
          {/* Header Mobile */}
          <div className="md:hidden sticky top-0 bg-[#0c0d12]/90 backdrop-blur-md border-b border-white/10 p-4 flex items-center justify-between z-40 font-headline">
             <div className="flex items-center gap-2">
               <div className="w-6 h-6 rounded bg-primary flex items-center justify-center font-bold text-on-primary text-[10px]">
                 G12
               </div>
               <div>
                  <span className="font-bold text-white text-xs tracking-wider">TDC Igreja</span>
                  <span className="text-[9px] text-[#8a919e] block font-mono">Olá, {currentUser.name.split(' ')[0]}</span>
               </div>
             </div>
             <button onClick={() => signOut()} className="text-[#8a919e] hover:text-white p-1">
                <LogOut className="w-5 h-5" />
             </button>
          </div>

          <div className="p-4 md:p-8 max-w-4xl mx-auto w-full">
            {children}
          </div>
       </main>

       {/* Mobile Bottom Navigation */}
       <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-[#0c0d12]/95 backdrop-blur-md border-t border-white/10 flex items-center justify-around px-2 py-2 z-50 overflow-x-auto">
          {navItems.map((item) => {
             const isActive = pathname === item.href;
             return (
               <Link key={item.href} href={item.href} className={`flex flex-col items-center gap-1.5 p-2 rounded-xl transition-colors ${isActive ? 'text-primary' : 'text-[#8a919e] hover:text-white'}`}>
                 <item.icon className="w-4 h-4" />
                 <span className="text-[9px] font-bold tracking-wider whitespace-nowrap">{item.label.split(' ')[0]}</span>
               </Link>
             )
          })}
       </nav>
    </div>
  );
}
