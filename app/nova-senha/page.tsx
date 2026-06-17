'use client';

import { useState } from 'react';
import { Lock, ArrowLeft, Eye, EyeOff, AlertCircle, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase, isSupabaseConfigured } from '@/lib/supabase';

export default function NovaSenhaPage() {
  const router = useRouter();
  
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!password.trim() || !confirmPassword.trim()) {
      setError('Por favor, preencha todos os campos.');
      return;
    }

    if (password !== confirmPassword) {
      setError('As senhas não coincidem.');
      return;
    }

    setIsLoading(true);

    if (!isSupabaseConfigured()) {
      setTimeout(() => {
        setIsLoading(false);
        setSuccess('Senha alterada localmente com sucesso! Redirecionando...');
        setTimeout(() => {
          router.push('/login');
        }, 1550);
      }, 1200);
      return;
    }

    try {
      const { error: updateError } = await supabase.auth.updateUser({
        password: password.trim()
      });

      if (updateError) {
        setError(updateError.message);
        setIsLoading(false);
        return;
      }

      setSuccess('Senha alterada com sucesso!');
      setIsLoading(false);
      setTimeout(() => {
        router.push('/login');
      }, 2000);
    } catch (err: any) {
      setError(err?.message || 'Erro ao redefinir a senha.');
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
            <Lock className="w-6 h-6 md:w-8 md:h-8 text-primary" />
          </div>
          <h1 className="text-xl md:text-2xl font-bold font-headline text-on-surface mb-2">Redefinir Senha</h1>
          <p className="text-[13px] md:text-sm text-on-surface-variant tracking-wide">Crie uma nova senha para sua conta.</p>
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
            <label className="font-mono text-[10px] font-bold uppercase tracking-widest text-on-surface-variant block ml-1" htmlFor="password">Nova Senha</label>
            <div className="relative group">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 md:w-5 md:h-5 text-on-surface-variant group-focus-within:text-primary transition-colors" />
              <input 
                id="password" 
                type={showPassword ? "text" : "password"} 
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
                className="w-full h-12 md:h-14 bg-surface border border-white/10 rounded-xl pl-10 md:pl-12 pr-10 md:pr-12 text-sm md:text-base text-on-surface placeholder:text-on-surface-variant/50 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all disabled:opacity-50"
                placeholder="••••••••"
              />
              <button 
                type="button" 
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-white transition-colors"
              >
                {showPassword ? <EyeOff className="w-4 h-4 md:w-5 md:h-5" /> : <Eye className="w-4 h-4 md:w-5 md:h-5" />}
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <label className="font-mono text-[10px] font-bold uppercase tracking-widest text-on-surface-variant block ml-1" htmlFor="confirmPassword">Confirmar Senha</label>
            <div className="relative group">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 md:w-5 md:h-5 text-on-surface-variant group-focus-within:text-primary transition-colors" />
              <input 
                id="confirmPassword" 
                type={showConfirmPassword ? "text" : "password"} 
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                disabled={isLoading}
                className="w-full h-12 md:h-14 bg-surface border border-white/10 rounded-xl pl-10 md:pl-12 pr-10 md:pr-12 text-sm md:text-base text-on-surface placeholder:text-on-surface-variant/50 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all disabled:opacity-50"
                placeholder="••••••••"
              />
              <button 
                type="button" 
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-white transition-colors"
              >
                {showConfirmPassword ? <EyeOff className="w-4 h-4 md:w-5 md:h-5" /> : <Eye className="w-4 h-4 md:w-5 md:h-5" />}
              </button>
            </div>
          </div>

          <button 
            type="submit"
            disabled={isLoading}
            className="w-full h-12 md:h-14 bg-gradient-to-r from-primary to-secondary text-on-primary font-bold font-headline rounded-xl shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all active:scale-95 flex items-center justify-center gap-2 text-sm md:text-base disabled:opacity-50"
          >
            {isLoading ? 'Redefinindo...' : 'Confirmar Alteração'}
          </button>
        </form>
      </div>
    </main>
  );
}
