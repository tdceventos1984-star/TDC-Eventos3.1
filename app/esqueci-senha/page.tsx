'use client';

import { useState } from 'react';
import { KeyRound, ArrowLeft, AlertCircle, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase, isSupabaseConfigured } from '@/lib/supabase';

export default function EsqueciSenhaPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    
    if (!email.trim()) {
      setError('Por favor, informe seu e-mail.');
      return;
    }

    setIsLoading(true);

    if (!isSupabaseConfigured()) {
      setTimeout(() => {
        setIsLoading(false);
        setSuccess('Instruções simuladas enviadas com sucesso! Redirecionando...');
        setTimeout(() => {
          router.push('/login');
        }, 2000);
      }, 1200);
      return;
    }

    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/nova-senha`,
      });

      if (resetError) {
        setError(resetError.message);
        setIsLoading(false);
        return;
      }

      setSuccess('As instruções de redefinição de senha foram enviadas para o seu e-mail!');
      setIsLoading(false);
      setTimeout(() => {
        router.push('/login');
      }, 3500);
    } catch (err: any) {
      setError(err?.message || 'Erro ao processar a solicitação.');
      setIsLoading(false);
    }
  };

  return (
    <main className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4 py-8">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="w-full max-w-[400px] bg-surface-container/50 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-8 shadow-2xl relative">
        <Link href="/login" className="absolute top-6 left-6 md:top-8 md:left-8 text-on-surface-variant hover:text-white transition-colors">
           <ArrowLeft className="w-5 h-5" />
        </Link>
        <div className="text-center mb-8 md:mb-10 pt-6 md:pt-4">
          <div className="w-14 h-14 md:w-16 md:h-16 bg-primary/10 rounded-2xl mx-auto mb-6 flex items-center justify-center border border-primary/20 shadow-[0_0_30px_-5px_rgba(212,175,55,0.3)]">
            <KeyRound className="w-6 h-6 md:w-8 md:h-8 text-primary" />
          </div>
          <h1 className="text-xl md:text-2xl font-bold font-headline text-on-surface mb-2">Recuperar Senha</h1>
          <p className="text-[13px] md:text-sm text-on-surface-variant tracking-wide">Insira seu e-mail corporativo para receber instruções.</p>
        </div>

        {/* Status Alerts */}
        {error && (
          <div className="bg-red-500/10 text-red-500 border border-red-500/20 rounded-xl p-3 text-xs flex items-center gap-2 mb-4">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-xl p-3 text-xs flex items-center gap-2 mb-4">
            <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
            <span>{success}</span>
          </div>
        )}

        <form onSubmit={handleReset} className="space-y-6">
          <div className="space-y-2">
            <label className="font-mono text-[10px] font-bold uppercase tracking-widest text-on-surface-variant block ml-1" htmlFor="email">E-mail Corporativo</label>
            <div className="relative group">
              <input 
                id="email" 
                type="email" 
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isLoading}
                className="w-full h-12 md:h-14 bg-surface border border-white/10 rounded-xl px-4 text-sm md:text-base text-on-surface placeholder:text-on-surface-variant/50 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all disabled:opacity-50"
                placeholder="nome@tdc.com"
              />
            </div>
          </div>

          <button 
            type="submit"
            disabled={isLoading}
            className="w-full h-12 md:h-14 bg-gradient-to-r from-primary to-secondary text-on-primary font-bold font-headline rounded-xl shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all active:scale-95 flex items-center justify-center gap-2 text-sm md:text-base disabled:opacity-50"
          >
            {isLoading ? 'Enviando...' : 'Enviar Instruções'}
          </button>
        </form>
      </div>
    </main>
  );
}
