'use client';

import { WifiOff, RotateCw } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function OfflinePage() {
  const router = useRouter();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 text-center">
      <div className="w-20 h-20 bg-surface-container rounded-3xl flex items-center justify-center mb-6 border border-white/10 shadow-xl">
        <WifiOff className="w-10 h-10 text-on-surface-variant" />
      </div>
      
      <h1 className="font-headline text-2xl font-bold text-on-surface mb-2">
        Você está offline
      </h1>
      
      <p className="text-on-surface-variant max-w-sm mb-8">
        Parece que você perdeu a conexão com a internet. Verifique sua rede e tente novamente.
      </p>

      <button 
        onClick={() => router.refresh()} 
        className="flex items-center gap-2 px-6 py-3 bg-primary text-on-primary font-bold rounded-xl shadow-lg hover:bg-primary/90 transition-all active:scale-95"
      >
        <RotateCw className="w-5 h-5" />
        Tentar novamente
      </button>
    </div>
  );
}
