import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#07080b] flex flex-col items-center justify-center relative overflow-hidden px-4" id="portal_404_screen">
      {/* Ambient Background Flare */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[16rem] h-[16rem] bg-[#f8b700] rounded-full blur-[140px] opacity-10 pointer-events-none" />
      
      <div className="max-w-md w-full text-center relative z-10 space-y-6">
        <div className="space-y-2">
          {/* Large Code */}
          <h1 className="font-headline font-black text-7xl sm:text-8xl tracking-tight text-[#f8b700]">
            404
          </h1>
          {/* Monospace Indicator */}
          <p className="font-mono text-xs uppercase tracking-widest text-[#94a3b8]">
            Portal de Eventos &middot; Página não encontrada
          </p>
        </div>

        {/* Message */}
        <p className="text-zinc-400 text-sm leading-relaxed max-w-sm mx-auto">
          O portal de eventos do TDC não encontrou o endereço especificado ou o link está quebrado.
        </p>

        {/* Action Button */}
        <div>
          <Link 
            href="/"
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#f8b700] hover:bg-[#f8b700]/90 text-[#07080b] rounded-xl font-bold font-sans text-sm tracking-wide transition-all shadow-lg shadow-[#f8b700]/10 hover:shadow-[#f8b700]/20"
            id="btn_notfound_home"
          >
            Voltar para o Painel
          </Link>
        </div>
      </div>
    </div>
  );
}
