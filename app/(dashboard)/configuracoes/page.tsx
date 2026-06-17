'use client';

import { Shield, Bell, Database, Save, Key, CheckCircle2, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { isSupabaseConfigured, sanitizeSupabaseUrl } from "@/lib/supabase";

export default function ConfiguracoesPage() {
  const [supabaseUrl, setSupabaseUrl] = useState('');
  const [supabaseKey, setSupabaseKey] = useState('');
  const [isSaved, setIsSaved] = useState(false);
  const [isCleared, setIsCleared] = useState(false);
  const [hasConnection, setHasConnection] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setSupabaseUrl(localStorage.getItem('supabase_url') || '');
      setSupabaseKey(localStorage.getItem('supabase_anon_key') || '');
      setHasConnection(isSupabaseConfigured());
    }
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (typeof window !== 'undefined') {
      const sanitizedUrl = sanitizeSupabaseUrl(supabaseUrl);
      localStorage.setItem('supabase_url', sanitizedUrl);
      localStorage.setItem('supabase_anon_key', supabaseKey.trim());
      setSupabaseUrl(sanitizedUrl);
      setIsSaved(true);
      setIsCleared(false);
      setHasConnection(!!(sanitizedUrl && supabaseKey.trim()));
      setTimeout(() => setIsSaved(false), 3000);
    }
  };

  const handleClear = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('supabase_url');
      localStorage.removeItem('supabase_anon_key');
      setSupabaseUrl('');
      setSupabaseKey('');
      setIsCleared(true);
      setIsSaved(false);
      setHasConnection(false);
      setTimeout(() => setIsCleared(false), 3000);
    }
  };

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto space-y-6">
      
      <div className="mb-6">
        <h1 className="font-headline text-2xl font-bold text-on-surface">Configurações</h1>
        <p className="text-sm text-on-surface-variant mt-1">Gerencie as preferências da plataforma G12.</p>
      </div>

      <div className="grid gap-6">

        {/* Conexão Supabase */}
        <section className="bg-surface-container border border-white/5 rounded-xl p-4 md:p-6 shadow-md">
          <div className="flex items-center justify-between mb-4 border-b border-white/5 pb-4">
            <div className="flex items-center gap-3">
              <Database className="w-5 h-5 text-primary animate-pulse" />
              <div>
                <h2 className="font-headline text-base md:text-lg font-bold">Conexão Supabase (Banco de Dados)</h2>
                <p className="text-[10px] md:text-xs text-on-surface-variant mt-0.5">Fase 3: Integração ao banco de dados relacional</p>
              </div>
            </div>
            
            {hasConnection ? (
              <span className="flex items-center gap-1 px-2 py-0.5 md:py-1 rounded-full text-[10px] md:text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/25">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Conectado
              </span>
            ) : (
              <span className="flex items-center gap-1 px-2 py-0.5 md:py-1 rounded-full text-[10px] md:text-xs font-bold bg-amber-500/10 text-amber-400 border border-amber-500/25">
                Modo Local (Mock/PWA)
              </span>
            )}
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-on-surface-variant block">NEXT_PUBLIC_SUPABASE_URL</label>
              <div className="relative">
                <Database className="absolute left-3 top-3 w-4 h-4 text-on-surface-variant/50" />
                <input
                  type="url"
                  placeholder="https://suaconta.supabase.co"
                  value={supabaseUrl}
                  onChange={(e) => setSupabaseUrl(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-surface border border-white/10 rounded-lg text-sm text-on-surface outline-none focus:border-primary/50 transition-colors placeholder:text-on-surface-variant/35"
                  required
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-on-surface-variant block">NEXT_PUBLIC_SUPABASE_ANON_KEY</label>
              <div className="relative">
                <Key className="absolute left-3 top-3 w-4 h-4 text-on-surface-variant/50 block" />
                <input
                  type="password"
                  placeholder="Pasted anon public key (eyJhbGciOi...)"
                  value={supabaseKey}
                  onChange={(e) => setSupabaseKey(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-surface border border-white/10 rounded-lg text-sm text-on-surface outline-none focus:border-primary/50 transition-colors placeholder:text-on-surface-variant/35"
                  required
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={handleClear}
                className="flex items-center gap-2 px-3 py-2 text-xs font-bold border border-rose-500/20 text-rose-400 hover:bg-rose-500/10 rounded-lg cursor-pointer transition-colors active:scale-95"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Limpar Credenciais
              </button>

              <button
                type="submit"
                className="flex items-center gap-2 px-5 py-2 text-xs font-bold bg-primary text-on-primary hover:bg-opacity-90 rounded-lg cursor-pointer shadow-md transition-all active:scale-95"
              >
                <Save className="w-3.5 h-3.5" />
                Salvar Credenciais
              </button>
            </div>

            {isSaved && (
              <div className="mt-2 text-xs text-emerald-400 font-bold bg-emerald-500/10 border border-emerald-500/25 p-2 rounded-lg flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                <span>Credenciais do Supabase salvas localmente com sucesso!</span>
              </div>
            )}

            {isCleared && (
              <div className="mt-2 text-xs text-rose-400 font-bold bg-rose-500/10 border border-rose-500/25 p-2 rounded-lg flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                <span>Credenciais removidas. O sistema retornou para o modo local.</span>
              </div>
            )}
          </form>
        </section>
        
        {/* Segurança */}
        <section className="bg-surface-container border border-white/5 rounded-xl p-4 md:p-6">
          <div className="flex items-center gap-3 mb-4 border-b border-white/5 pb-4">
            <Shield className="w-5 h-5 text-primary" />
            <h2 className="font-headline text-base md:text-lg font-bold">Segurança e Acesso</h2>
          </div>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-sm">Autenticação em Duas Etapas (2FA)</p>
                <p className="text-[10px] md:text-[11px] text-on-surface-variant mt-0.5">Adiciona uma camada extra de segurança.</p>
              </div>
              <div className="w-10 h-5 bg-white/10 rounded-full relative cursor-pointer flex-shrink-0">
                <div className="w-4 h-4 bg-on-surface-variant rounded-full absolute left-0.5 top-0.5"></div>
              </div>
            </div>
            
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="font-medium text-sm">Sessão Ativa</p>
                <p className="text-[10px] md:text-[11px] text-on-surface-variant mt-0.5">Tempo limite de ociosidade.</p>
              </div>
              <select className="bg-surface border border-white/10 rounded-md text-xs px-2 py-2 outline-none w-32 shrink-0">
                <option>30 minutos</option>
                <option>1 hora</option>
                <option>4 horas</option>
              </select>
            </div>
          </div>
        </section>

        {/* Notificações */}
        <section className="bg-surface-container border border-white/5 rounded-xl p-4 md:p-6">
          <div className="flex items-center gap-3 mb-4 border-b border-white/5 pb-4">
            <Bell className="w-5 h-5 text-primary" />
            <h2 className="font-headline text-base md:text-lg font-bold">Notificações</h2>
          </div>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
               <div>
                 <p className="font-medium text-sm">Avisos de Nova Célula</p>
                 <p className="text-[10px] md:text-[11px] text-on-surface-variant mt-0.5">Receber e-mail ao criar nova célula.</p>
               </div>
               <div className="w-10 h-5 bg-primary/20 border border-primary/30 rounded-full relative cursor-pointer flex-shrink-0">
                 <div className="w-4 h-4 bg-primary rounded-full absolute right-0.5 top-0.5"></div>
               </div>
            </div>
          </div>
        </section>

        {/* Automações */}
        <section className="bg-surface-container border border-white/5 rounded-xl p-4 md:p-6">
          <div className="flex items-center gap-3 mb-4 border-b border-white/5 pb-4">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary"><path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/></svg>
            <h2 className="font-headline text-base md:text-lg font-bold">Automações (Bot)</h2>
          </div>
          
          <div className="space-y-4">
            {[
              { title: 'WhatsApp Automático', desc: 'Disparo de mensagens em massa via API Oficial.' },
              { title: 'Confirmação de Pagamento', desc: 'Envia recibo automaticamente após conciliação.' },
              { title: 'QR Code Automático', desc: 'Gerar e anexar ingresso/credencial no e-mail.' },
              { title: 'Aviso de Pagamento Pendente', desc: 'Régua de cobrança para boletos e parcelas não pagas.' },
              { title: 'Lembrete do Evento', desc: 'Notifica os participantes 24h antes do início.' },
            ].map((auto, i) => (
              <div key={i} className="flex items-center justify-between border-b border-white/5 pb-4 last:border-0 last:pb-0">
                 <div>
                   <p className="font-medium text-sm">{auto.title}</p>
                   <p className="text-[10px] md:text-[11px] text-on-surface-variant mt-0.5">{auto.desc}</p>
                 </div>
                 <div className="w-10 h-5 bg-primary/20 border border-primary/30 rounded-full relative cursor-pointer flex-shrink-0">
                   <div className="w-4 h-4 bg-primary rounded-full absolute right-0.5 top-0.5"></div>
                 </div>
              </div>
            ))}
          </div>
        </section>

      </div>
    </div>
  );
}

