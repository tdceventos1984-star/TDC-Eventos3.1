'use client';

import { useEffect } from 'react';
import Link from 'next/link';

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('System error boundary caught exception:', error);
  }, [error]);

  return (
    <div className="min-h-screen bg-[#07080b] flex flex-col items-center justify-center relative overflow-hidden px-4" id="portal_system_error_screen">
      {/* Ambient Background Flare */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[16rem] h-[16rem] bg-red-500 rounded-full blur-[140px] opacity-10 pointer-events-none" />
      
      <div className="max-w-md w-full text-center relative z-10 space-y-6">
        <div className="space-y-2">
          {/* Large Code */}
          <h1 className="font-headline font-black text-6xl sm:text-7xl tracking-tight text-red-500">
            Erro
          </h1>
          {/* Monospace Indicator */}
          <p className="font-mono text-xs uppercase tracking-widest text-[#94a3b8]">
            Portal de Eventos &middot; Anomalia do Sistema
          </p>
        </div>

        {/* Message */}
        <p className="text-zinc-400 text-sm leading-relaxed max-w-sm mx-auto">
          Ocorreu um erro inesperado no portal. Por favor, tente recarregar ou consulte o suporte se o erro persistir.
        </p>

        {/* Action Buttons */}
        <div className="flex items-center justify-center gap-4">
          <button 
            onClick={reset}
            className="inline-flex items-center gap-2 px-6 py-3 bg-red-600 hover:bg-red-500 text-white rounded-xl font-bold font-sans text-sm tracking-wide transition-all shadow-lg shadow-red-600/10 hover:shadow-red-600/20"
            id="btn_error_reset"
          >
            Tentar Novamente
          </button>
          
          <Link 
            href="/"
            className="inline-flex items-center gap-2 px-6 py-3 bg-white/10 hover:bg-white/15 text-white border border-white/10 rounded-xl font-bold font-sans text-sm tracking-wide transition-all"
            id="btn_error_home"
          >
            Ir para o Painel
          </Link>
        </div>
      </div>
    </div>
  );
}
