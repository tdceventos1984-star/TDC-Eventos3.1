'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { useAppContext } from '@/contexts/AppContext';
import { 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  UserPlus, 
  Shield, 
  ArrowLeft, 
  Check, 
  AlertCircle, 
  User
} from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const { currentUser } = useAppContext();
  
  // Auto redirect if user is already logged in
  useEffect(() => {
    if (currentUser) {
      if (currentUser.profile === 'MEMBRO') {
        router.push('/membro');
      } else {
        router.push('/');
      }
    }
  }, [currentUser, router]);
  
  const [mode, setMode] = useState<'login' | 'cadastro'>('login');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [emailFocus, setEmailFocus] = useState(false);
  const [passwordFocus, setPasswordFocus] = useState(false);
  const [nameFocus, setNameFocus] = useState(false);
  const [confirmPasswordFocus, setConfirmPasswordFocus] = useState(false);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    
    if (!email.trim() || !password.trim()) {
      setError('Por favor, preencha todos os campos.');
      return;
    }

    setIsLoading(true);

    if (!isSupabaseConfigured()) {
      setTimeout(() => {
        setIsLoading(false);

        // Check if there is a registered user with this email and password
        let matchedUser = null;
        try {
          const registered = localStorage.getItem('tdc_registered_users');
          const existing = registered ? JSON.parse(registered) : [];
          matchedUser = existing.find((u: any) => u.email === email.toLowerCase().trim() && u.password === password);
        } catch (e) {
          console.warn('Failed to read registered local users:', e);
        }

        if (matchedUser) {
          localStorage.setItem('mock_user', JSON.stringify(matchedUser));
          setSuccess(`Bem-vindo, ${matchedUser.name}! Redirecionando...`);
          setTimeout(() => {
            window.location.reload();
          }, 800);
          return;
        }

        // Default developer bypass fallback
        const nameFromEmail = email.split('@')[0];
        const formattedName = nameFromEmail.charAt(0).toUpperCase() + nameFromEmail.slice(1);
        const mockUserObj = {
          id: 'mock-admin-id',
          name: formattedName || 'Usuário Local',
          email: email,
          phone: '',
          profile: 'ADMINISTRADOR',
          status: 'ATIVO',
          onlineStatus: 'ONLINE'
        };
        localStorage.setItem('mock_user', JSON.stringify(mockUserObj));
        setSuccess('Acesso Local Autorizado (offline)! Redirecionando...');
        setTimeout(() => {
          window.location.reload();
        }, 800);
      }, 1000);
      return;
    }

    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authError) {
        setError(authError.message);
        setIsLoading(false);
        return;
      }

      setSuccess('Acesso autorizado! Redirecionando...');
      setTimeout(() => {
        router.push('/');
      }, 800);
    } catch (err: any) {
      setError(err?.message || 'Ocorreu um erro ao fazer login.');
      setIsLoading(false);
    }
  };

  const handleCadastro = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!name.trim() || !email.trim() || !password.trim()) {
      setError('Por favor, preencha todos os campos obrigatórios.');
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
        try {
          const registered = localStorage.getItem('tdc_registered_users');
          const existing = registered ? JSON.parse(registered) : [];
          const newUser = {
            id: `user-membro-${Math.floor(1000 + Math.random() * 9000)}`,
            name,
            email: email.toLowerCase().trim(),
            password,
            profile: 'MEMBRO',
            status: 'ATIVO',
            onlineStatus: 'ONLINE'
          };
          localStorage.setItem('tdc_registered_users', JSON.stringify([...existing, newUser]));
        } catch (e) {
          console.warn('Failed to register user locally:', e);
        }
        setSuccess('Conta de Usuário Comum criada com sucesso! Redirecionando...');
        setTimeout(() => {
          setMode('login');
          setPassword('');
          setConfirmPassword('');
          setSuccess('');
        }, 1500);
      }, 1000);
      return;
    }

    try {
      const { data, error: registerError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            fullname: name,
            profile: 'MEMBRO',
          }
        }
      });

      if (registerError) {
        setError(registerError.message);
        setIsLoading(false);
        return;
      }

      setSuccess('Conta criada com sucesso! Redirecionando para login...');
      setTimeout(() => {
        setMode('login');
        setPassword('');
        setConfirmPassword('');
        setSuccess('');
      }, 1500);
    } catch (err: any) {
      setError(err?.message || 'Ocorreu um erro ao cadastrar.');
      setIsLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-[#07080b] flex flex-col items-center justify-center px-4 py-12 overflow-hidden" id="login_screen">
      
      {/* Premium ambient glows */}
      <div className="absolute top-1/4 left-1/4 -translate-y-1/2 w-[5rem] h-[5rem] bg-[#d4af37] rounded-full blur-[120px] opacity-10 pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 translate-y-1/2 w-[6rem] h-[6rem] bg-purple-600 rounded-full blur-[140px] opacity-10 pointer-events-none" />

      {/* Main Container Card */}
      <div className="w-full max-w-[420px] bg-[#0c0d12]/80 backdrop-blur-xl border border-white/10 rounded-[32px] p-6 md:p-8 shadow-2xl relative z-10" id="login_card">
        
        {/* Logo and Headings */}
        <div className="text-center mb-8 flex flex-col items-center">
          
          {/* Emblem with golden shadow glow */}
          <div className="relative mb-5 select-none">
            <div className="absolute inset-0 bg-[#FBBF24] rounded-2xl blur-md opacity-20 scale-95" />
            <div className="w-20 h-20 bg-[#090a0d] rounded-2xl flex items-center justify-center border border-[#FBBF24]/60 shadow-[0_0_15px_rgba(251,191,36,0.25)] relative overflow-hidden">
              <div className="absolute -top-3 -left-3 w-8 h-8 border-t border-l border-white/5 rounded-full pointer-events-none" />
              
              {/* Logo text tdc */}
              <div className="flex items-center font-sans">
                <span className="text-white font-black text-3xl tracking-tighter leading-none -ml-1">td</span>
                <div className="relative inline-flex items-center">
                  <span className="text-white font-black text-3xl tracking-tighter leading-none">c</span>
                  
                  {/* Purple Circle and Yellow Checkmark */}
                  <div className="absolute -top-1 -right-2 w-4.5 h-4.5 rounded-full bg-gradient-to-tr from-[#9333EA] to-[#C084FC] flex items-center justify-center border border-[#090a0d] shadow z-10">
                    <svg className="w-2.5 h-2.5 text-[#FBBF24] stroke-[4]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white mb-2 leading-tight">
            {mode === 'login' ? 'Acesso à Plataforma' : 'Criar Conta'}
          </h1>
          <p className="text-xs text-[#94a3b8] max-w-[280px] leading-relaxed mx-auto mb-3">
            {mode === 'login' 
              ? 'Portal de Gestão Eclesiástica TDC' 
              : 'Registre suas credenciais para acessar o portal'
            }
          </p>
          
          {/* Connection status indicator */}
          <div className="flex justify-center mb-1">
            {isSupabaseConfigured() ? (
              <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/10 select-none">
                <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping" />
                Banco em Nuvem (Supabase Ativo)
              </span>
            ) : (
              <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-500 border border-amber-500/10 select-none">
                <span className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-pulse" />
                Modo Local (PWA de Demonstração)
              </span>
            )}
          </div>
        </div>

        {/* Alert Boxes */}
        {error && (
          <div className="mb-5 p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="mb-5 p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl text-xs flex items-center gap-2">
            <Check className="w-4 h-4 shrink-0 animate-pulse" />
            <span>{success}</span>
          </div>
        )}

        {/* Form Body Toggle */}
        {mode === 'login' ? (
          <form onSubmit={handleLogin} className="space-y-5" id="login_sub_form">
            <div className="space-y-2">
              <label className="text-[10px] uppercase tracking-widest font-bold text-[#808d9e] block ml-1" htmlFor="email">
                E-mail Corporativo
              </label>
              <div className={`relative rounded-2xl border transition-all duration-200 bg-[#0a0b0f] ${
                emailFocus ? 'border-[#FBBF24] shadow-[0_0_10px_rgba(251,191,36,0.1)]' : 'border-white/10'
              }`}>
                <div className={`absolute left-4 top-1/2 -translate-y-1/2 transition-colors ${emailFocus ? 'text-[#FBBF24]' : 'text-slate-500'}`}>
                  <Mail className="w-5 h-5" />
                </div>
                <input 
                  id="email" 
                  type="email" 
                  required
                  value={email}
                  onFocus={() => setEmailFocus(true)}
                  onBlur={() => setEmailFocus(false)}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-14 bg-transparent outline-none pl-12 pr-4 text-sm md:text-base text-white placeholder:text-slate-600 font-sans"
                  placeholder="seu@email.com"
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center px-1">
                <label className="text-[10px] uppercase tracking-widest font-bold text-[#808d9e]" htmlFor="password">
                  Senha
                </label>
                <Link 
                  href="/esqueci-senha" 
                  className="text-[10px] font-bold text-[#FBBF24] hover:text-[#fde68a] transition-colors uppercase tracking-widest"
                >
                  Esqueceu sua senha?
                </Link>
              </div>
              <div className={`relative rounded-2xl border transition-all duration-200 bg-[#0a0b0f] ${
                passwordFocus ? 'border-[#FBBF24] shadow-[0_0_10px_rgba(251,191,36,0.1)]' : 'border-white/10'
              }`}>
                <div className={`absolute left-4 top-1/2 -translate-y-1/2 transition-colors ${passwordFocus ? 'text-[#FBBF24]' : 'text-slate-500'}`}>
                  <Lock className="w-5 h-5" />
                </div>
                <input 
                  id="password" 
                  type={showPassword ? "text" : "password"} 
                  required
                  value={password}
                  onFocus={() => setPasswordFocus(true)}
                  onBlur={() => setPasswordFocus(false)}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-14 bg-transparent outline-none pl-12 pr-12 text-sm md:text-base text-white placeholder:text-slate-600 font-sans"
                  placeholder="••••••••"
                />
                <button 
                  type="button" 
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2 px-1">
              <input 
                type="checkbox" 
                id="remember_me"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded border-white/10 bg-[#0a0b0f] text-[#FBBF24] focus:ring-[#FBBF24]/20 cursor-pointer accent-[#FBBF24]" 
              />
              <label 
                htmlFor="remember_me" 
                className="text-xs text-slate-400 select-none hover:text-white transition-colors cursor-pointer"
              >
                Lembrar-me
              </label>
            </div>

            <button 
              type="submit"
              disabled={isLoading}
              className="w-full h-14 mt-4 bg-gradient-to-r from-[#FBBF24] via-[#FDE68A] to-white text-[#06070a] font-extrabold tracking-wide rounded-2xl shadow-xl transition-all active:scale-[0.98] duration-150 flex items-center justify-center gap-2 text-base disabled:opacity-50 cursor-pointer"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
              ) : (
                <span>Entrar na Plataforma</span>
              )}
            </button>
          </form>
        ) : (
          <form onSubmit={handleCadastro} className="space-y-4" id="cadastro_sub_form">
            <button 
              type="button" 
              onClick={() => { setMode('login'); setError(''); setSuccess(''); }}
              className="text-xs text-[#FBBF24] hover:text-[#fde68a] flex items-center gap-1.5 transition-colors inline-flex cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Voltar ao login</span>
            </button>

            <div className="space-y-1.5">
              <label className="text-[10px] uppercase tracking-widest font-bold text-[#808d9e] block ml-1" htmlFor="fullname">
                Nome Completo
              </label>
              <div className={`relative rounded-2xl border transition-all duration-200 bg-[#0a0b0f] ${
                nameFocus ? 'border-[#FBBF24] shadow-[0_0_10px_rgba(251,191,36,0.1)]' : 'border-white/10'
              }`}>
                <div className={`absolute left-4 top-1/2 -translate-y-1/2 transition-colors ${nameFocus ? 'text-[#FBBF24]' : 'text-slate-500'}`}>
                  <User className="w-5 h-5" />
                </div>
                <input 
                  id="fullname" 
                  type="text" 
                  required
                  value={name}
                  onFocus={() => setNameFocus(true)}
                  onBlur={() => setNameFocus(false)}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-14 bg-transparent outline-none pl-12 pr-4 text-sm md:text-base text-white placeholder:text-slate-600 font-sans"
                  placeholder="Seu nome completo"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] uppercase tracking-widest font-bold text-[#808d9e] block ml-1" htmlFor="email_cadastro">
                E-mail Corporativo
              </label>
              <div className={`relative rounded-2xl border transition-all duration-200 bg-[#0a0b0f] ${
                emailFocus ? 'border-[#FBBF24] shadow-[0_0_10px_rgba(251,191,36,0.1)]' : 'border-white/10'
              }`}>
                <div className={`absolute left-4 top-1/2 -translate-y-1/2 transition-colors ${emailFocus ? 'text-[#FBBF24]' : 'text-slate-500'}`}>
                  <Mail className="w-5 h-5" />
                </div>
                <input 
                  id="email_cadastro" 
                  type="email" 
                  required
                  value={email}
                  onFocus={() => setEmailFocus(true)}
                  onBlur={() => setEmailFocus(false)}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-14 bg-transparent outline-none pl-12 pr-4 text-sm md:text-base text-white placeholder:text-slate-600 font-sans"
                  placeholder="seu@corporate.com"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] uppercase tracking-widest font-bold text-[#808d9e] block ml-1" htmlFor="password_cadastro">
                Definir Senha
              </label>
              <div className={`relative rounded-2xl border transition-all duration-200 bg-[#0a0b0f] ${
                passwordFocus ? 'border-[#FBBF24] shadow-[0_0_10px_rgba(251,191,36,0.1)]' : 'border-white/10'
              }`}>
                <div className={`absolute left-4 top-1/2 -translate-y-1/2 transition-colors ${passwordFocus ? 'text-[#FBBF24]' : 'text-slate-500'}`}>
                  <Lock className="w-5 h-5" />
                </div>
                <input 
                  id="password_cadastro" 
                  type={showPassword ? "text" : "password"} 
                  required
                  value={password}
                  onFocus={() => setPasswordFocus(true)}
                  onBlur={() => setPasswordFocus(false)}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-14 bg-transparent outline-none pl-12 pr-12 text-sm md:text-base text-white placeholder:text-slate-600 font-sans"
                  placeholder="••••••••"
                />
                <button 
                  type="button" 
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] uppercase tracking-widest font-bold text-[#808d9e] block ml-1" htmlFor="confirm_password">
                Confirmar Senha
              </label>
              <div className={`relative rounded-2xl border transition-all duration-200 bg-[#0a0b0f] ${
                confirmPasswordFocus ? 'border-[#FBBF24] shadow-[0_0_10px_rgba(251,191,36,0.1)]' : 'border-white/10'
              }`}>
                <div className={`absolute left-4 top-1/2 -translate-y-1/2 transition-colors ${confirmPasswordFocus ? 'text-[#FBBF24]' : 'text-slate-500'}`}>
                  <Lock className="w-5 h-5" />
                </div>
                <input 
                  id="confirm_password" 
                  type={showConfirmPassword ? "text" : "password"} 
                  required
                  value={confirmPassword}
                  onFocus={() => setConfirmPasswordFocus(true)}
                  onBlur={() => setConfirmPasswordFocus(false)}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full h-14 bg-transparent outline-none pl-12 pr-12 text-sm md:text-base text-white placeholder:text-slate-600 font-sans"
                  placeholder="••••••••"
                />
                <button 
                  type="button" 
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors cursor-pointer"
                >
                  {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <button 
              type="submit"
              disabled={isLoading}
              className="w-full h-14 mt-4 bg-gradient-to-r from-[#FBBF24] via-[#FDE68A] to-white text-[#06070a] font-extrabold tracking-wide rounded-2xl shadow-xl transition-all active:scale-[0.98] duration-150 flex items-center justify-center gap-2 text-base disabled:opacity-50 cursor-pointer"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-slate-900 border-t-transparent rounded-full animate-spin" />
              ) : (
                <span>Criar minha Conta</span>
              )}
            </button>
          </form>
        )}

        {/* Separator line */}
        <div className="flex items-center gap-4 my-6">
          <div className="flex-1 h-[1px] bg-white/5" />
          <span className="text-[10px] font-bold text-slate-600 tracking-widest font-mono select-none">OU</span>
          <div className="flex-1 h-[1px] bg-white/5" />
        </div>

        {/* Bottom outlined buttons */}
        <div className="grid grid-cols-2 gap-4">
          <button 
            type="button"
            onClick={() => {
              setMode(mode === 'login' ? 'cadastro' : 'login');
              setError('');
              setSuccess('');
            }}
            className="flex items-center justify-center gap-2 h-12 rounded-xl border border-white/10 bg-black/20 hover:bg-white/5 hover:border-white/20 text-xs md:text-sm font-semibold text-slate-300 hover:text-white transition-all duration-150 active:scale-[0.97] cursor-pointer"
          >
            <UserPlus className="w-4 h-4 text-slate-400 shrink-0" />
            <span>{mode === 'login' ? 'Criar conta' : 'Acessar conta'}</span>
          </button>
          
          <Link 
            href="/esqueci-senha"
            className="flex items-center justify-center gap-2 h-12 rounded-xl border border-white/10 bg-black/20 hover:bg-white/5 hover:border-white/20 text-xs md:text-sm font-semibold text-slate-300 hover:text-white transition-all duration-150 active:scale-[0.97] cursor-pointer"
          >
            <Shield className="w-4 h-4 text-slate-400 shrink-0" />
            <span>Recuperar senha</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
