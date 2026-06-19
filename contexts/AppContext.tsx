'use client';

import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { Session } from '@supabase/supabase-js';

// ... other types and mock data stay the same ...

export type UserProfile = 'PASTOR' | 'ADMINISTRADOR' | 'LIDER' | 'DISCIPULO' | 'MEMBRO';
export type EntityStatus = 'ATIVO' | 'INATIVO' | 'EM_FORMACAO' | 'SUSPENSO';

export type OnlineStatus = 'ONLINE' | 'OFFLINE' | 'AUSENTE' | 'OCUPADO';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  document?: string;
  photo?: string;
  profile: UserProfile;
  status: EntityStatus;
  onlineStatus: OnlineStatus;
  descendenciaId?: string;
  liderPrincipalId?: string;
  leaderId?: string; // Lider Direto
  celulaId?: string;
  cep?: string;
  rua?: string;
  numero?: string;
  complemento?: string;
  bairro?: string;
  cidade?: string;
  estado?: string;
}

export interface Evento {
  id: string;
  name: string;
  location: string;
  date: string;
  fee: string;
  status: 'ABERTO' | 'FECHADO' | 'BREVE';
  capacity: { filled: number; total: number };
  image: string;
  type: 'livre' | 'pago';
  description?: string;
}

export type PaymentStatus = 'COMPLETO' | 'PARCIAL' | 'PENDENTE' | 'ISENTO';

export interface Inscricao {
  id: string;
  eventoId: string;
  userId: string;
  statusPagamento: PaymentStatus;
  valorPago: number;
}

export interface Descendencia {
  id: string;
  name: string;
  principalLeaderId: string;
  status: EntityStatus;
  createdAt: string;
  observations?: string;
}

export interface Lider {
  id: string;
  userId: string;
  descendenciaId: string;
  superiorLeaderId?: string; // null for principal leader
  promotionDate: string;
  status: EntityStatus;
}

export interface Celula {
  id: string;
  name: string;
  leaderId: string;
  descendenciaId: string;
  address: string;
  city: string;
  neighborhood: string;
  cep?: string;
  rua?: string;
  numero?: string;
  complemento?: string;
  bairro?: string;
  cidade?: string;
  estado?: string;
  meetingDay: string;
  meetingTime: string;
  openingDate: string;
  status: EntityStatus;
  latitude?: number;
  longitude?: number;
}

export interface Discipulo {
  id: string;
  userId: string;
  leaderId: string;
  status: EntityStatus; // ATIVO, EM_FORMACAO
}

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  timestamp: string;
  read: boolean;
  type: 'TEXT' | 'IMAGE' | 'DOCUMENT';
  fileUrl?: string; // If image or document
}

export interface Role {
  id: string;
  name: string;
  description?: string;
}

export interface Permission {
  id: string;
  module: string;
  action: string;
  description?: string;
}

export interface RolePermission {
  roleId: string;
  permissionId: string;
}

export interface UserRole {
  userId: string;
  roleId: string;
}

export interface Colaborador {
  id: string;
  nome: string;
  email: string;
  telefone?: string;
  funcao?: string;
  ministerio?: string;
  status: 'ATIVO' | 'INATIVO';
  createdAt: string;
}

interface AppContextType {
  users: User[];
  descendencias: Descendencia[];
  lideres: Lider[];
  celulas: Celula[];
  discipulos: Discipulo[];
  eventos: Evento[];
  inscricoes: Inscricao[];
  messages: Message[];
  roles: Role[];
  permissions: Permission[];
  rolePermissions: RolePermission[];
  userRoles: UserRole[];
  colaboradores: Colaborador[];

  addUser: (user: Omit<User, 'id'>) => void;
  updateUser: (id: string, user: Partial<User>) => void;
  deleteUser: (id: string) => void;

  addDescendencia: (desc: Omit<Descendencia, 'id'>) => void;
  updateDescendencia: (id: string, desc: Partial<Descendencia>) => void;
  deleteDescendencia: (id: string) => void;

  addLider: (lider: Omit<Lider, 'id'>) => void;
  updateLider: (id: string, lider: Partial<Lider>) => void;
  deleteLider: (id: string) => void;

  addCelula: (celula: Omit<Celula, 'id'>) => void;
  updateCelula: (id: string, celula: Partial<Celula>) => void;
  deleteCelula: (id: string) => void;

  addDiscipulo: (discipulo: Omit<Discipulo, 'id'>) => void;
  updateDiscipulo: (id: string, discipulo: Partial<Discipulo>) => void;
  deleteDiscipulo: (id: string) => void;

  addEvento: (evento: Omit<Evento, 'id'>) => void;
  updateEvento: (id: string, evento: Partial<Evento>) => void;
  deleteEvento: (id: string) => void;

  addInscricao: (inscricao: Omit<Inscricao, 'id'>) => void;
  updateInscricao: (id: string, inscricao: Partial<Inscricao>) => void;
  deleteInscricao: (id: string) => void;

  addMessage: (message: Omit<Message, 'id' | 'timestamp' | 'read'> & { id?: string }) => string;
  markMessagesAsRead: (senderId: string, receiverId: string) => void;

  // Roles & permissions actions
  addRole: (role: Omit<Role, 'id'> & { id?: string }) => void;
  updateRolePermissionsState: (roleId: string, permissionId: string, granted: boolean) => Promise<void>;
  updateUserRoleState: (userId: string, roleId: string) => Promise<void>;
  hasPermission: (module: string, action: string) => boolean;
  addAuditLog: (action: string, module: string, details: string, status?: string) => Promise<void>;

  // Colaborador actions
  addColaborador: (colab: Omit<Colaborador, 'id' | 'createdAt'>) => void;
  updateColaborador: (id: string, colab: Partial<Colaborador>) => void;
  deleteColaborador: (id: string) => void;

  currentUser: User | null;
  authLoading: boolean;
  signOut: () => Promise<void>;
  setCurrentUser: React.Dispatch<React.SetStateAction<User | null>>;
  syncing: boolean;
  offlineQueueLength: number;
  syncQueueWithSupabase: () => Promise<void>;
}

const mockUsers: User[] = [
  { id: '1', name: 'Pastor Principal', email: 'pastor@tdc.com', phone: '11999999999', profile: 'PASTOR', status: 'ATIVO', document: '111.111.111-11', onlineStatus: 'ONLINE' },
  { id: '2', name: 'Geraldo Martins', email: 'geraldo@tdc.com', phone: '11988888888', profile: 'LIDER', status: 'ATIVO', document: '222.222.222-22', descendenciaId: '1', onlineStatus: 'OCUPADO' },
  { id: '3', name: 'Wallison Oliveira', email: 'wallison@tdc.com', phone: '11977777777', profile: 'LIDER', status: 'ATIVO', document: '333.333.333-33', descendenciaId: '1', liderPrincipalId: '2', onlineStatus: 'ONLINE' },
  { id: '4', name: 'Juan Gómez', email: 'juan.gomez@tdc.com', phone: '11966666666', profile: 'ADMINISTRADOR', status: 'ATIVO', document: '444.444.444-44', leaderId: '2', celulaId: '1', descendenciaId: '1', liderPrincipalId: '2', onlineStatus: 'ONLINE' },
  { id: '5', name: 'Maria Souza', email: 'maria@tdc.com', phone: '11955555555', profile: 'MEMBRO', status: 'ATIVO', document: '555.555.555-55', leaderId: '3', celulaId: '2', descendenciaId: '1', liderPrincipalId: '2', onlineStatus: 'AUSENTE' },
];

const mockMessages: Message[] = [
  { id: '1', senderId: '2', receiverId: '4', content: 'Olá João, tudo bem? Vi sua inscrição no evento!', timestamp: new Date(Date.now() - 3600000).toISOString(), read: true, type: 'TEXT' },
  { id: '2', senderId: '4', receiverId: '2', content: 'Tudo ótimo líder! Sim, estou muito animado.', timestamp: new Date(Date.now() - 1800000).toISOString(), read: true, type: 'TEXT' },
];

const mockDescendencias: Descendencia[] = [
  { id: '1', name: 'RESILIÊNCIA', principalLeaderId: '2', status: 'ATIVO', createdAt: '2023-01-15' },
];

const mockLideres: Lider[] = [
  { id: '1', userId: '2', descendenciaId: '1', promotionDate: '2023-01-15', status: 'ATIVO' },
  { id: '2', userId: '3', descendenciaId: '1', superiorLeaderId: '1', promotionDate: '2023-06-20', status: 'ATIVO' },
];

const mockCelulas: Celula[] = [
  { id: '1', name: 'LUZ DO MUNDO', leaderId: '2', descendenciaId: '1', address: 'Rua das Flores, 123', city: 'São Paulo', neighborhood: 'Centro', meetingDay: 'Quinta-feira', meetingTime: '20:00', openingDate: '2023-08-10', status: 'ATIVO', latitude: -23.5505, longitude: -46.6333 },
  { id: '2', name: 'ESPERANÇA', leaderId: '3', descendenciaId: '1', address: 'Av. Paulista, 1000', city: 'São Paulo', neighborhood: 'Bela Vista', meetingDay: 'Sexta-feira', meetingTime: '19:30', openingDate: '2023-10-05', status: 'EM_FORMACAO', latitude: -23.5615, longitude: -46.6560 },
  { id: '3', name: 'FORÇA E FÉ', leaderId: '2', descendenciaId: '1', address: 'Rua Augusta, 500', city: 'São Paulo', neighborhood: 'Consolação', meetingDay: 'Sábado', meetingTime: '18:00', openingDate: '2023-11-20', status: 'INATIVO', latitude: -23.5489, longitude: -46.6500 }
];

const mockDiscipulos: Discipulo[] = [
  { id: '1', userId: '4', leaderId: '2', status: 'EM_FORMACAO' }
];

