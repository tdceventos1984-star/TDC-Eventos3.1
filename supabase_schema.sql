-- ==========================================
-- TDC Eventos G12 - Supabase Schema DDL
-- Paste this script directly in the Supabase SQL Editor
-- ==========================================

-- 1. Create Users Table
CREATE TABLE IF NOT EXISTS public.users (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  phone TEXT,
  document TEXT,
  photo TEXT,
  profile TEXT CHECK (profile IN ('PASTOR', 'ADMINISTRADOR', 'LIDER', 'DISCIPULO', 'MEMBRO')) DEFAULT 'MEMBRO',
  status TEXT CHECK (status IN ('ATIVO', 'INATIVO', 'EM_FORMACAO', 'SUSPENSO')) DEFAULT 'ATIVO',
  online_status TEXT CHECK (online_status IN ('ONLINE', 'OFFLINE', 'AUSENTE', 'OCUPADO')) DEFAULT 'OFFLINE',
  descendencia_id TEXT,
  lider_principal_id TEXT,
  leader_id TEXT,
  celula_id TEXT,
  cep TEXT,
  rua TEXT,
  numero TEXT,
  complemento TEXT,
  bairro TEXT,
  cidade TEXT,
  estado TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Create Descendencias Table
CREATE TABLE IF NOT EXISTS public.descendencias (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  name TEXT NOT NULL,
  principal_leader_id TEXT REFERENCES public.users(id) ON DELETE SET NULL,
  status TEXT CHECK (status IN ('ATIVO', 'INATIVO', 'EM_FORMACAO', 'SUSPENSO')) DEFAULT 'ATIVO',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  observations TEXT
);

-- 3. Create Lideres Table
CREATE TABLE IF NOT EXISTS public.lideres (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  user_id TEXT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  descendencia_id TEXT REFERENCES public.descendencias(id) ON DELETE CASCADE,
  superior_leader_id TEXT REFERENCES public.users(id) ON DELETE SET NULL,
  promotion_date TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  status TEXT CHECK (status IN ('ATIVO', 'INATIVO', 'EM_FORMACAO', 'SUSPENSO')) DEFAULT 'ATIVO'
);

-- 4. Create Celulas Table
CREATE TABLE IF NOT EXISTS public.celulas (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  name TEXT NOT NULL,
  leader_id TEXT REFERENCES public.users(id) ON DELETE SET NULL,
  descendencia_id TEXT REFERENCES public.descendencias(id) ON DELETE SET NULL,
  address TEXT NOT NULL,
  city TEXT NOT NULL,
  neighborhood TEXT NOT NULL,
  cep TEXT,
  rua TEXT,
  numero TEXT,
  complemento TEXT,
  bairro TEXT,
  cidade TEXT,
  estado TEXT,
  meeting_day TEXT NOT NULL,
  meeting_time TEXT NOT NULL,
  opening_date TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  status TEXT CHECK (status IN ('ATIVO', 'INATIVO', 'EM_FORMACAO', 'SUSPENSO')) DEFAULT 'ATIVO',
  latitude NUMERIC,
  longitude NUMERIC
);

-- 5. Create Discipulos Table
CREATE TABLE IF NOT EXISTS public.discipulos (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  user_id TEXT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  leader_id TEXT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  status TEXT CHECK (status IN ('ATIVO', 'INATIVO', 'EM_FORMACAO', 'SUSPENSO')) DEFAULT 'ATIVO'
);

-- 6. Create Events Table
CREATE TABLE IF NOT EXISTS public.events (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  title TEXT NOT NULL,
  name TEXT, 
  description TEXT,
  type TEXT DEFAULT 'livre', 
  start_date TIMESTAMP WITH TIME ZONE,
  end_date TIMESTAMP WITH TIME ZONE,
  date TEXT, 
  fee TEXT DEFAULT '0', 
  location TEXT,
  capacity INT DEFAULT 100, 
  capacity_filled INT DEFAULT 0,
  capacity_total INT DEFAULT 100,
  image TEXT,
  status TEXT DEFAULT 'ABERTO', 
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 7. Create Registrations / Inscricoes Table
CREATE TABLE IF NOT EXISTS public.registrations (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  event_id TEXT NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  registration_date TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  status TEXT DEFAULT 'PENDING', 
  check_in_at TIMESTAMP WITH TIME ZONE,
  status_pagamento TEXT DEFAULT 'PENDENTE', 
  valor_pago NUMERIC DEFAULT 0
);

-- 8. Create Messages Table
CREATE TABLE IF NOT EXISTS public.messages (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  sender_id TEXT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  receiver_id TEXT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  read BOOLEAN DEFAULT FALSE,
  type TEXT CHECK (type IN ('TEXT', 'IMAGE', 'DOCUMENT')) DEFAULT 'TEXT',
  file_url TEXT
);

-- 9. Create Transactions Table
CREATE TABLE IF NOT EXISTS public.transactions (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  amount NUMERIC NOT NULL,
  type TEXT CHECK (type IN ('RECEITA', 'DESPESA')) NOT NULL,
  category TEXT NOT NULL,
  description TEXT,
  date TEXT NOT NULL, 
  status TEXT NOT NULL DEFAULT 'PENDENTE', 
  related_event_id TEXT REFERENCES public.events(id) ON DELETE SET NULL,
  related_user_id TEXT REFERENCES public.users(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ==========================================
-- Circular Relations & Foreign Keys Updates
-- ==========================================
ALTER TABLE public.users DROP CONSTRAINT IF EXISTS fk_user_descendencia;
ALTER TABLE public.users DROP CONSTRAINT IF EXISTS fk_user_lider_principal;
ALTER TABLE public.users DROP CONSTRAINT IF EXISTS fk_user_leader;
ALTER TABLE public.users DROP CONSTRAINT IF EXISTS fk_user_celula;

ALTER TABLE public.users 
  ADD CONSTRAINT fk_user_descendencia FOREIGN KEY (descendencia_id) REFERENCES public.descendencias(id) ON DELETE SET NULL,
  ADD CONSTRAINT fk_user_lider_principal FOREIGN KEY (lider_principal_id) REFERENCES public.users(id) ON DELETE SET NULL,
  ADD CONSTRAINT fk_user_leader FOREIGN KEY (leader_id) REFERENCES public.users(id) ON DELETE SET NULL,
  ADD CONSTRAINT fk_user_celula FOREIGN KEY (celula_id) REFERENCES public.celulas(id) ON DELETE SET NULL;

-- ==========================================
-- Sample Seed Data (Optional)
-- ==========================================

-- Seed Users (without circular foreign keys check momentarily since fields start as NULL)
INSERT INTO public.users (id, name, email, phone, profile, status, document, online_status) VALUES
('1', 'Pastor Principal', 'pastor@tdc.com', '11999999999', 'PASTOR', 'ATIVO', '111.111.111-11', 'ONLINE'),
('2', 'Geraldo Martins', 'geraldo@tdc.com', '11988888888', 'LIDER', 'ATIVO', '222.222.222-22', 'OCUPADO'),
('3', 'Wallison Oliveira', 'wallison@tdc.com', '11977777777', 'LIDER', 'ATIVO', '333.333.333-33', 'ONLINE'),
('4', 'João Silva', 'joao@tdc.com', '11966666666', 'DISCIPULO', 'EM_FORMACAO', '444.444.444-44', 'ONLINE'),
('5', 'Maria Souza', 'maria@tdc.com', '11955555555', 'MEMBRO', 'ATIVO', '555.555.555-55', 'AUSENTE')
ON CONFLICT (email) DO NOTHING;

-- Seed Descendencias
INSERT INTO public.descendencias (id, name, principal_leader_id, status, observations) VALUES
('1', 'Descendência Geraldo Martins', '2', 'ATIVO', 'Primeira descendência principal de formação')
ON CONFLICT (id) DO NOTHING;

-- Seed Celulas
INSERT INTO public.celulas (id, name, leader_id, descendencia_id, address, city, neighborhood, meeting_day, meeting_time, status) VALUES
('1', 'Célula Nova Aliança', '3', '1', 'Rua das Oliveiras, 120', 'São Paulo', 'Serraria', 'Quarta-feira', '20:00', 'ATIVO'),
('2', 'Célula Videira', '3', '1', 'Av. das Flores, 450', 'São Paulo', 'Jardins', 'Sexta-feira', '19:30', 'ATIVO')
ON CONFLICT (id) DO NOTHING;

-- Update circular details for users now that descendencias and celulas are ready
UPDATE public.users SET descendencia_id = '1' WHERE id IN ('2', '3', '4', '5');
UPDATE public.users SET lider_principal_id = '2' WHERE id IN ('3', '4', '5');
UPDATE public.users SET leader_id = '2' WHERE id = '4';
UPDATE public.users SET leader_id = '3' WHERE id = '5';
UPDATE public.users SET celula_id = '1' WHERE id = '4';
UPDATE public.users SET celula_id = '2' WHERE id = '5';

-- Seed Events
INSERT INTO public.events (id, title, name, description, type, start_date, end_date, date, fee, location, capacity, capacity_filled, capacity_total, status) VALUES
('ev-1', 'Congresso de Homens G12', 'Congresso de Homens G12', 'Grande encontro de formação e alinhamento espiritual para líderes e membros.', 'pago', '2026-10-15T19:00:00Z', '2026-10-17T22:00:00Z', '15-17 Out, 2026', '85.00', 'Templo Central TDC', 500, 154, 500, 'ABERTO'),
('ev-2', 'Seminário de Células Multiplicadoras', 'Seminário de Células Multiplicadoras', 'Aprenda os segredos estratégicos para expansão saudável de células.', 'livre', '2026-11-05T20:00:00Z', '2026-11-05T22:30:00Z', '05 Nov, 2026', '0.00', 'Auditório Sul', 150, 89, 150, 'ABERTO'),
('ev-3', 'Retiro Jovens Radicais', 'Retiro Jovens Radicais', 'Dias inesquecíveis na presença do Senhor, repletos de adoração e comunhão.', 'pago', '2026-12-04T18:00:00Z', '2026-12-06T15:00:00Z', '04-06 Dez, 2026', '120.00', 'Recanto das Águas Estivadas', 200, 200, 200, 'FECHADO')
ON CONFLICT (id) DO NOTHING;

-- Seed Registrations / Inscricoes
INSERT INTO public.registrations (id, event_id, user_id, status, status_pagamento, valor_pago) VALUES
('reg-1', 'ev-1', '4', 'CONFIRMED', 'COMPLETO', 85.00),
('reg-2', 'ev-1', '5', 'PENDING', 'PENDENTE', 0.00),
('reg-3', 'ev-2', '4', 'CONFIRMED', 'ISENTO', 0.00)
ON CONFLICT (id) DO NOTHING;

-- Seed Transactions
INSERT INTO public.transactions (id, amount, type, category, description, date, status, related_event_id, related_user_id) VALUES
('tx-1', 13090.00, 'RECEITA', 'INSCRIÇÃO', 'Lote inicial de inscrições Congresso Homens G12', '2026-06-10', 'PAGO', 'ev-1', NULL),
('tx-2', 450.00, 'DESPESA', 'LOGÍSTICA', 'Chaves e folhetos explicativos Seminário de Células', '2026-06-11', 'PAGO', 'ev-2', NULL),
('tx-3', 2400.00, 'RECEITA', 'OFERTA', 'Oferta voluntária para Células Unificadas', '2026-06-12', 'PAGO', NULL, NULL),
('tx-4', 1200.00, 'DESPESA', 'ALUGUEL', 'Aluguel do espaço extra auditório', '2026-06-13', 'PENDENTE', NULL, NULL)
ON CONFLICT (id) DO NOTHING;

-- ==========================================
-- SYSTEM ROLES, PERMISSIONS & COLLABORATORS
-- ==========================================

-- 1. Create Roles Table
CREATE TABLE IF NOT EXISTS public.roles (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Create Permissions Table
CREATE TABLE IF NOT EXISTS public.permissions (
    id TEXT PRIMARY KEY, -- standard: 'module:action'
    module TEXT NOT NULL,
    action TEXT NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Create Role Permissions Junction Table
CREATE TABLE IF NOT EXISTS public.role_permissions (
    role_id TEXT REFERENCES public.roles(id) ON DELETE CASCADE,
    permission_id TEXT REFERENCES public.permissions(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    PRIMARY KEY (role_id, permission_id)
);

-- 4. Create User Roles Junction Table
CREATE TABLE IF NOT EXISTS public.user_roles (
    user_id TEXT REFERENCES public.users(id) ON DELETE CASCADE,
    role_id TEXT REFERENCES public.roles(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    PRIMARY KEY (user_id, role_id)
);

-- 5. Create Colaboradores Table
CREATE TABLE IF NOT EXISTS public.colaboradores (
    id TEXT PRIMARY KEY,
    nome TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    telefone TEXT,
    funcao TEXT,
    ministerio TEXT,
    status TEXT NOT NULL DEFAULT 'ATIVO',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Seed System Roles
INSERT INTO public.roles (id, name, description) VALUES
('super_admin', 'Super Admin', 'Controle total do sistema, configurações do sistema e auditoria geral.'),
('admin', 'Admin', 'Administrador geral das ferramentas ministeriais e acessos.'),
('lider_ministerial', 'Líder Ministerial', 'Líder de rede com foco na estrutura ministerial e células.'),
('coordenador', 'Coordenador', 'Coordenador pastoral que gerência eventos, equipes e checklists.'),
('colaborador', 'Colaborador', 'Voluntário de equipe, executa as escalas e históricos de serviço.'),
('recepcao', 'Recepção', 'Apoio de entrada, realiza validações de inscrições e check-ins.'),
('membro', 'Membro', 'Membro geral com acessos básicos de leitura e ingressos.')
ON CONFLICT (id) DO NOTHING;

-- Seed Sample Colaboradores
INSERT INTO public.colaboradores (id, nome, email, telefone, funcao, ministerio, status) VALUES
('col-1', 'Carlos Oliveira', 'carlos@tdc.com', '11988887777', 'Recepção e Apoio', 'Eventos', 'ATIVO'),
('col-2', 'Fabiana Costa', 'fabiana@tdc.com', '11977776666', 'Escala de Louvor', 'Música', 'ATIVO'),
('col-3', 'Júnior Santos', 'junior@tdc.com', '11966665555', 'Mídia e Projeção', 'Comunicação', 'INATIVO')
ON CONFLICT (id) DO NOTHING;

-- Seed Sample User Roles
INSERT INTO public.user_roles (user_id, role_id) VALUES
('1', 'super_admin'),
('2', 'admin'),
('3', 'lider_ministerial'),
('4', 'colaborador'),
('5', 'membro')
ON CONFLICT (user_id, role_id) DO NOTHING;

-- 6. Create Audit Logs Table
CREATE TABLE IF NOT EXISTS public.audit_logs (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    user_identity TEXT NOT NULL,
    action TEXT NOT NULL,
    module TEXT NOT NULL,
    details TEXT,
    status TEXT NOT NULL DEFAULT 'SUCESSO',
    ip TEXT DEFAULT '127.0.0.1',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Seed Initial System Permissions for All Modules and Actions
INSERT INTO public.permissions (id, module, action, description) VALUES
('dashboard:visualizar', 'dashboard', 'visualizar', 'Ver painel inicial'),
('mensagens:visualizar', 'mensagens', 'visualizar', 'Visualizar mensagens'),
('eventos:visualizar', 'eventos', 'visualizar', 'Visualizar eventos'),
('eventos:criar', 'eventos', 'criar', 'Criar novos eventos'),
('eventos:editar', 'eventos', 'editar', 'Editar eventos existentes'),
('eventos:excluir', 'eventos', 'excluir', 'Excluir eventos'),
('participantes:visualizar', 'participantes', 'visualizar', 'Visualizar participantes'),
('participantes:editar', 'participantes', 'editar', 'Gerenciar inscrições/participantes'),
('financeiro:visualizar', 'financeiro', 'visualizar', 'Visualizar caixa e lançamentos'),
('financeiro:criar', 'financeiro', 'criar', 'Registrar receitas/despesas'),
('financeiro:editar', 'financeiro', 'editar', 'Editar financeiro'),
('colaboradores:visualizar', 'colaboradores', 'visualizar', 'Ver colaboradores'),
('colaboradores:editar', 'colaboradores', 'editar', 'Editar escala de colaboradores'),
('relatorios:visualizar', 'relatorios', 'visualizar', 'Ver relatórios estatísticos'),
('lideres:visualizar', 'lideres', 'visualizar', 'Ver líderes'),
('descendencias:visualizar', 'descendencias', 'visualizar', 'Visualizar descendências'),
('celulas:visualizar', 'celulas', 'visualizar', 'Visualizar células'),
('celulas:criar', 'celulas', 'criar', 'Criar novas células'),
('celulas:editar', 'celulas', 'editar', 'Editar informações de células'),
('discipulado:visualizar', 'discipulado', 'visualizar', 'Visualizar discípulos'),
('hierarquia:visualizar', 'hierarquia', 'visualizar', 'Visualizar árvore hierárquica'),
('mapa-estrategico:visualizar', 'mapa-estrategico', 'visualizar', 'Visualizar mapa geográfico'),
('usuarios:visualizar', 'usuarios', 'visualizar', 'Ver perfis de usuários'),
('usuarios:manage', 'usuarios', 'manage', 'Gerenciar perfis e ativação de usuários'),
('logs-auditoria:visualizar', 'logs-auditoria', 'visualizar', 'Visualizar logs de segurança e auditorias'),
('cargos:visualizar', 'cargos', 'visualizar', 'Visualizar hierarquia de cargos'),
('configuracoes:visualizar', 'configuracoes', 'visualizar', 'Visualizar painel de configurações'),
('configuracoes:manage', 'configuracoes', 'manage', 'Administrar configurações globais')
ON CONFLICT (id) DO NOTHING;

-- Seed Default Role Permissions for Super Admin & Admin
INSERT INTO public.role_permissions (role_id, permission_id) VALUES
('super_admin', 'dashboard:visualizar'),
('super_admin', 'mensagens:visualizar'),
('super_admin', 'eventos:visualizar'),
('super_admin', 'eventos:criar'),
('super_admin', 'eventos:editar'),
('super_admin', 'eventos:excluir'),
('super_admin', 'participantes:visualizar'),
('super_admin', 'participantes:editar'),
('super_admin', 'financeiro:visualizar'),
('super_admin', 'financeiro:criar'),
('super_admin', 'financeiro:editar'),
('super_admin', 'colaboradores:visualizar'),
('super_admin', 'colaboradores:editar'),
('super_admin', 'relatorios:visualizar'),
('super_admin', 'lideres:visualizar'),
('super_admin', 'descendencias:visualizar'),
('super_admin', 'celulas:visualizar'),
('super_admin', 'celulas:criar'),
('super_admin', 'celulas:editar'),
('super_admin', 'discipulado:visualizar'),
('super_admin', 'hierarquia:visualizar'),
('super_admin', 'mapa-estrategico:visualizar'),
('super_admin', 'usuarios:visualizar'),
('super_admin', 'usuarios:manage'),
('super_admin', 'logs-auditoria:visualizar'),
('super_admin', 'cargos:visualizar'),
('super_admin', 'configuracoes:visualizar'),
('super_admin', 'configuracoes:manage'),

('admin', 'dashboard:visualizar'),
('admin', 'mensagens:visualizar'),
('admin', 'eventos:visualizar'),
('admin', 'eventos:criar'),
('admin', 'eventos:editar'),
('admin', 'participantes:visualizar'),
('admin', 'participantes:editar'),
('admin', 'financeiro:visualizar'),
('admin', 'financeiro:criar'),
('admin', 'colaboradores:visualizar'),
('admin', 'relatorios:visualizar'),
('admin', 'lideres:visualizar'),
('admin', 'descendencias:visualizar'),
('admin', 'celulas:visualizar'),
('admin', 'discipulado:visualizar'),
('admin', 'hierarquia:visualizar'),
('admin', 'mapa-estrategico:visualizar'),
('admin', 'usuarios:visualizar'),
('admin', 'logs-auditoria:visualizar'),
('admin', 'cargos:visualizar'),
('admin', 'configuracoes:visualizar')
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- ==========================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==========================================

-- Enable RLS on core tables
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.celulas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.descendencias ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lideres ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.discipulos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- 1. Policies for users
CREATE POLICY users_admin_all ON public.users 
    FOR ALL 
    USING (
        auth.jwt() ->> 'email' IN (
            SELECT email FROM public.users u 
            JOIN public.user_roles ur ON u.id = ur.user_id 
            WHERE ur.role_id IN ('super_admin', 'admin')
        )
    );

CREATE POLICY users_leader_view ON public.users 
    FOR SELECT 
    USING (
        descendencia_id = (SELECT descendencia_id FROM public.users WHERE email = auth.jwt() ->> 'email')
        OR leader_id = (SELECT id FROM public.users WHERE email = auth.jwt() ->> 'email')
        OR id = (SELECT id FROM public.users WHERE email = auth.jwt() ->> 'email')
    );

-- 2. Policies for celulas
CREATE POLICY celulas_admin_all ON public.celulas 
    FOR ALL 
    USING (
        auth.jwt() ->> 'email' IN (
            SELECT email FROM public.users u 
            JOIN public.user_roles ur ON u.id = ur.user_id 
            WHERE ur.role_id IN ('super_admin', 'admin')
        )
    );

CREATE POLICY celulas_leader_view ON public.celulas 
    FOR SELECT 
    USING (
        descendencia_id = (SELECT descendencia_id FROM public.users WHERE email = auth.jwt() ->> 'email')
        OR leader_id = (SELECT id FROM public.users WHERE email = auth.jwt() ->> 'email')
    );

-- 3. Policies for events
CREATE POLICY events_public_read ON public.events 
    FOR SELECT 
    USING (true);

CREATE POLICY events_admin_all ON public.events 
    FOR ALL 
    USING (
        auth.jwt() ->> 'email' IN (
            SELECT email FROM public.users u 
            JOIN public.user_roles ur ON u.id = ur.user_id 
            WHERE ur.role_id IN ('super_admin', 'admin', 'coordenador')
        )
    );

-- 4. Policies for audit_logs
CREATE POLICY audit_logs_admin_all ON public.audit_logs 
    FOR ALL 
    USING (
        auth.jwt() ->> 'email' IN (
            SELECT email FROM public.users u 
            JOIN public.user_roles ur ON u.id = ur.user_id 
            WHERE ur.role_id IN ('super_admin', 'admin')
        )
    );

CREATE POLICY audit_logs_insert ON public.audit_logs 
    FOR INSERT 
    WITH CHECK (true);

