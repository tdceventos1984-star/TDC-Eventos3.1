'use client';

import { 
  Users, 
  Network, 
  Home,
  LayoutDashboard,
  MoreHorizontal,
  Calendar,
  DollarSign,
  Map,
  PieChart,
  Smartphone
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { useAppContext } from '@/contexts/AppContext';

export default function BottomNav() {
  const pathname = usePathname();
  const [showMore, setShowMore] = useState(false);
  const { hasPermission } = useAppContext();

  // Exibir apenas 4 itens principais e usar um menu "Mais" para o resto
  const allItems = [
    { href: '/', icon: LayoutDashboard, label: 'Início', module: 'dashboard', action: 'visualizar' },
    { href: '/eventos', icon: Calendar, label: 'Eventos', module: 'eventos', action: 'visualizar' },
    { href: '/celulas', icon: Home, label: 'Células', module: 'celulas', action: 'visualizar' },
    { href: '/financeiro', icon: DollarSign, label: 'Finance', module: 'financeiro', action: 'visualizar' },
  ];

  const mainItems = allItems.filter(item => {
    if (!hasPermission) return true;
    return hasPermission(item.module, item.action);
  });

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-surface border-t border-white/5 pb-safe">
      <nav className="flex justify-around items-center h-16 px-2">
        {mainItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link 
              key={item.href} 
              href={item.href}
              className={`flex flex-col items-center justify-center w-16 h-full gap-1 transition-colors ${
                isActive ? 'text-primary' : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <div className={`flex items-center justify-center w-8 h-8 rounded-full ${isActive ? 'bg-primary/10' : ''}`}>
                <Icon className={`w-5 h-5`} />
              </div>
              <span className="text-[10px] font-medium leading-none">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