const mockEventos: Evento[] = [
  { id: '1', name: 'Encuentro com Deus', location: 'Santuário Principal', date: '15-17 Nov, 2026', fee: 'R$ 150,00', status: 'ABERTO', capacity: { filled: 80, total: 100 }, image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&auto=format&fit=crop&q=60', type: 'pago' },
  { id: '2', name: 'Conquistadores', location: 'Auditório Anexo', date: '12-14 Dez, 2026', fee: 'Gratuito', status: 'ABERTO', capacity: { filled: 120, total: 200 }, image: 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?w=800&auto=format&fit=crop&q=60', type: 'livre' },
  { id: '3', name: 'Congressos Alinhamento', location: 'Estádio Local', date: '10-12 Jan, 2027', fee: 'R$ 350,00', status: 'BREVE', capacity: { filled: 50, total: 5000 }, image: 'https://images.unsplash.com/photo-1511578314322-379afb476865?w=800&auto=format&fit=crop&q=60', type: 'pago' },
  { id: '4', name: 'Retiros Jovem', location: 'Sítio Recanto', date: '02-05 Fev, 2027', fee: 'R$ 450,00', status: 'FECHADO', capacity: { filled: 150, total: 150 }, image: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800&auto=format&fit=crop&q=60', type: 'pago' }
];

const mockInscricoes: Inscricao[] = [
  { id: '1', eventoId: '1', userId: '4', statusPagamento: 'COMPLETO', valorPago: 150.00 },
  { id: '2', eventoId: '1', userId: '5', statusPagamento: 'PARCIAL', valorPago: 50.00 },
  { id: '3', eventoId: '2', userId: '4', statusPagamento: 'ISENTO', valorPago: 0 },
];

const ALL_MODULES = [
  'dashboard', 'mensagens', 'eventos', 'participantes', 'financeiro',
  'colaboradores', 'relatorios', 'lideres', 'descendencias', 'celulas',
  'discipulado', 'hierarquia', 'mapa-estrategico', 'usuarios', 'notificacoes',
  'atividades', 'logs-auditoria', 'cargos', 'configuracoes'
];
const ALL_ACTIONS = ['visualizar', 'criar', 'editar', 'excluir', 'aprovar', 'exportar'];

const initialMockRoles: Role[] = [
  { id: 'super_admin', name: 'Super Admin', description: 'Controle total do sistema, configurações do sistema e auditoria geral.' },
  { id: 'admin', name: 'Admin', description: 'Administrador geral das ferramentas ministeriais e acessos.' },
  { id: 'lider_ministerial', name: 'Líder Ministerial', description: 'Líder de rede com foco na estrutura ministerial e células.' },
  { id: 'coordenador', name: 'Coordenador', description: 'Coordenador pastoral que gerência eventos, equipes e checklists.' },
  { id: 'colaborador', name: 'Colaborador', description: 'Voluntário de equipe, executa as escalas e históricos de serviço.' },
  { id: 'recepcao', name: 'Recepção', description: 'Apoio de entrada, realiza validações de inscrições e check-ins.' },
  { id: 'membro', name: 'Membro', description: 'Membro geral com acessos básicos de leitura e ingressos.' }
];

const getInitialMockPermissions = (): Permission[] => {
  const list: Permission[] = [];
  ALL_MODULES.forEach(mod => {
    ALL_ACTIONS.forEach(act => {
      list.push({
        id: `${mod}:${act}`,
        module: mod,
        action: act,
        description: `Permissão de ${act} no módulo ${mod}`
      });
    });
  });
  return list;
};

const getInitialMockRolePermissions = (): RolePermission[] => {
  const list: RolePermission[] = [];
  
  // super_admin has everything
  ALL_MODULES.forEach(mod => {
    ALL_ACTIONS.forEach(act => {
      list.push({ roleId: 'super_admin', permissionId: `${mod}:${act}` });
    });
  });

  // admin has everything except deleting logs
  ALL_MODULES.forEach(mod => {
    ALL_ACTIONS.forEach(act => {
      if (!(mod === 'logs-auditoria' && act === 'excluir')) {
        list.push({ roleId: 'admin', permissionId: `${mod}:${act}` });
      }
    });
  });

  // lider_ministerial has permissions on ministerial modules
  const ministerialModules = ['dashboard', 'mensagens', 'relatorios', 'lideres', 'descendencias', 'celulas', 'discipulado', 'hierarquia', 'mapa-estrategico', 'atividades'];
  ministerialModules.forEach(mod => {
    ALL_ACTIONS.forEach(act => {
      if (act !== 'excluir' || mod === 'celulas' || mod === 'discipulado') {
        list.push({ roleId: 'lider_ministerial', permissionId: `${mod}:${act}` });
      }
    });
  });

  // coordenador has events, participants, colaboradores
  const coordinatorModules = ['dashboard', 'mensagens', 'eventos', 'participantes', 'colaboradores', 'atividades', 'relatorios'];
  coordinatorModules.forEach(mod => {
    ALL_ACTIONS.forEach(act => {
      list.push({ roleId: 'coordenador', permissionId: `${mod}:${act}` });
    });
  });

  // colaborador
  const colaboradorModules = ['dashboard', 'mensagens', 'eventos', 'colaboradores', 'atividades'];
  colaboradorModules.forEach(mod => {
    list.push({ roleId: 'colaborador', permissionId: `${mod}:visualizar` });
    if (mod === 'mensagens' || mod === 'atividades') {
      list.push({ roleId: 'colaborador', permissionId: `${mod}:criar` });
      list.push({ roleId: 'colaborador', permissionId: `${mod}:editar` });
    }
  });

  // recepcao
  list.push({ roleId: 'recepcao', permissionId: 'dashboard:visualizar' });
  list.push({ roleId: 'recepcao', permissionId: 'eventos:visualizar' });
  list.push({ roleId: 'recepcao', permissionId: 'participantes:visualizar' });
  list.push({ roleId: 'recepcao', permissionId: 'participantes:editar' });

  // membro
  list.push({ roleId: 'membro', permissionId: 'dashboard:visualizar' });
  list.push({ roleId: 'membro', permissionId: 'mensagens:visualizar' });
  list.push({ roleId: 'membro', permissionId: 'mensagens:criar' });
  list.push({ roleId: 'membro', permissionId: 'eventos:visualizar' });

  return list;
};

const getInitialMockUserRoles = (): UserRole[] => {
  return [
    { userId: '1', roleId: 'super_admin' },
    { userId: '2', roleId: 'admin' },
    { userId: '3', roleId: 'lider_ministerial' },
    { userId: '4', roleId: 'colaborador' },
    { userId: '5', roleId: 'membro' }
  ];
};

const initialMockCollaborators: Colaborador[] = [
  { id: 'col-1', nome: 'Carlos Oliveira', email: 'carlos@tdc.com', telefone: '11988887777', funcao: 'Recepção e Apoio', ministerio: 'Eventos', status: 'ATIVO', createdAt: '2026-01-10' },
  { id: 'col-2', nome: 'Fabiana Costa', email: 'fabiana@tdc.com', telefone: '11977776666', funcao: 'Escala de Louvor', ministerio: 'Música', status: 'ATIVO', createdAt: '2026-02-15' },
  { id: 'col-3', nome: 'Júnior Santos', email: 'junior@tdc.com', telefone: '11966665555', funcao: 'Mídia e Projeção', ministerio: 'Comunicação', status: 'INATIVO', createdAt: '2026-03-20' }
];

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [users, setUsers] = useState<User[]>(mockUsers);
  const [descendencias, setDescendencias] = useState<Descendencia[]>(mockDescendencias);
  const [lideres, setLideres] = useState<Lider[]>(mockLideres);
  const [celulas, setCelulas] = useState<Celula[]>(mockCelulas);
  const [discipulos, setDiscipulos] = useState<Discipulo[]>(mockDiscipulos);
  const [eventos, setEventos] = useState<Evento[]>(mockEventos);
  const [inscricoes, setInscricoes] = useState<Inscricao[]>(mockInscricoes);
  const [messages, setMessages] = useState<Message[]>(mockMessages);
  const [roles, setRoles] = useState<Role[]>(initialMockRoles);
  const [permissions, setPermissions] = useState<Permission[]>(getInitialMockPermissions());
  const [rolePermissions, setRolePermissions] = useState<RolePermission[]>(getInitialMockRolePermissions());
  const [userRoles, setUserRoles] = useState<UserRole[]>(getInitialMockUserRoles());
  const [colaboradores, setColaboradores] = useState<Colaborador[]>(initialMockCollaborators);

  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [dbLoading, setDbLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [offlineQueueLength, setOfflineQueueLength] = useState(0);

  // Hierarchy Data Segregation Checks
  const isAdminOrSuper = currentUser && (
    currentUser.profile === 'PASTOR' || 
    currentUser.profile === 'ADMINISTRADOR' ||
    userRoles.some(ur => ur.userId === currentUser.id && (ur.roleId === 'super_admin' || ur.roleId === 'admin'))
  );

  const filteredDescendencias = isAdminOrSuper ? descendencias : descendencias.filter(d => 
    currentUser && (d.id === currentUser.descendenciaId || d.principalLeaderId === currentUser.id)
  );

  const filteredCelulas = isAdminOrSuper ? celulas : celulas.filter(c => 
    currentUser && (
      (c.descendenciaId && filteredDescendencias.some(fd => fd.id === c.descendenciaId)) || 
      c.leaderId === currentUser.id
    )
  );

  const filteredDiscipulos = isAdminOrSuper ? discipulos : discipulos.filter(d => 
    currentUser && (
      d.leaderId === currentUser.id || 
      users.some(u => u.id === d.userId && u.celulaId && filteredCelulas.some(fc => fc.id === u.celulaId))
    )
  );

  const filteredLideres = isAdminOrSuper ? lideres : lideres.filter(l => 
    currentUser && (
      (l.descendenciaId && filteredDescendencias.some(fd => fd.id === l.descendenciaId)) || 
      l.userId === currentUser.id || 
      l.superiorLeaderId === currentUser.id
    )
  );

  const filteredUsers = isAdminOrSuper ? users : users.filter(u => 
    currentUser && (
      u.id === currentUser.id ||
      u.descendenciaId === currentUser.descendenciaId ||
      (u.celulaId && filteredCelulas.some(fc => fc.id === u.celulaId)) ||
      u.leaderId === currentUser.id ||
      u.liderPrincipalId === currentUser.id ||
      filteredDiscipulos.some(fd => fd.userId === u.id)
    )
  );

  const filteredInscricoes = isAdminOrSuper ? inscricoes : inscricoes.filter(i => 
    filteredUsers.some(fu => fu.id === i.userId)
  );

  const updateQueueLength = async () => {
    try {
      const { getSyncQueue } = await import('@/modules/pwa/db');
      const queue = await getSyncQueue();
      setOfflineQueueLength(queue ? queue.length : 0);
    } catch (err) {
      console.warn('Could not read queue length:', err);
    }
  };

  const syncQueueWithSupabase = async () => {
    if (!isSupabaseConfigured() || (typeof window !== 'undefined' && !navigator.onLine)) {
      return;
    }

    if (syncing) return;
    setSyncing(true);

    try {
      const { getSyncQueue, clearSyncQueue } = await import('@/modules/pwa/db');
      const queue = await getSyncQueue();
      if (!queue || queue.length === 0) {
        setOfflineQueueLength(0);
        setSyncing(false);
        return;
      }

      console.log(`[Offline Sync] Found ${queue.length} pending actions. Starting sync...`);
      
      for (const item of queue) {
        const { action, payload } = item;
        try {
          switch (action) {
            case 'ADD_USER':
              await supabase.from('users').insert([{
                id: payload.id,
                name: payload.name,
                email: payload.email,
                phone: payload.phone,
                document: payload.document,
                photo: payload.photo,
                profile: payload.profile,
                status: payload.status,
                online_status: payload.onlineStatus,
                descendencia_id: payload.descendenciaId,
                lider_principal_id: payload.liderPrincipalId,
                leader_id: payload.leaderId,
                celula_id: payload.celulaId,
                cep: payload.cep,
                rua: payload.rua,
                numero: payload.numero,
                complemento: payload.complemento,
                bairro: payload.bairro,
                cidade: payload.cidade,
                estado: payload.estado
              }]);
              break;

            case 'UPDATE_USER':
              await supabase.from('users').update({
                name: payload.name,
                email: payload.email,
                phone: payload.phone,
                document: payload.document,
                photo: payload.photo,
                profile: payload.profile,
                status: payload.status,
                online_status: payload.onlineStatus,
                descendencia_id: payload.descendenciaId,
                lider_principal_id: payload.liderPrincipalId,
                leader_id: payload.leaderId,
                celula_id: payload.celulaId,
                cep: payload.cep,
                rua: payload.rua,
                numero: payload.numero,
                complemento: payload.complemento,
                bairro: payload.bairro,
                cidade: payload.cidade,
                estado: payload.estado
              }).eq('id', payload.id);
              break;

            case 'DELETE_USER':
              await supabase.from('users').delete().eq('id', payload.id);
              break;

            case 'ADD_DESCENDENCIA':
              await supabase.from('descendencias').insert([{
                id: payload.id,
                name: payload.name,
                principal_leader_id: payload.principalLeaderId || null,
                status: payload.status,
                observations: payload.observations
              }]);
              break;

            case 'UPDATE_DESCENDENCIA':
              await supabase.from('descendencias').update({
                name: payload.name,
                principal_leader_id: payload.principalLeaderId || null,
                status: payload.status,
                observations: payload.observations
              }).eq('id', payload.id);
              break;

            case 'DELETE_DESCENDENCIA':
              await supabase.from('descendencias').delete().eq('id', payload.id);
              break;

            case 'ADD_LIDER':
              await supabase.from('lideres').insert([{
                id: payload.id,
                user_id: payload.userId,
                descendencia_id: payload.descendenciaId,
                superior_leader_id: payload.superiorLeaderId || null,
                status: payload.status
              }]);
              break;

            case 'UPDATE_LIDER':
              await supabase.from('lideres').update({
                user_id: payload.userId,
                descendencia_id: payload.descendenciaId,
                superior_leader_id: payload.superiorLeaderId || null,
                status: payload.status
              }).eq('id', payload.id);
              break;

            case 'DELETE_LIDER':
              await supabase.from('lideres').delete().eq('id', payload.id);
              break;

            case 'ADD_CELULA':
              await supabase.from('celulas').insert([{
                id: payload.id,
                name: payload.name,
                leader_id: payload.leaderId || null,
                descendencia_id: payload.descendenciaId || null,
                address: payload.address,
                city: payload.city,
                neighborhood: payload.neighborhood,
                meeting_day: payload.meetingDay,
                meeting_time: payload.meetingTime,
                status: payload.status,
                latitude: payload.latitude,
                longitude: payload.longitude,
                cep: payload.cep,
                rua: payload.rua,
                numero: payload.numero,
                complemento: payload.complemento,
                bairro: payload.bairro,
                cidade: payload.cidade,
                estado: payload.estado
              }]);
              break;

            case 'UPDATE_CELULA':
              await supabase.from('celulas').update({
                name: payload.name,
                leader_id: payload.leaderId || null,
                descendencia_id: payload.descendenciaId || null,
                address: payload.address,
                city: payload.city,
                neighborhood: payload.neighborhood,
                meeting_day: payload.meetingDay,
                meeting_time: payload.meetingTime,
                status: payload.status,
                latitude: payload.latitude,
                longitude: payload.longitude,
                cep: payload.cep,
                rua: payload.rua,
                numero: payload.numero,
                complemento: payload.complemento,
                bairro: payload.bairro,
                cidade: payload.cidade,
                estado: payload.estado
              }).eq('id', payload.id);
              break;

            case 'DELETE_CELULA':
              await supabase.from('celulas').delete().eq('id', payload.id);
              break;

            case 'ADD_DISCIPULO':
              await supabase.from('discipulos').insert([{
                id: payload.id,
                user_id: payload.userId,
                leader_id: payload.leaderId,
                status: payload.status
              }]);
              break;

            case 'UPDATE_DISCIPULO':
              await supabase.from('discipulos').update({
                user_id: payload.userId,
                leader_id: payload.leaderId,
                status: payload.status
              }).eq('id', payload.id);
              break;

            case 'DELETE_DISCIPULO':
              await supabase.from('discipulos').delete().eq('id', payload.id);
              break;

            case 'ADD_EVENTO':
              await supabase.from('events').insert([{
                id: payload.id,
                title: payload.name,
                name: payload.name,
                location: payload.location,
                date: payload.date,
                fee: payload.fee,
                status: payload.status,
                capacity_filled: payload.capacity?.filled || payload.capacity_filled || 0,
                capacity_total: payload.capacity?.total || payload.capacity_total || 100,
                image: payload.image,
                type: payload.type,
                description: payload.description
              }]);
              break;

            case 'UPDATE_EVENTO':
              await supabase.from('events').update({
                title: payload.name,
                name: payload.name,
                location: payload.location,
                date: payload.date,
                fee: payload.fee,
                status: payload.status,
                capacity_filled: payload.capacity?.filled || payload.capacity_filled,
                capacity_total: payload.capacity?.total || payload.capacity_total,
                image: payload.image,
                type: payload.type,
                description: payload.description
              }).eq('id', payload.id);
              break;

            case 'DELETE_EVENTO':
              await supabase.from('events').delete().eq('id', payload.id);
              break;

            case 'ADD_INSCRICAO':
              await supabase.from('registrations').insert([{
                id: payload.id,
                event_id: payload.eventoId,
                user_id: payload.userId,
                status_pagamento: payload.statusPagamento,
                valor_pago: payload.valorPago
              }]);
              break;

            case 'UPDATE_INSCRICAO':
              await supabase.from('registrations').update({
                event_id: payload.eventoId,
                user_id: payload.userId,
                status_pagamento: payload.statusPagamento,
                valor_pago: payload.valorPago
              }).eq('id', payload.id);
              break;

            case 'DELETE_INSCRICAO':
              await supabase.from('registrations').delete().eq('id', payload.id);
              break;

            case 'ADD_MESSAGE':
              await supabase.from('messages').insert([{
                id: payload.id,
                sender_id: payload.senderId,
                receiver_id: payload.receiverId,
                content: payload.content,
                timestamp: payload.timestamp,
                read: payload.read || false,
                type: payload.type,
                file_url: payload.fileUrl
              }]);
              break;

            case 'MARK_MESSAGES_READ':
              await supabase.from('messages')
                .update({ read: true })
                .eq('sender_id', payload.senderId)
                .eq('receiver_id', payload.receiverId);
              break;
            
            default:
              console.warn('Unknown sync action:', action);
          }
        } catch (itemErr) {
          console.error(`Failed to sync item for action ${action}:`, itemErr);
        }
      }

      await clearSyncQueue();
      setOfflineQueueLength(0);
      console.log('[Offline Sync] Sync queue processed successfully and cleared.');
      
      await loadAllData();

      // Log successful sync under Logs de Auditoria
      addAuditLog(
        'Sincronização PWA',
        'Aplicativo',
        `Sincronização de dados offline realizada com sucesso. Volume de ações sincronizadas: ${queue.length} item(ns).`,
        'SUCESSO'
      );

      if (typeof window !== 'undefined') {
        const event = new CustomEvent('sync-completed', { detail: { count: queue.length } });
        window.dispatchEvent(event);
      }
    } catch (err) {
      console.error('Error during data sync:', err);
    } finally {
      setSyncing(false);
    }
  };

  const loadAllData = async () => {
    if (!isSupabaseConfigured()) {
      setDbLoading(false);
      return;
    }

    setDbLoading(true);
    console.log('[Supabase] Initializing parallel data load from real database...');

    try {
      // Execute all 13 independent queries in parallel to drastically improve loading time
      const p1 = supabase.from('users').select('*').then((res: any) => {
        if (!res.error && res.data && res.data.length > 0) {
          setUsers(res.data.map((u: any) => ({
            id: u.id,
            name: u.name,
            email: u.email,
            phone: u.phone || '',
            document: u.document || '',
            photo: u.photo || '',
            profile: u.profile || 'MEMBRO',
            status: u.status || 'ATIVO',
            onlineStatus: u.online_status || 'ONLINE',
            descendenciaId: u.descendencia_id,
            liderPrincipalId: u.lider_principal_id,
            leaderId: u.leader_id,
            celulaId: u.celula_id,
            cep: u.cep || '',
            rua: u.rua || '',
            numero: u.numero || '',
            complemento: u.complemento || '',
            bairro: u.bairro || '',
            cidade: u.cidade || '',
            estado: u.estado || ''
          })));
        } else if (res.error) {
          console.warn('Notice/Error loading users:', res.error.message);
        }
      }).catch((e: any) => console.warn('Notice/Error querying users table:', e));

      const p2 = supabase.from('descendencias').select('*').then((res: any) => {
        if (!res.error && res.data && res.data.length > 0) {
          setDescendencias(res.data.map((d: any) => ({
            id: d.id,
            name: d.name,
            principalLeaderId: d.principal_leader_id || '',
            status: d.status || 'ATIVO',
            createdAt: d.created_at ? d.created_at.split('T')[0] : '',
            observations: d.observations || '',
          })));
        } else if (res.error) {
          console.warn('Notice/Error loading descendencias:', res.error.message);
        }
      }).catch((e: any) => console.warn('Notice/Error querying descendencias table:', e));

      const p3 = supabase.from('lideres').select('*').then((res: any) => {
        if (!res.error && res.data && res.data.length > 0) {
          setLideres(res.data.map((l: any) => ({
            id: l.id,
            userId: l.user_id,
            descendenciaId: l.descendencia_id,
            superiorLeaderId: l.superior_leader_id,
            promotionDate: l.promotion_date ? l.promotion_date.split('T')[0] : '',
            status: l.status || 'ATIVO'
          })));
        } else if (res.error) {
          console.warn('Notice/Error loading lideres:', res.error.message);
        }
      }).catch((e: any) => console.warn('Notice/Error querying lideres table:', e));

      const p4 = supabase.from('celulas').select('*').then((res: any) => {
        if (!res.error && res.data && res.data.length > 0) {
          setCelulas(res.data.map((c: any) => ({
            id: c.id,
            name: c.name,
            leaderId: c.leader_id || '',
            descendenciaId: c.descendencia_id || '',
            address: c.address || '',
            city: c.city || '',
            neighborhood: c.neighborhood || '',
            meetingDay: c.meeting_day || '',
            meetingTime: c.meeting_time || '',
            openingDate: c.opening_date ? c.opening_date.split('T')[0] : '',
            status: c.status || 'ATIVO',
            latitude: c.latitude ? Number(c.latitude) : undefined,
            longitude: c.longitude ? Number(c.longitude) : undefined,
            cep: c.cep || '',
            rua: c.rua || '',
            numero: c.numero || '',
            complemento: c.complemento || '',
            bairro: c.bairro || '',
            cidade: c.cidade || '',
            estado: c.estado || ''
          })));
        } else if (res.error) {
          console.warn('Notice/Error loading celulas:', res.error.message);
        }
      }).catch((e: any) => console.warn('Notice/Error querying celulas table:', e));

      const p5 = supabase.from('discipulos').select('*').then((res: any) => {
        if (!res.error && res.data && res.data.length > 0) {
          setDiscipulos(res.data.map((d: any) => ({
            id: d.id,
            userId: d.user_id,
            leaderId: d.leader_id,
            status: d.status || 'ATIVO'
          })));
        } else if (res.error) {
          console.warn('Notice/Error loading discipulos:', res.error.message);
        }
      }).catch((e: any) => console.warn('Notice/Error querying discipulos table:', e));

      const p6 = supabase.from('events').select('*').then((res: any) => {
        if (!res.error && res.data && res.data.length > 0) {
          setEventos(res.data.map((e: any) => ({
            id: e.id,
            name: e.name || e.title || '',
            location: e.location || '',
            date: e.date || '',
            fee: e.fee || '',
            status: e.status || 'ABERTO',
            capacity: {
              filled: e.capacity_filled || 0,
              total: e.capacity_total || e.capacity || 100
            },
            image: e.image || '',
            type: e.type || 'livre',
            description: e.description || '',
          })));
        } else if (res.error) {
          console.warn('Notice/Error loading events:', res.error.message);
        }
      }).catch((e: any) => console.warn('Notice/Error querying events table:', e));

      const p7 = supabase.from('registrations').select('*').then((res: any) => {
        if (!res.error && res.data && res.data.length > 0) {
          setInscricoes(res.data.map((r: any) => ({
            id: r.id,
            eventoId: r.event_id,
            userId: r.user_id,
            statusPagamento: r.status_pagamento || 'PENDENTE',
            valorPago: Number(r.valor_pago || 0)
          })));
        } else if (res.error) {
          console.warn('Notice/Error loading registrations:', res.error.message);
        }
      }).catch((e: any) => console.warn('Notice/Error querying registrations table:', e));

      const p8 = supabase.from('messages').select('*').then((res: any) => {
        if (!res.error && res.data && res.data.length > 0) {
          setMessages(res.data.map((m: any) => ({
            id: m.id,
            senderId: m.sender_id,
            receiverId: m.receiver_id,
            content: m.content,
            timestamp: m.timestamp,
            read: m.read || false,
            type: m.type || 'TEXT',
            fileUrl: m.file_url,
          })));
        } else if (res.error) {
          console.warn('Notice/Error loading messages:', res.error.message);
        }
      }).catch((e: any) => console.warn('Notice/Error querying messages table:', e));

      const p9 = supabase.from('roles').select('*').then((res: any) => {
        if (!res.error && res.data && res.data.length > 0) {
          setRoles(res.data.map((r: any) => ({
            id: r.id,
            name: r.name,
            description: r.description
          })));
        }
      }).catch((e: any) => console.warn('Roles table query skipped or failed:', e));

      const p10 = supabase.from('permissions').select('*').then((res: any) => {
        if (!res.error && res.data && res.data.length > 0) {
          setPermissions(res.data.map((p: any) => ({
            id: p.id,
            module: p.module,
            action: p.action,
            description: p.description
          })));
        }
      }).catch((e: any) => console.warn('Permissions table query skipped or failed:', e));

      const p11 = supabase.from('role_permissions').select('*').then((res: any) => {
        if (!res.error && res.data && res.data.length > 0) {
          setRolePermissions(res.data.map((rp: any) => ({
            roleId: rp.role_id,
            permissionId: rp.permission_id
          })));
        }
      }).catch((e: any) => console.warn('Role Permissions table query skipped or failed:', e));

      const p12 = supabase.from('user_roles').select('*').then((res: any) => {
        if (!res.error && res.data && res.data.length > 0) {
          setUserRoles(res.data.map((ur: any) => ({
            userId: ur.user_id,
            roleId: ur.role_id
          })));
        }
      }).catch((e: any) => console.warn('User Roles table query skipped or failed:', e));

      const p13 = supabase.from('colaboradores').select('*').then((res: any) => {
        if (!res.error && res.data && res.data.length > 0) {
          setColaboradores(res.data.map((c: any) => ({
            id: c.id,
            nome: c.nome,
            email: c.email,
            telefone: c.telefone || '',
            funcao: c.funcao || '',
            ministerio: c.ministerio || '',
            status: c.status || 'ATIVO',
            createdAt: c.created_at ? c.created_at.split('T')[0] : ''
          })));
        }
      }).catch((e: any) => console.warn('Colaboradores table query skipped or failed:', e));

      await Promise.all([p1, p2, p3, p4, p5, p6, p7, p8, p9, p10, p11, p12, p13]);
    } catch (err) {
      console.error('Error loading Supabase data:', err);
    } finally {
      setDbLoading(false);
    }
  };

  const handleAuthSession = async (session: Session | null) => {
    if (!isSupabaseConfigured()) {
      if (typeof window !== 'undefined') {
        const localMock = localStorage.getItem('mock_user');
        if (localMock) {
          try {
            setCurrentUser(JSON.parse(localMock));
          } catch {
            setCurrentUser(null);
          }
        } else {
          setCurrentUser(null);
        }
      }
      setAuthLoading(false);
      return;
    }

    if (!session) {
      setCurrentUser(null);
      setAuthLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('email', session.user.email)
        .maybeSingle();

      if (data) {
        const mappedUser: User = {
          id: data.id,
          name: data.name,
          email: data.email,
          phone: data.phone || '',
          document: data.document || '',
          photo: data.photo || '',
          profile: data.profile || 'MEMBRO',
          status: data.status || 'ATIVO',
          onlineStatus: data.online_status || 'ONLINE',
          descendenciaId: data.descendencia_id,
          liderPrincipalId: data.lider_principal_id,
          leaderId: data.leader_id,
          celulaId: data.celula_id,
        };
        setCurrentUser(mappedUser);
      } else {
        const defaultName = session.user.user_metadata?.fullname || session.user.user_metadata?.name || session.user.email?.split('@')[0] || 'Usuário';
        const defaultProfile = session.user.user_metadata?.profile || 'MEMBRO';
        const newUserObj = {
          id: session.user.id,
          name: defaultName,
          email: session.user.email!,
          phone: '',
          profile: defaultProfile,
          status: 'ATIVO',
          online_status: 'ONLINE'
        };

        const { error: insertError } = await supabase.from('users').insert([newUserObj]);
        
        if (!insertError) {
          setCurrentUser({
            id: newUserObj.id,
            name: newUserObj.name,
            email: newUserObj.email,
            phone: newUserObj.phone,
            profile: newUserObj.profile as any,
            status: newUserObj.status as any,
            onlineStatus: newUserObj.online_status as any,
          });
        } else {
          setCurrentUser({
            id: session.user.id,
            name: defaultName,
            email: session.user.email!,
            phone: '',
            profile: defaultProfile as any,
            status: 'ATIVO',
            onlineStatus: 'ONLINE'
          });
        }
      }
    } catch (err) {
      console.error('Error handling auth session:', err);
      setCurrentUser({
        id: session.user.id,
        name: session.user.email?.split('@')[0] || 'Usuário',
        email: session.user.email!,
        phone: '',
        profile: 'ADMINISTRADOR',
        status: 'ATIVO',
        onlineStatus: 'ONLINE'
      });
    } finally {
      setAuthLoading(false);
    }
  };

  const signOut = async () => {
    try {
      if (isSupabaseConfigured()) {
        await supabase.auth.signOut();
      }
      if (typeof window !== 'undefined') {
        localStorage.removeItem('mock_user');
      }
      setCurrentUser(null);
    } catch (err) {
      console.error('Error signing out:', err);
    }
  };

  useEffect(() => {
    // Registrar por padrão o Service Worker oficial para garantir suporte do PWA e notificações push de segundo plano
    if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').then((reg) => {
        console.log('[App] Service Worker registrado oficialmente com o escopo:', reg.scope);
      }).catch((err: any) => {
        console.error('[App] Falha ao registrar Service Worker do PWA:', err);
      });
    }

    if (!isSupabaseConfigured()) {
      if (typeof window !== 'undefined') {
        const localMock = localStorage.getItem('mock_user');
        if (localMock) {
          try {
            setCurrentUser(JSON.parse(localMock));
          } catch {
            setCurrentUser(null);
          }
        }
      }
      setAuthLoading(false);
      return;
    }

    supabase.auth.getSession().then((res: any) => {
      handleAuthSession(res?.data?.session || null);
    }).catch((err: any) => {
      console.warn('[App] Failed to get Supabase session on init:', err);
      handleAuthSession(null);
    });

    let subscription: any = null;
    try {
      const res = supabase.auth.onAuthStateChange((_event: any, session: any) => {
        handleAuthSession(session);
      });
      subscription = res?.data?.subscription;
    } catch (err) {
      console.warn('[App] Failed to subscribe to auth state changes:', err);
    }

    return () => {
      if (subscription && typeof subscription.unsubscribe === 'function') {
        subscription.unsubscribe();
      }
    };
  }, []);

  useEffect(() => {
    if (currentUser) {
      // Garantir vinculação automática de inscrições e perfil de joao castro / usuário ativo local
      setInscricoes(prev => prev.map(i => i.userId === '4' ? { ...i, userId: currentUser.id } : i));
      setUsers(prev => {
        const exists = prev.some(u => u.id === currentUser.id);
        if (!exists) {
          return prev.map(u => u.id === '4' ? { ...u, id: currentUser.id, name: currentUser.name, email: currentUser.email, document: currentUser.document || u.document } : u);
        } else {
          return prev.map(u => (u.id === '4' || u.id === currentUser.id) ? { ...u, name: currentUser.name, email: currentUser.email, document: currentUser.document || u.document } : u);
        }
      });
    }
  }, [currentUser]);

  useEffect(() => {
    if (currentUser && isSupabaseConfigured()) {
      loadAllData().then(() => {
        if (typeof navigator !== 'undefined' && navigator.onLine) {
          syncQueueWithSupabase().catch((err: any) => {
            console.warn('[App] Failed to auto sync queue:', err);
          });
        }
      }).catch((err: any) => {
        console.error('[App] Failed to load data from Supabase:', err);
      });
    }
  }, [currentUser]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const handleOnline = () => {
        console.log('[App] Network is online, starting background sync...');
        syncQueueWithSupabase().catch((err: any) => {
          console.warn('[App] Failed to sync queue on network online:', err);
        });
      };
      
      const handleOffline = () => {
        console.log('[App] Network is offline.');
        updateQueueLength();
      };

      window.addEventListener('online', handleOnline);
      window.addEventListener('offline', handleOffline);

      updateQueueLength();

      if (navigator.onLine && isSupabaseConfigured() && currentUser) {
        syncQueueWithSupabase().catch((err: any) => {
          console.warn('[App] Failed to sync queue during init checklist:', err);
        });
      }

      return () => {
        window.removeEventListener('online', handleOnline);
        window.removeEventListener('offline', handleOffline);
      };
    }
  }, [currentUser]);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data && event.data.type === 'SYNC_COMPLETE') {
        alert(`Sincronização em segundo plano concluída! ${event.data.processedItems} ações processadas.`);
      }
    };
    if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('message', handleMessage);
    }
    return () => {
      if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
        navigator.serviceWorker.removeEventListener('message', handleMessage);
      }
    };
  }, []);

  const generateId = () => Math.random().toString(36).substr(2, 9);

  const addUser = (user: Omit<User, 'id'>) => {
    const newId = generateId();
    setUsers(prev => [...prev, { ...user, id: newId }]);
    addAuditLog('Criação de Usuário', 'Usuários', `Usuário ${user.name} (${user.email}) criado com sucesso.`);

    if (isSupabaseConfigured()) {
      const payload = { ...user, id: newId };
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        import('@/modules/pwa/db').then(({ addToSyncQueue }) => {
          addToSyncQueue({ action: 'ADD_USER', payload }).then(() => updateQueueLength());
        });
      } else {
        supabase.from('users').insert([{
          id: newId,
          name: user.name,
          email: user.email,
          phone: user.phone,
          document: user.document,
          photo: user.photo,
          profile: user.profile,
          status: user.status,
          online_status: user.onlineStatus,
          descendencia_id: user.descendenciaId,
          lider_principal_id: user.liderPrincipalId,
          leader_id: user.leaderId,
          celula_id: user.celulaId,
          cep: user.cep,
          rua: user.rua,
          numero: user.numero,
          complemento: user.complemento,
          bairro: user.bairro,
          cidade: user.cidade,
          estado: user.estado
        }]).then(({ error }: any) => {
          if (error) throw error;
        }).catch((err: any) => {
          console.warn('Error inserting user, queueing...', err);
          import('@/modules/pwa/db').then(({ addToSyncQueue }) => {
            addToSyncQueue({ action: 'ADD_USER', payload }).then(() => updateQueueLength());
          });
        });
      }
    }
  };

  const updateUser = (id: string, user: Partial<User>) => {
    setUsers(prev => prev.map(u => u.id === id ? { ...u, ...user } : u));
    addAuditLog('Atualização de Usuário', 'Usuários', `Dados do usuário ID ${id} atualizados. Atributos: ${Object.keys(user).join(', ')}`);

    if (isSupabaseConfigured()) {
      const updateObj: any = { ...user, id };
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        import('@/modules/pwa/db').then(({ addToSyncQueue }) => {
          addToSyncQueue({ action: 'UPDATE_USER', payload: updateObj }).then(() => updateQueueLength());
        });
      } else {
        const updateParams: any = {};
        if (user.name !== undefined) updateParams.name = user.name;
        if (user.email !== undefined) updateParams.email = user.email;
        if (user.phone !== undefined) updateParams.phone = user.phone;
        if (user.document !== undefined) updateParams.document = user.document;
        if (user.photo !== undefined) updateParams.photo = user.photo;
        if (user.profile !== undefined) updateParams.profile = user.profile;
        if (user.status !== undefined) updateParams.status = user.status;
        if (user.onlineStatus !== undefined) updateParams.online_status = user.onlineStatus;
        if (user.descendenciaId !== undefined) updateParams.descendencia_id = user.descendenciaId;
        if (user.liderPrincipalId !== undefined) updateParams.lider_principal_id = user.liderPrincipalId;
        if (user.leaderId !== undefined) updateParams.leader_id = user.leaderId;
        if (user.celulaId !== undefined) updateParams.celula_id = user.celulaId;
        if (user.cep !== undefined) updateParams.cep = user.cep;
        if (user.rua !== undefined) updateParams.rua = user.rua;
        if (user.numero !== undefined) updateParams.numero = user.numero;
        if (user.complemento !== undefined) updateParams.complemento = user.complemento;
        if (user.bairro !== undefined) updateParams.bairro = user.bairro;
        if (user.cidade !== undefined) updateParams.cidade = user.cidade;
        if (user.estado !== undefined) updateParams.estado = user.estado;

        supabase.from('users').update(updateParams).eq('id', id).then(({ error }: any) => {
          if (error) throw error;
        }).catch((err: any) => {
          console.warn('Error updating user, queueing...', err);
          import('@/modules/pwa/db').then(({ addToSyncQueue }) => {
            addToSyncQueue({ action: 'UPDATE_USER', payload: updateObj }).then(() => updateQueueLength());
          });
        });
      }
    }
  };

  const deleteUser = (id: string) => {
    setUsers(prev => prev.filter(u => u.id !== id));
    addAuditLog('Exclusão de Usuário', 'Usuários', `Usuário ID ${id} excluído do sistema.`);

    if (isSupabaseConfigured()) {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        import('@/modules/pwa/db').then(({ addToSyncQueue }) => {
          addToSyncQueue({ action: 'DELETE_USER', payload: { id } }).then(() => updateQueueLength());
        });
      } else {
        supabase.from('users').delete().eq('id', id).then(({ error }: any) => {
          if (error) throw error;
        }).catch((err: any) => {
          console.warn('Error deleting user, queueing...', err);
          import('@/modules/pwa/db').then(({ addToSyncQueue }) => {
            addToSyncQueue({ action: 'DELETE_USER', payload: { id } }).then(() => updateQueueLength());
          });
        });
      }
    }
  };

  const addDescendencia = (desc: Omit<Descendencia, 'id'>) => {
    const newId = generateId();
    setDescendencias(prev => [...prev, { ...desc, id: newId }]);

    if (isSupabaseConfigured()) {
      const payload = { ...desc, id: newId };
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        import('@/modules/pwa/db').then(({ addToSyncQueue }) => {
          addToSyncQueue({ action: 'ADD_DESCENDENCIA', payload }).then(() => updateQueueLength());
        });
      } else {
        supabase.from('descendencias').insert([{
          id: newId,
          name: desc.name,
          principal_leader_id: desc.principalLeaderId || null,
          status: desc.status,
          observations: desc.observations
        }]).then(({ error }: any) => {
          if (error) throw error;
        }).catch((err: any) => {
          console.warn('Error inserting descendencia, queueing...', err);
          import('@/modules/pwa/db').then(({ addToSyncQueue }) => {
            addToSyncQueue({ action: 'ADD_DESCENDENCIA', payload }).then(() => updateQueueLength());
          });
        });
      }
    }
  };

  const updateDescendencia = (id: string, desc: Partial<Descendencia>) => {
    setDescendencias(prev => prev.map(d => d.id === id ? { ...d, ...desc } : d));

    if (isSupabaseConfigured()) {
      const payload = { ...desc, id };
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        import('@/modules/pwa/db').then(({ addToSyncQueue }) => {
          addToSyncQueue({ action: 'UPDATE_DESCENDENCIA', payload }).then(() => updateQueueLength());
        });
      } else {
        const updateParams: any = {};
        if (desc.name !== undefined) updateParams.name = desc.name;
        if (desc.principalLeaderId !== undefined) updateParams.principal_leader_id = desc.principalLeaderId || null;
        if (desc.status !== undefined) updateParams.status = desc.status;
        if (desc.observations !== undefined) updateParams.observations = desc.observations;

        supabase.from('descendencias').update(updateParams).eq('id', id).then(({ error }: any) => {
          if (error) throw error;
        }).catch((err: any) => {
          console.warn('Error updating descendencia, queueing...', err);
          import('@/modules/pwa/db').then(({ addToSyncQueue }) => {
            addToSyncQueue({ action: 'UPDATE_DESCENDENCIA', payload }).then(() => updateQueueLength());
          });
        });
      }
    }
  };

  const deleteDescendencia = (id: string) => {
    setDescendencias(prev => prev.filter(d => d.id !== id));

    if (isSupabaseConfigured()) {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        import('@/modules/pwa/db').then(({ addToSyncQueue }) => {
          addToSyncQueue({ action: 'DELETE_DESCENDENCIA', payload: { id } }).then(() => updateQueueLength());
        });
      } else {
        supabase.from('descendencias').delete().eq('id', id).then(({ error }: any) => {
          if (error) throw error;
        }).catch((err: any) => {
          console.warn('Error deleting descendencia, queueing...', err);
          import('@/modules/pwa/db').then(({ addToSyncQueue }) => {
            addToSyncQueue({ action: 'DELETE_DESCENDENCIA', payload: { id } }).then(() => updateQueueLength());
          });
        });
      }
    }
  };

  const addLider = (lider: Omit<Lider, 'id'>) => {
    const newId = generateId();
    setLideres(prev => [...prev, { ...lider, id: newId }]);

    if (isSupabaseConfigured()) {
      const payload = { ...lider, id: newId };
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        import('@/modules/pwa/db').then(({ addToSyncQueue }) => {
          addToSyncQueue({ action: 'ADD_LIDER', payload }).then(() => updateQueueLength());
        });
      } else {
        supabase.from('lideres').insert([{
          id: newId,
          user_id: lider.userId,
          descendencia_id: lider.descendenciaId,
          superior_leader_id: lider.superiorLeaderId || null,
          status: lider.status
        }]).then(({ error }: any) => {
          if (error) throw error;
        }).catch((err: any) => {
          console.warn('Error inserting lider, queueing...', err);
          import('@/modules/pwa/db').then(({ addToSyncQueue }) => {
            addToSyncQueue({ action: 'ADD_LIDER', payload }).then(() => updateQueueLength());
          });
        });
      }
    }
  };

  const updateLider = (id: string, lider: Partial<Lider>) => {
    setLideres(prev => prev.map(l => l.id === id ? { ...l, ...lider } : l));

    if (isSupabaseConfigured()) {
      const payload = { ...lider, id };
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        import('@/modules/pwa/db').then(({ addToSyncQueue }) => {
          addToSyncQueue({ action: 'UPDATE_LIDER', payload }).then(() => updateQueueLength());
        });
      } else {
        const updateParams: any = {};
        if (lider.userId !== undefined) updateParams.user_id = lider.userId;
        if (lider.descendenciaId !== undefined) updateParams.descendencia_id = lider.descendenciaId;
        if (lider.superiorLeaderId !== undefined) updateParams.superior_leader_id = lider.superiorLeaderId || null;
        if (lider.status !== undefined) updateParams.status = lider.status;

        supabase.from('lideres').update(updateParams).eq('id', id).then(({ error }: any) => {
          if (error) throw error;
        }).catch((err: any) => {
          console.warn('Error updating lider, queueing...', err);
          import('@/modules/pwa/db').then(({ addToSyncQueue }) => {
            addToSyncQueue({ action: 'UPDATE_LIDER', payload }).then(() => updateQueueLength());
          });
        });
      }
    }
  };

  const deleteLider = (id: string) => {
    setLideres(prev => prev.filter(l => l.id !== id));

    if (isSupabaseConfigured()) {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        import('@/modules/pwa/db').then(({ addToSyncQueue }) => {
          addToSyncQueue({ action: 'DELETE_LIDER', payload: { id } }).then(() => updateQueueLength());
        });
      } else {
        supabase.from('lideres').delete().eq('id', id).then(({ error }: any) => {
          if (error) throw error;
        }).catch((err: any) => {
          console.warn('Error deleting lider, queueing...', err);
          import('@/modules/pwa/db').then(({ addToSyncQueue }) => {
            addToSyncQueue({ action: 'DELETE_LIDER', payload: { id } }).then(() => updateQueueLength());
          });
        });
      }
    }
  };

  const addCelula = (celula: Omit<Celula, 'id'>) => {
    const newId = generateId();
    setCelulas(prev => [...prev, { ...celula, id: newId }]);
    addAuditLog('Criação de Célula', 'Células', `Célula "${celula.name}" criada.`);

    if (isSupabaseConfigured()) {
      const payload = { ...celula, id: newId };
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        import('@/modules/pwa/db').then(({ addToSyncQueue }) => {
          addToSyncQueue({ action: 'ADD_CELULA', payload }).then(() => updateQueueLength());
        });
      } else {
        supabase.from('celulas').insert([{
          id: newId,
          name: celula.name,
          leader_id: celula.leaderId || null,
          descendencia_id: celula.descendenciaId || null,
          address: celula.address,
          city: celula.city,
          neighborhood: celula.neighborhood,
          meeting_day: celula.meetingDay,
          meeting_time: celula.meetingTime,
          status: celula.status,
          latitude: celula.latitude,
          longitude: celula.longitude,
          cep: celula.cep,
          rua: celula.rua,
          numero: celula.numero,
          complemento: celula.complemento,
          bairro: celula.bairro,
          cidade: celula.cidade,
          estado: celula.estado
        }]).then(({ error }: any) => {
          if (error) throw error;
        }).catch((err: any) => {
          console.warn('Error inserting celula, queueing...', err);
          import('@/modules/pwa/db').then(({ addToSyncQueue }) => {
            addToSyncQueue({ action: 'ADD_CELULA', payload }).then(() => updateQueueLength());
          });
        });
      }
    }
  };

  const updateCelula = (id: string, celula: Partial<Celula>) => {
    setCelulas(prev => prev.map(c => c.id === id ? { ...c, ...celula } : c));

    if (isSupabaseConfigured()) {
      const payload = { ...celula, id };
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        import('@/modules/pwa/db').then(({ addToSyncQueue }) => {
          addToSyncQueue({ action: 'UPDATE_CELULA', payload }).then(() => updateQueueLength());
        });
      } else {
        const updateParams: any = {};
        if (celula.name !== undefined) updateParams.name = celula.name;
        if (celula.leaderId !== undefined) updateParams.leader_id = celula.leaderId || null;
        if (celula.descendenciaId !== undefined) updateParams.descendencia_id = celula.descendenciaId || null;
        if (celula.address !== undefined) updateParams.address = celula.address;
        if (celula.city !== undefined) updateParams.city = celula.city;
        if (celula.neighborhood !== undefined) updateParams.neighborhood = celula.neighborhood;
        if (celula.meetingDay !== undefined) updateParams.meeting_day = celula.meetingDay;
        if (celula.meetingTime !== undefined) updateParams.meeting_time = celula.meetingTime;
        if (celula.status !== undefined) updateParams.status = celula.status;
        if (celula.latitude !== undefined) updateParams.latitude = celula.latitude;
        if (celula.longitude !== undefined) updateParams.longitude = celula.longitude;
        if (celula.cep !== undefined) updateParams.cep = celula.cep;
        if (celula.rua !== undefined) updateParams.rua = celula.rua;
        if (celula.numero !== undefined) updateParams.numero = celula.numero;
        if (celula.complemento !== undefined) updateParams.complemento = celula.complemento;
        if (celula.bairro !== undefined) updateParams.bairro = celula.bairro;
        if (celula.cidade !== undefined) updateParams.cidade = celula.cidade;
        if (celula.estado !== undefined) updateParams.estado = celula.estado;

        supabase.from('celulas').update(updateParams).eq('id', id).then(({ error }: any) => {
          if (error) throw error;
        }).catch((err: any) => {
          console.warn('Error updating celula, queueing...', err);
          import('@/modules/pwa/db').then(({ addToSyncQueue }) => {
            addToSyncQueue({ action: 'UPDATE_CELULA', payload }).then(() => updateQueueLength());
          });
        });
      }
    }
  };

  const deleteCelula = (id: string) => {
    setCelulas(prev => prev.filter(c => c.id !== id));

    if (isSupabaseConfigured()) {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        import('@/modules/pwa/db').then(({ addToSyncQueue }) => {
          addToSyncQueue({ action: 'DELETE_CELULA', payload: { id } }).then(() => updateQueueLength());
        });
      } else {
        supabase.from('celulas').delete().eq('id', id).then(({ error }: any) => {
          if (error) throw error;
        }).catch((err: any) => {
          console.warn('Error deleting celula, queueing...', err);
          import('@/modules/pwa/db').then(({ addToSyncQueue }) => {
            addToSyncQueue({ action: 'DELETE_CELULA', payload: { id } }).then(() => updateQueueLength());
          });
        });
      }
    }
  };

  const addDiscipulo = (discipulo: Omit<Discipulo, 'id'>) => {
    const newId = generateId();
    setDiscipulos(prev => [...prev, { ...discipulo, id: newId }]);

    if (isSupabaseConfigured()) {
      const payload = { ...discipulo, id: newId };
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        import('@/modules/pwa/db').then(({ addToSyncQueue }) => {
          addToSyncQueue({ action: 'ADD_DISCIPULO', payload }).then(() => updateQueueLength());
        });
      } else {
        supabase.from('discipulos').insert([{
          id: newId,
          user_id: discipulo.userId,
          leader_id: discipulo.leaderId,
          status: discipulo.status
        }]).then(({ error }: any) => {
          if (error) throw error;
        }).catch((err: any) => {
          console.warn('Error inserting discipulo, queueing...', err);
          import('@/modules/pwa/db').then(({ addToSyncQueue }) => {
            addToSyncQueue({ action: 'ADD_DISCIPULO', payload }).then(() => updateQueueLength());
          });
        });
      }
    }
  };

  const updateDiscipulo = (id: string, discipulo: Partial<Discipulo>) => {
    setDiscipulos(prev => prev.map(d => d.id === id ? { ...d, ...discipulo } : d));

    if (isSupabaseConfigured()) {
      const payload = { ...discipulo, id };
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        import('@/modules/pwa/db').then(({ addToSyncQueue }) => {
          addToSyncQueue({ action: 'UPDATE_DISCIPULO', payload }).then(() => updateQueueLength());
        });
      } else {
        const updateParams: any = {};
        if (discipulo.userId !== undefined) updateParams.user_id = discipulo.userId;
        if (discipulo.leaderId !== undefined) updateParams.leader_id = discipulo.leaderId;
        if (discipulo.status !== undefined) updateParams.status = discipulo.status;

        supabase.from('discipulos').update(updateParams).eq('id', id).then(({ error }: any) => {
          if (error) throw error;
        }).catch((err: any) => {
          console.warn('Error updating discipulo, queueing...', err);
          import('@/modules/pwa/db').then(({ addToSyncQueue }) => {
            addToSyncQueue({ action: 'UPDATE_DISCIPULO', payload }).then(() => updateQueueLength());
          });
        });
      }
    }
  };

  const deleteDiscipulo = (id: string) => {
    setDiscipulos(prev => prev.filter(d => d.id !== id));

    if (isSupabaseConfigured()) {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        import('@/modules/pwa/db').then(({ addToSyncQueue }) => {
          addToSyncQueue({ action: 'DELETE_DISCIPULO', payload: { id } }).then(() => updateQueueLength());
        });
      } else {
        supabase.from('discipulos').delete().eq('id', id).then(({ error }: any) => {
          if (error) throw error;
        }).catch((err: any) => {
          console.warn('Error deleting discipulo, queueing...', err);
          import('@/modules/pwa/db').then(({ addToSyncQueue }) => {
            addToSyncQueue({ action: 'DELETE_DISCIPULO', payload: { id } }).then(() => updateQueueLength());
          });
        });
      }
    }
  };

  const addEvento = (evento: Omit<Evento, 'id'>) => {
    const newId = generateId();
    setEventos(prev => [...prev, { ...evento, id: newId }]);
    addAuditLog('Criação de Evento', 'Eventos', `Evento "${evento.name}" criado.`);

    if (isSupabaseConfigured()) {
      const payload = { ...evento, id: newId };
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        import('@/modules/pwa/db').then(({ addToSyncQueue }) => {
          addToSyncQueue({ action: 'ADD_EVENTO', payload }).then(() => updateQueueLength());
        });
      } else {
        supabase.from('events').insert([{
          id: newId,
          title: evento.name,
          name: evento.name,
          location: evento.location,
          date: evento.date,
          fee: evento.fee,
          status: evento.status,
          capacity_filled: evento.capacity.filled,
          capacity_total: evento.capacity.total,
          image: evento.image,
          type: evento.type,
          description: evento.description
        }]).then(({ error }: any) => {
          if (error) throw error;
        }).catch((err: any) => {
          console.warn('Error inserting event, queueing...', err);
          import('@/modules/pwa/db').then(({ addToSyncQueue }) => {
            addToSyncQueue({ action: 'ADD_EVENTO', payload }).then(() => updateQueueLength());
          });
        });
      }
    }
  };

  const updateEvento = (id: string, evento: Partial<Evento>) => {
    setEventos(prev => prev.map(e => e.id === id ? { ...e, ...evento } : e));

    if (isSupabaseConfigured()) {
      const payload = { ...evento, id };
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        import('@/modules/pwa/db').then(({ addToSyncQueue }) => {
          addToSyncQueue({ action: 'UPDATE_EVENTO', payload }).then(() => updateQueueLength());
        });
      } else {
        const updateParams: any = {};
        if (evento.name !== undefined) {
          updateParams.title = evento.name;
          updateParams.name = evento.name;
        }
        if (evento.location !== undefined) updateParams.location = evento.location;
        if (evento.date !== undefined) updateParams.date = evento.date;
        if (evento.fee !== undefined) updateParams.fee = evento.fee;
        if (evento.status !== undefined) updateParams.status = evento.status;
        if (evento.capacity?.filled !== undefined) updateParams.capacity_filled = evento.capacity.filled;
        if (evento.capacity?.total !== undefined) updateParams.capacity_total = evento.capacity.total;
        if (evento.image !== undefined) updateParams.image = evento.image;
        if (evento.type !== undefined) updateParams.type = evento.type;
        if (evento.description !== undefined) updateParams.description = evento.description;

        supabase.from('events').update(updateParams).eq('id', id).then(({ error }: any) => {
          if (error) throw error;
        }).catch((err: any) => {
          console.warn('Error updating event, queueing...', err);
          import('@/modules/pwa/db').then(({ addToSyncQueue }) => {
            addToSyncQueue({ action: 'UPDATE_EVENTO', payload }).then(() => updateQueueLength());
          });
        });
      }
    }
  };

  const deleteEvento = (id: string) => {
    setEventos(prev => prev.filter(e => e.id !== id));

    if (isSupabaseConfigured()) {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        import('@/modules/pwa/db').then(({ addToSyncQueue }) => {
          addToSyncQueue({ action: 'DELETE_EVENTO', payload: { id } }).then(() => updateQueueLength());
        });
      } else {
        supabase.from('events').delete().eq('id', id).then(({ error }: any) => {
          if (error) throw error;
        }).catch((err: any) => {
          console.warn('Error deleting event, queueing...', err);
          import('@/modules/pwa/db').then(({ addToSyncQueue }) => {
            addToSyncQueue({ action: 'DELETE_EVENTO', payload: { id } }).then(() => updateQueueLength());
          });
        });
      }
    }
  };

  const addInscricao = (inscricao: Omit<Inscricao, 'id'>) => {
    const newId = generateId();
    setInscricoes(prev => [...prev, { ...inscricao, id: newId }]);
    addAuditLog('Nova Inscrição', 'Pagamentos', `Participante registrado no evento ID ${inscricao.eventoId}. Status: ${inscricao.statusPagamento}.`);

    if (isSupabaseConfigured()) {
      const payload = { ...inscricao, id: newId };
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        import('@/modules/pwa/db').then(({ addToSyncQueue }) => {
          addToSyncQueue({ action: 'ADD_INSCRICAO', payload }).then(() => updateQueueLength());
        });
      } else {
        supabase.from('registrations').insert([{
          id: newId,
          event_id: inscricao.eventoId,
          user_id: inscricao.userId,
          status_pagamento: inscricao.statusPagamento,
          valor_pago: inscricao.valorPago
        }]).then(({ error }: any) => {
          if (error) throw error;
        }).catch((err: any) => {
          console.warn('Error inserting registration, queueing...', err);
          import('@/modules/pwa/db').then(({ addToSyncQueue }) => {
            addToSyncQueue({ action: 'ADD_INSCRICAO', payload }).then(() => updateQueueLength());
          });
        });
      }
    }
  };

  const updateInscricao = (id: string, inscricao: Partial<Inscricao>) => {
    setInscricoes(prev => prev.map(i => i.id === id ? { ...i, ...inscricao } : i));

    if (isSupabaseConfigured()) {
      const payload = { ...inscricao, id };
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        import('@/modules/pwa/db').then(({ addToSyncQueue }) => {
          addToSyncQueue({ action: 'UPDATE_INSCRICAO', payload }).then(() => updateQueueLength());
        });
      } else {
        const updateParams: any = {};
        if (inscricao.eventoId !== undefined) updateParams.event_id = inscricao.eventoId;
        if (inscricao.userId !== undefined) updateParams.user_id = inscricao.userId;
        if (inscricao.statusPagamento !== undefined) updateParams.status_pagamento = inscricao.statusPagamento;
        if (inscricao.valorPago !== undefined) updateParams.valor_pago = inscricao.valorPago;

        supabase.from('registrations').update(updateParams).eq('id', id).then(({ error }: any) => {
          if (error) throw error;
        }).catch((err: any) => {
          console.warn('Error updating registration, queueing...', err);
          import('@/modules/pwa/db').then(({ addToSyncQueue }) => {
            addToSyncQueue({ action: 'UPDATE_INSCRICAO', payload }).then(() => updateQueueLength());
          });
        });
      }
    }
  };

  const deleteInscricao = (id: string) => {
    setInscricoes(prev => prev.filter(i => i.id !== id));

    if (isSupabaseConfigured()) {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        import('@/modules/pwa/db').then(({ addToSyncQueue }) => {
          addToSyncQueue({ action: 'DELETE_INSCRICAO', payload: { id } }).then(() => updateQueueLength());
        });
      } else {
        supabase.from('registrations').delete().eq('id', id).then(({ error }: any) => {
          if (error) throw error;
        }).catch((err: any) => {
          console.warn('Error deleting registration, queueing...', err);
          import('@/modules/pwa/db').then(({ addToSyncQueue }) => {
            addToSyncQueue({ action: 'DELETE_INSCRICAO', payload: { id } }).then(() => updateQueueLength());
          });
        });
      }
    }
  };

  const addMessage = (msg: Omit<Message, 'id' | 'timestamp' | 'read'> & { id?: string }) => {
    const finalId = msg.id || generateId();
    const timestamp = new Date().toISOString();
    setMessages(prev => [...prev, { ...msg, id: finalId, timestamp, read: false }]);

    if (isSupabaseConfigured()) {
      const payload = { ...msg, id: finalId, timestamp, read: false };
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        import('@/modules/pwa/db').then(({ addToSyncQueue }) => {
          addToSyncQueue({ action: 'ADD_MESSAGE', payload }).then(() => updateQueueLength());
        });
      } else {
        supabase.from('messages').insert([{
          id: finalId,
          sender_id: msg.senderId,
          receiver_id: msg.receiverId,
          content: msg.content,
          timestamp,
          read: false,
          type: msg.type,
          file_url: msg.fileUrl
        }]).then(({ error }: any) => {
          if (error) {
            console.warn('Error inserting message to Supabase, queueing offline...', error);
            import('@/modules/pwa/db').then(({ addToSyncQueue }) => {
              addToSyncQueue({ action: 'ADD_MESSAGE', payload }).then(() => updateQueueLength());
            }).catch(e => console.warn('PWA module dynamic import failed', e));
          }
        }).catch((err: any) => {
          console.warn('Network error inserting message, queueing offline...', err);
          import('@/modules/pwa/db').then(({ addToSyncQueue }) => {
            addToSyncQueue({ action: 'ADD_MESSAGE', payload }).then(() => updateQueueLength());
          }).catch(e => console.warn('PWA module dynamic import failed', e));
        });
      }
    }
    return finalId;
  };

  const markMessagesAsRead = (senderId: string, receiverId: string) => {
    setMessages(prev => {
      let hasChanges = false;
      const next = prev.map(m => {
        if (m.senderId === senderId && m.receiverId === receiverId && !m.read) {
          hasChanges = true;
          return { ...m, read: true };
        }
        return m;
      });
      return hasChanges ? next : prev;
    });

    if (isSupabaseConfigured()) {
      const payload = { senderId, receiverId };
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        import('@/modules/pwa/db').then(({ addToSyncQueue }) => {
          addToSyncQueue({ action: 'MARK_MESSAGES_READ', payload }).then(() => updateQueueLength());
        });
      } else {
        supabase.from('messages')
          .update({ read: true })
          .eq('sender_id', senderId)
          .eq('receiver_id', receiverId)
          .then(({ error }: any) => {
            if (error) throw error;
          }).catch((err: any) => {
            console.warn('Error reading messages, queueing...', err);
            import('@/modules/pwa/db').then(({ addToSyncQueue }) => {
              addToSyncQueue({ action: 'MARK_MESSAGES_READ', payload }).then(() => updateQueueLength());
            });
          });
      }
    }
  };

  const addRole = (role: Omit<Role, 'id'> & { id?: string }) => {
    const newId = role.id || role.name.toLowerCase().replace(/[^a-z0-9]/g, '_');
    const newRole: Role = { ...role, id: newId };
    setRoles(prev => [...prev, newRole]);
    if (isSupabaseConfigured()) {
      supabase.from('roles').insert([{ id: newId, name: role.name, description: role.description }])
        .then(({ error }: any) => { if (error) console.error('Error insert role:', error); })
        .catch((err: any) => { console.warn('Failed to insert role (offline or error):', err); });
    }
  };

  const updateRolePermissionsState = async (roleId: string, permissionId: string, granted: boolean) => {
    if (granted) {
      setRolePermissions(prev => {
        if (prev.some(rp => rp.roleId === roleId && rp.permissionId === permissionId)) return prev;
        return [...prev, { roleId, permissionId }];
      });
      if (isSupabaseConfigured()) {
        try {
          await supabase.from('role_permissions').insert([{ role_id: roleId, permission_id: permissionId }]);
        } catch (e) {
          console.error('Error adding role permission:', e);
        }
      }
    } else {
      setRolePermissions(prev => prev.filter(rp => !(rp.roleId === roleId && rp.permissionId === permissionId)));
      if (isSupabaseConfigured()) {
        try {
          await supabase.from('role_permissions').delete().eq('role_id', roleId).eq('permission_id', permissionId);
        } catch (e) {
          console.error('Error deleting role permission:', e);
        }
      }
    }
    addAuditLog('Alteração de Permissões', 'Hierarquias e Papéis', `Papel "${roleId}" teve a permissão "${permissionId}" ${granted ? 'concedida' : 'revogada'}.`);
  };

  const updateUserRoleState = async (userId: string, roleId: string) => {
    setUserRoles(prev => {
      const filtered = prev.filter(ur => ur.userId !== userId);
      return [...filtered, { userId, roleId }];
    });

    if (isSupabaseConfigured()) {
      try {
        await supabase.from('user_roles').delete().eq('user_id', userId);
        await supabase.from('user_roles').insert([{ user_id: userId, role_id: roleId }]);
      } catch (e) {
        console.error('Error setting user role:', e);
      }
    }
    addAuditLog('Alteração de Cargo', 'Hierarquias e Papéis', `Usuário ID "${userId}" recebeu o cargo "${roleId}".`);
  };

  const addAuditLog = async (action: string, module: string, details: string, status: string = 'SUCESSO') => {
    const userDisplay = currentUser ? `${currentUser.name} (${currentUser.email})` : 'Visitante Anônimo';
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
    const newEntry = {
      id: `LOG-RE-${Math.floor(100000 + Math.random() * 900000)}`,
      timestamp,
      user: currentUser?.name || 'Sistema',
      role: currentUser?.profile || 'N/A',
      action,
      module,
      details,
      status,
      ip: '127.0.0.1'
    };

    // 1. Post to local state cache
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem('tdc_audit_logs');
        const existing = stored ? JSON.parse(stored) : [];
        localStorage.setItem('tdc_audit_logs', JSON.stringify([newEntry, ...existing].slice(0, 100)));
      } catch (e) {
        console.warn('Failed to save log to localStorage', e);
      }
    }

    // 2. Insert to Supabase audit_logs table if configured!
    if (isSupabaseConfigured()) {
      try {
        await supabase.from('audit_logs').insert([{
          user_identity: userDisplay,
          action,
          module,
          details,
          status,
          ip: '127.0.0.1'
        }]);
      } catch (err) {
        console.error('Error inserting audit log to database:', err);
      }
    }
  };

  const hasPermission = (module: string, action: string): boolean => {
    if (!currentUser) return false;

    // Direct super admin check via userRoles or profile fallback
    const activeRoles = userRoles.filter(ur => ur.userId === currentUser.id);
    
    // If no explicit user role, fallback to mapping from profile
    if (activeRoles.length === 0) {
      const profileRoleMap: Record<string, string> = {
        'PASTOR': 'super_admin',
        'ADMINISTRADOR': 'admin',
        'LIDER': 'lider_ministerial',
        'DISCIPULO': 'colaborador',
        'MEMBRO': 'membro'
      };
      const fallbackRole = profileRoleMap[currentUser.profile] || 'membro';
      if (fallbackRole === 'super_admin') return true;
      const permId = `${module}:${action}`;
      return rolePermissions.some(rp => rp.roleId === fallbackRole && rp.permissionId === permId);
    }

    if (activeRoles.some(ur => ur.roleId === 'super_admin')) {
      return true;
    }

    const permId = `${module}:${action}`;
    return activeRoles.some(ur => 
      rolePermissions.some(rp => rp.roleId === ur.roleId && rp.permissionId === permId)
    );
  };

  // Colaborador operations
  const addColaborador = (colab: Omit<Colaborador, 'id' | 'createdAt'>) => {
    const newId = generateId();
    const createdAt = new Date().toISOString().split('T')[0];
    const newCol: Colaborador = { ...colab, id: newId, createdAt };
    setColaboradores(prev => [...prev, newCol]);

    if (isSupabaseConfigured()) {
      supabase.from('colaboradores').insert([{
        id: newId,
        nome: colab.nome,
        email: colab.email,
        telefone: colab.telefone || null,
        funcao: colab.funcao || null,
        ministerio: colab.ministerio || null,
        status: colab.status
      }]).then(({ error }: any) => {
        if (error) console.error('Error insert colaborador:', error);
      }).catch((err: any) => {
        console.warn('Failed to insert colaborador (offline or error):', err);
      });
    }
  };

  const updateColaborador = (id: string, colab: Partial<Colaborador>) => {
    setColaboradores(prev => prev.map(c => c.id === id ? { ...c, ...colab } : c));

    if (isSupabaseConfigured()) {
      const updateParams: any = {};
      if (colab.nome !== undefined) updateParams.nome = colab.nome;
      if (colab.email !== undefined) updateParams.email = colab.email;
      if (colab.telefone !== undefined) updateParams.telefone = colab.telefone || null;
      if (colab.funcao !== undefined) updateParams.funcao = colab.funcao || null;
      if (colab.ministerio !== undefined) updateParams.ministerio = colab.ministerio || null;
      if (colab.status !== undefined) updateParams.status = colab.status;

      supabase.from('colaboradores').update(updateParams).eq('id', id).then(({ error }: any) => {
        if (error) console.error('Error update colaborador:', error);
      }).catch((err: any) => {
        console.warn('Failed to update colaborador (offline or error):', err);
      });
    }
  };

  const deleteColaborador = (id: string) => {
    setColaboradores(prev => prev.filter(c => c.id !== id));

    if (isSupabaseConfigured()) {
      supabase.from('colaboradores').delete().eq('id', id).then(({ error }: any) => {
        if (error) console.error('Error delete colaborador:', error);
      }).catch((err: any) => {
        console.warn('Failed to delete colaborador (offline or error):', err);
      });
    }
  };

  return (
    <AppContext.Provider value={{ 
      users: filteredUsers, 
      descendencias: filteredDescendencias, 
      lideres: filteredLideres, 
      celulas: filteredCelulas, 
      discipulos: filteredDiscipulos, 
      eventos, 
      inscricoes: filteredInscricoes, 
      messages,
      roles, permissions, rolePermissions, userRoles, colaboradores,
      addUser, updateUser, deleteUser,
      addDescendencia, updateDescendencia, deleteDescendencia,
      addLider, updateLider, deleteLider,
      addCelula, updateCelula, deleteCelula,
      addDiscipulo, updateDiscipulo, deleteDiscipulo,
      addEvento, updateEvento, deleteEvento,
      addInscricao, updateInscricao, deleteInscricao,
      addMessage, markMessagesAsRead,
      addRole, updateRolePermissionsState, updateUserRoleState, hasPermission, addAuditLog,
      addColaborador, updateColaborador, deleteColaborador,
      currentUser, authLoading, signOut, setCurrentUser,
      syncing, offlineQueueLength, syncQueueWithSupabase
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
}
