'use client';

import React, { useState, useMemo } from 'react';
import { 
  Calendar, 
  MapPin, 
  Users, 
  DollarSign, 
  Clock,
  Plus,
  CreditCard,
  QrCode,
  CheckCircle,
  AlertTriangle,
  Trash2,
  Copy,
  Check,
  UploadCloud,
  Lock,
  Ticket,
  Banknote,
  Landmark,
  Smartphone,
  Search,
  Filter,
  ArrowUpDown,
  ChevronDown
} from 'lucide-react';
import { useConfirm } from '@/hooks/useConfirm';
import { Modal } from '@/components/Modal';
import { useAppContext } from '@/contexts/AppContext';
import { z } from "zod";

const eventSchema = z.object({
  name: z.string().trim().min(3, "O nome do evento deve ter pelo menos 3 caracteres."),
  date: z.string().trim().min(1, "A data do evento é obrigatória."),
  location: z.string().trim().min(5, "O local do evento deve ter pelo menos 5 caracteres."),
  fee: z.string().optional(),
  capacity: z.string().trim().refine(val => {
    const num = parseInt(val, 10);
    return !isNaN(num) && num >= 1;
  }, { message: "O limite de vagas deve ser um número inteiro maior ou igual a 1." }),
  description: z.string().trim().min(10, "A descrição do evento deve ter pelo menos 10 caracteres."),
});

export default function EventosPage() {
  const { eventos, inscricoes, users, lideres, descendencias, celulas, addEvento, deleteEvento, addInscricao } = useAppContext();
  const { confirm, ConfirmationDialog } = useConfirm();

  // Payment Modal State
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<any>(null);
  const [copied, setCopied] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'pix' | 'credito' | 'debito' | 'transferencia'>('pix');

  // Create Event Modal State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [acessoTipo, setAcessoTipo] = useState<'livre' | 'pago'>('livre');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  // New Event State
  const [newEvent, setNewEvent] = useState({
    name: '',
    date: '',
    location: '',
    fee: '',
    capacity: '',
    description: ''
  });

  const [participantForm, setParticipantForm] = useState({
    nome: '',
    documento: '',
    whatsapp: '',
    email: ''
  });

  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      if (urlParams.get('create') === 'true') {
        setIsCreateModalOpen(true);
        const newUrl = window.location.pathname;
        window.history.replaceState({}, '', newUrl);
      }
    }
  }, []);

  // Search, Filter, Sort State
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'livre' | 'pago'>('all');
  const [filterStatus, setFilterStatus] = useState<'all' | 'ABERTO' | 'FECHADO' | 'BREVE'>('all');
  const [sortBy, setSortBy] = useState<'dateAsc' | 'dateDesc' | 'nameAsc' | 'nameDesc' | 'priceAsc' | 'priceDesc'>('dateAsc');
  const [showFilters, setShowFilters] = useState(false);

  const parsedFee = (feeStr: string) => {
    if (!feeStr || feeStr.toLowerCase() === 'gratuito') return 0;
    return parseFloat(feeStr.replace('R$', '').replace('.', '').replace(',', '.')) || 0;
  };

  const filteredAndSortedEvents = useMemo(() => {
    let result = [...eventos];

    // Search
    if (searchTerm) {
      const lowerQuery = searchTerm.toLowerCase();
      result = result.filter(e => 
        e.name.toLowerCase().includes(lowerQuery) || 
        e.location.toLowerCase().includes(lowerQuery) ||
        (e.description && e.description.toLowerCase().includes(lowerQuery))
      );
    }

    // Filters
    if (filterType !== 'all') {
      result = result.filter(e => e.type === filterType);
    }
    if (filterStatus !== 'all') {
      result = result.filter(e => e.status === filterStatus);
    }

    // Sort
    result.sort((a, b) => {
      switch (sortBy) {
        case 'dateAsc':
          // Simplified date sort (assuming DD-MM MMM, YYYY or similar basic formats)
          return new Date(a.date).getTime() - new Date(b.date).getTime();
        case 'dateDesc':
          return new Date(b.date).getTime() - new Date(a.date).getTime();
        case 'nameAsc':
          return a.name.localeCompare(b.name);
        case 'nameDesc':
          return b.name.localeCompare(a.name);
        case 'priceAsc':
          return parsedFee(a.fee) - parsedFee(b.fee);
        case 'priceDesc':
          return parsedFee(b.fee) - parsedFee(a.fee);
        default:
          return 0;
      }
    });

    return result;
  }, [eventos, searchTerm, filterType, filterStatus, sortBy]);

  const handleOpenPaymentModal = (event: any) => {
    setSelectedEvent(event);
    const currentUser = users.find(u => u.id === '5'); // Assuming user 5 is the logged in user
    if (currentUser) {
      setParticipantForm({
        nome: currentUser.name || '',
        documento: currentUser.document || '',
        whatsapp: currentUser.phone || '',
        email: currentUser.email || ''
      });
    }
    setIsPaymentModalOpen(true);
  };

  const handleConfirmPresence = (event: any) => {
    // Add default user context here (e.g. Maria Souza/User 5)
    addInscricao({
      eventoId: event.id,
      userId: '5',
      statusPagamento: 'ISENTO',
      valorPago: 0
    });
    alert(`Presença confirmada para o evento ${event.name}!`);
  };

  const handleCopyPix = () => {
    navigator.clipboard.writeText('00020126440014br.gov.bcb.pix...').then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handeCreateEvent = (e: React.FormEvent) => {
    e.preventDefault();
    setFieldErrors({});

    const result = eventSchema.safeParse(newEvent);
    if (!result.success) {
      const errors: Record<string, string> = {};
      result.error.issues.forEach(issue => {
        const path = issue.path[0] as string;
        errors[path] = issue.message;
      });
      if (acessoTipo === 'pago' && !newEvent.fee.trim()) {
        errors['fee'] = "O valor do ingresso é obrigatório para eventos pagos.";
      }
      setFieldErrors(errors);
      return;
    }

    addEvento({
      name: newEvent.name,
      location: newEvent.location,
      date: newEvent.date,
      fee: acessoTipo === 'pago' ? `R$ ${newEvent.fee}` : 'Gratuito',
      status: 'ABERTO',
      capacity: { filled: 0, total: parseInt(newEvent.capacity) || 100 },
      image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&auto=format&fit=crop&q=60',
      type: acessoTipo,
      description: newEvent.description
    });
    setNewEvent({ name: '', date: '', location: '', fee: '', capacity: '', description: '' });
    setFieldErrors({});
    setIsCreateModalOpen(false);
  };

  const handleOpenCreateModal = () => {
    setNewEvent({ name: '', date: '', location: '', fee: '', capacity: '', description: '' });
    setFieldErrors({});
    setIsCreateModalOpen(true);
  };

  const processPayment = () => {
    addInscricao({
      eventoId: selectedEvent.id,
      userId: '5',
      statusPagamento: paymentMethod === 'pix' || paymentMethod === 'transferencia' ? 'PENDENTE' : 'COMPLETO',
      valorPago: parseFloat(selectedEvent.fee.replace('R$', '').replace(',', '.'))
    });
    alert('Processo concluído com sucesso!');
    setIsPaymentModalOpen(false);
  };

  const handleDelete = async (id: string, name: string) => {
    const isConfirmed = await confirm({
      title: 'Excluir Evento',
      message: `Tem certeza que deseja excluir o evento ${name}? Esta ação não pode ser desfeita.`,
      confirmLabel: 'Sim, excluir'
    });
    if (isConfirmed) {
      deleteEvento(id);
    }
  };

  // Helper function to build participant list dynamically
  const buildParticipantList = () => {
    return inscricoes.map(insc => {
      const user = users.find(u => u.id === insc.userId);
      const evento = eventos.find(e => e.id === insc.eventoId);
      
      let liderName = 'Sem Líder';
      let descName = 'Sem Descendência';
      
      if (user?.leaderId) {
        const userLeader = lideres.find(l => l.userId === user.leaderId);
        const lUser = users.find(u => u.id === user?.leaderId);
        if (lUser) liderName = lUser.name;
        
        if (userLeader?.descendenciaId) {
          const desc = descendencias.find(d => d.id === userLeader.descendenciaId);
          if (desc) descName = desc.name;
        }
      }

      return {
        id: insc.id,
        cpf: user?.document || 'N/A',
        nome: user?.name || 'Desconhecido',
        zap: user?.phone || 'N/A',
        email: user?.email || 'N/A',
        lider: liderName,
        desc: descName,
        evento: evento?.name || 'Evento Removido',
        status: insc.statusPagamento
      };
    });
  };

  const participantsList = buildParticipantList();
  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto w-full">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <div className="flex items-center gap-2 text-sm text-on-surface-variant mb-2">
            <span>Gerenciamento</span>
            <span>/</span>
            <span className="text-primary font-medium">EventosPremium</span>
          </div>
          <h1 className="text-3xl font-bold font-headline mb-2 text-primary">Administração de Eventos</h1>
          <p className="text-on-surface-variant">Lista premium de eventos e conferências.</p>
        </div>
        <button onClick={handleOpenCreateModal} className="bg-primary text-on-primary font-medium px-6 py-2.5 rounded-lg flex items-center gap-2 hover:bg-primary/90 transition-colors shadow-[0_0_15px_rgba(248,183,0,0.3)]">
          <Plus className="w-5 h-5" />
          Criar Evento
        </button>
      </div>

      <div className="bg-surface-container border border-white/5 rounded-xl p-4 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="w-5 h-5 text-on-surface-variant absolute left-3 top-3" />
            <input 
              type="text" 
              placeholder="Pesquisar por nome, local ou descrição..." 
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full bg-surface border border-white/10 rounded-lg pl-10 pr-4 py-2.5 text-white focus:outline-none focus:border-primary text-sm"
            />
          </div>
          <div className="flex gap-2">
            <button 
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg font-bold text-sm transition-colors border ${showFilters ? 'bg-primary/10 border-primary/30 text-primary' : 'bg-surface border-white/10 text-white hover:bg-white/5'}`}
            >
              <Filter className="w-4 h-4" />
              Filtros
            </button>
            <div className="relative">
              <select 
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="appearance-none bg-surface border border-white/10 text-white rounded-lg px-4 py-2.5 pr-10 font-bold text-sm focus:outline-none focus:border-primary cursor-pointer h-full"
              >
                <option value="dateAsc">Mais Próximos</option>
                <option value="dateDesc">Mais Distantes</option>
                <option value="nameAsc">Nome (A-Z)</option>
                <option value="nameDesc">Nome (Z-A)</option>
                <option value="priceAsc">Menor Preço</option>
                <option value="priceDesc">Maior Preço</option>
              </select>
              <ChevronDown className="w-4 h-4 text-on-surface-variant absolute right-3 top-3 pointer-events-none" />
            </div>
          </div>
        </div>

        {showFilters && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 pt-4 border-t border-white/5">
            <div>
              <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-2">Tipo de Evento</label>
              <div className="flex gap-2">
                <button onClick={() => setFilterType('all')} className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${filterType === 'all' ? 'bg-primary text-on-primary' : 'bg-surface text-on-surface-variant border border-white/10'}`}>Todos</button>
                <button onClick={() => setFilterType('livre')} className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${filterType === 'livre' ? 'bg-primary text-on-primary' : 'bg-surface text-on-surface-variant border border-white/10'}`}>Gratuito</button>
                <button onClick={() => setFilterType('pago')} className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${filterType === 'pago' ? 'bg-primary text-on-primary' : 'bg-surface text-on-surface-variant border border-white/10'}`}>Pago</button>
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-2">Status</label>
              <div className="flex flex-wrap gap-2">
                <button onClick={() => setFilterStatus('all')} className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${filterStatus === 'all' ? 'bg-primary text-on-primary' : 'bg-surface text-on-surface-variant border border-white/10'}`}>Todos</button>
                <button onClick={() => setFilterStatus('ABERTO')} className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${filterStatus === 'ABERTO' ? 'bg-green-500 text-white' : 'bg-surface text-on-surface-variant border border-white/10'}`}>Abertos</button>
                <button onClick={() => setFilterStatus('FECHADO')} className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${filterStatus === 'FECHADO' ? 'bg-error text-white' : 'bg-surface text-on-surface-variant border border-white/10'}`}>Fechados</button>
                <button onClick={() => setFilterStatus('BREVE')} className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${filterStatus === 'BREVE' ? 'bg-orange-500 text-white' : 'bg-surface text-on-surface-variant border border-white/10'}`}>Em Breve</button>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
        {filteredAndSortedEvents.map(event => (
          <div key={event.id} className="bg-surface-container border border-white/5 rounded-xl overflow-hidden group hover:border-primary/50 transition-colors relative">
            {/* Deleção */}
            <button 
              onClick={() => handleDelete(event.id, event.name)}
              className="absolute top-4 right-4 z-10 w-8 h-8 rounded-lg bg-black/50 text-white flex items-center justify-center hover:bg-error transition-colors backdrop-blur-sm"
              title="Excluir Evento"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            {/* Banner */}
            <div className="h-48 relative overflow-hidden">
               <img src={event.image} alt={event.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
               <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
               <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end">
                  <h2 className="text-2xl font-bold text-white font-headline drop-shadow-md">{event.name}</h2>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                    event.status === 'ABERTO' ? 'bg-green-500 text-white' : 
                    event.status === 'FECHADO' ? 'bg-error text-white' : 'bg-orange-500 text-white'
                  }`}>
                    {event.status}
                  </span>
               </div>
            </div>
            
            {/* Corpo do Card */}
            <div className="p-5">
               <div className="grid grid-cols-2 gap-4 mb-6">
                 <div className="flex items-center gap-2 text-sm text-on-surface-variant">
                   <Calendar className="w-4 h-4 text-primary" />
                   {event.date}
                 </div>
                 <div className="flex items-center gap-2 text-sm text-on-surface-variant">
                   <MapPin className="w-4 h-4 text-primary" />
                   {event.location}
                 </div>
                 <div className="flex items-center gap-2 text-sm text-on-surface-variant">
                   <DollarSign className="w-4 h-4 text-green-400" />
                   <span className="font-bold text-white">{event.fee}</span>
                 </div>
                 <div className="flex items-center gap-2 text-sm text-on-surface-variant">
                   <Users className="w-4 h-4 text-blue-400" />
                   <span>{event.capacity.total - event.capacity.filled} vagas</span>
                 </div>
               </div>

               <button 
                 onClick={() => {
                   if (event.type === 'pago') {
                     handleOpenPaymentModal(event);
                   } else {
                     handleConfirmPresence(event);
                   }
                 }}
                 className="w-full bg-primary text-on-primary font-bold py-3 rounded-lg hover:bg-primary/90 transition-colors uppercase tracking-wider text-sm shadow-md mt-4"
               >
                 {event.type === 'livre' ? 'CONFIRMAR PRESENÇA' : 'ACESSO PAGO'}
               </button>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-12 mb-6">
        <h2 className="text-2xl font-bold font-headline text-white mb-2">Cadastro de Participantes</h2>
        <p className="text-on-surface-variant text-sm mb-6">Lista geral consolidada de inscrições para todos os eventos.</p>
        
        <div className="bg-surface-container border border-white/5 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[1000px]">
              <thead>
                <tr className="border-b border-white/5 text-[10px] uppercase tracking-widest text-on-surface-variant font-bold bg-white/[0.02]">
                  <th className="p-4">RG/CPF/RNM</th>
                  <th className="p-4">Nome</th>
                  <th className="p-4">WhatsApp</th>
                  <th className="p-4">Email</th>
                  <th className="p-4">Líder</th>
                  <th className="p-4">Descendência</th>
                  <th className="p-4">Evento</th>
                  <th className="p-4 text-right">Status do Pagamento</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-sm">
                {participantsList.map((part, i) => (
                  <tr key={i} className="hover:bg-white/[0.02] transition-colors group">
                    <td className="p-4 font-mono text-[11px] text-on-surface-variant">{part.cpf}</td>
                    <td className="p-4 font-bold text-white flex items-center gap-2">
                       <div className="w-6 h-6 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold text-[10px]">{part.nome[0]}</div>
                       {part.nome}
                    </td>
                    <td className="p-4 text-green-400 font-mono text-[11px]">{part.zap}</td>
                    <td className="p-4 text-on-surface-variant text-xs">{part.email}</td>
                    <td className="p-4">
                      <span className="px-2 py-1 bg-white/5 border border-white/10 rounded-md text-[10px] uppercase font-bold text-white">
                        {part.lider}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className="px-2 py-1 bg-primary/10 border border-primary/20 rounded-md text-[10px] font-bold tracking-widest uppercase text-primary">
                        {part.desc}
                      </span>
                    </td>
                    <td className="p-4 text-xs font-bold text-on-surface-variant">{part.evento}</td>
                    <td className="p-4 text-right">
                       <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                         part.status === 'COMPLETO' ? 'border-green-500/30 text-green-400 bg-green-500/10' : 
                         part.status === 'PENDENTE' ? 'border-error/30 text-error bg-error/10' : 
                         part.status === 'ISENTO' ? 'border-blue-500/30 text-blue-400 bg-blue-500/10' : 'border-orange-500/30 text-orange-400 bg-orange-500/10'
                       }`}>
                         {part.status}
                       </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      <ConfirmationDialog />

      {/* Modal Criar Evento */}
      <Modal isOpen={isCreateModalOpen} onClose={() => { setIsCreateModalOpen(false); setFieldErrors({}); }} hideHeader>
        <div className="mb-6">
          <p className="text-[10px] font-bold text-primary tracking-widest uppercase mb-2">Premium Experience</p>
          <h2 className="text-2xl font-bold text-white mb-2 font-headline">Criar Novo Evento</h2>
          <p className="text-sm text-on-surface-variant">Preencha os detalhes abaixo para configurar seu evento exclusivo.</p>
        </div>

        <form onSubmit={handeCreateEvent} className="space-y-5 pb-4">
          {/* Banner Upload */}
          <div className="relative h-32 rounded-xl border-2 border-dashed border-white/20 bg-black/40 flex flex-col items-center justify-center cursor-pointer hover:border-primary/50 transition-colors overflow-hidden">
             <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&auto=format&fit=crop&q=60')] opacity-20 bg-cover bg-center"></div>
             <UploadCloud className="w-8 h-8 text-primary mb-2 relative z-10" />
             <span className="text-white text-sm font-medium relative z-10">Banner do Evento</span>
             <span className="text-xs text-on-surface-variant relative z-10">Recomendado: 1200x600px (Máx. 5MB)</span>
          </div>

          <div>
            <label className="block text-sm font-medium text-on-surface-variant mb-1">Nome do Evento</label>
            <input 
              type="text" 
              value={newEvent.name}
              onChange={e => {
                setNewEvent({ ...newEvent, name: e.target.value });
                if (fieldErrors.name) setFieldErrors(prev => { const n = {...prev}; delete n.name; return n; });
              }}
              className="w-full bg-surface border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-primary" 
              placeholder="Ex: Gala de Inverno 2024" 
            />
            {fieldErrors.name && (
              <p className="text-xs text-error font-mono mt-1" id="err-event-name">{fieldErrors.name}</p>
            )}
          </div>
          
          <div>
            <label className="block text-sm font-medium text-on-surface-variant mb-1">Data</label>
            <div className="relative">
              <input 
                type="text" 
                value={newEvent.date}
                onChange={e => {
                  setNewEvent({ ...newEvent, date: e.target.value });
                  if (fieldErrors.date) setFieldErrors(prev => { const n = {...prev}; delete n.date; return n; });
                }}
                className="w-full bg-surface border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-primary" 
                placeholder="mm/dd/yyyy, --:-- --" 
              />
              <Calendar className="w-4 h-4 text-on-surface-variant absolute right-4 top-3.5" />
            </div>
            {fieldErrors.date && (
              <p className="text-xs text-error font-mono mt-1" id="err-event-date">{fieldErrors.date}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-on-surface-variant mb-2">Tipo de Acesso</label>
            <div className="grid grid-cols-2 gap-3">
              <div 
                onClick={() => setAcessoTipo('livre')}
                className={`cursor-pointer rounded-xl border p-4 flex flex-col items-center justify-center gap-2 transition-colors ${acessoTipo === 'livre' ? 'border-primary bg-primary/5' : 'border-white/10 bg-surface'}`}
              >
                 <Lock className={`w-5 h-5 ${acessoTipo === 'livre' ? 'text-primary' : 'text-on-surface-variant'}`} />
                 <span className={`font-bold text-sm ${acessoTipo === 'livre' ? 'text-primary' : 'text-white'}`}>Acesso Livre</span>
                 <span className="text-[10px] text-on-surface-variant">Evento gratuito</span>
              </div>
              <div 
                onClick={() => setAcessoTipo('pago')}
                className={`cursor-pointer rounded-xl border p-4 flex flex-col items-center justify-center gap-2 transition-colors ${acessoTipo === 'pago' ? 'border-primary bg-primary/5' : 'border-white/10 bg-surface'}`}
              >
                 <Ticket className={`w-5 h-5 ${acessoTipo === 'pago' ? 'text-primary' : 'text-on-surface-variant'}`} />
                 <span className={`font-bold text-sm ${acessoTipo === 'pago' ? 'text-primary' : 'text-white'}`}>Acesso Pago</span>
                 <span className="text-[10px] text-on-surface-variant">Venda de ingressos</span>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-on-surface-variant mb-1">Local do Evento</label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-on-surface-variant absolute left-4 top-3.5" />
              <input 
                type="text" 
                value={newEvent.location}
                onChange={e => {
                  setNewEvent({ ...newEvent, location: e.target.value });
                  if (fieldErrors.location) setFieldErrors(prev => { const n = {...prev}; delete n.location; return n; });
                }}
                className="w-full bg-surface border border-white/10 rounded-lg pl-10 pr-4 py-3 text-white focus:outline-none focus:border-primary" 
                placeholder="Endereço completo ou Nome do local" 
              />
            </div>
            {fieldErrors.location && (
              <p className="text-xs text-error font-mono mt-1" id="err-event-loc">{fieldErrors.location}</p>
            )}
          </div>

          {acessoTipo === 'pago' && (
            <div>
              <label className="block text-sm font-medium text-on-surface-variant mb-1">Valor do Ingresso (R$)</label>
              <div className="relative">
                <span className="absolute left-4 top-3.5 text-on-surface-variant text-sm font-medium">R$</span>
                <input 
                  type="text" 
                  value={newEvent.fee}
                  onChange={e => {
                    setNewEvent({ ...newEvent, fee: e.target.value });
                    if (fieldErrors.fee) setFieldErrors(prev => { const n = {...prev}; delete n.fee; return n; });
                  }}
                  className="w-full bg-surface border border-white/10 rounded-lg pl-10 pr-4 py-3 text-white focus:outline-none focus:border-primary" 
                  placeholder="0.00" 
                />
              </div>
              {fieldErrors.fee && (
                <p className="text-xs text-error font-mono mt-1" id="err-event-fee">{fieldErrors.fee}</p>
              )}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-on-surface-variant mb-1">Limite de Vagas</label>
            <input 
              type="number" 
              value={newEvent.capacity}
              onChange={e => {
                setNewEvent({ ...newEvent, capacity: e.target.value });
                if (fieldErrors.capacity) setFieldErrors(prev => { const n = {...prev}; delete n.capacity; return n; });
              }}
              className="w-full bg-surface border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-primary" 
              placeholder="Ex: 250" 
            />
            {fieldErrors.capacity && (
              <p className="text-xs text-error font-mono mt-1" id="err-event-cap">{fieldErrors.capacity}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-on-surface-variant mb-1">Descrição</label>
            <textarea 
              value={newEvent.description}
              onChange={e => {
                setNewEvent({ ...newEvent, description: e.target.value });
                if (fieldErrors.description) setFieldErrors(prev => { const n = {...prev}; delete n.description; return n; });
              }}
              className="w-full bg-surface border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-primary h-24 resize-none" 
              placeholder="Descreva os diferenciais e a programação do seu evento..."
            ></textarea>
            {fieldErrors.description && (
              <p className="text-xs text-error font-mono mt-1" id="err-event-desc">{fieldErrors.description}</p>
            )}
          </div>

          <div className="pt-2 flex flex-col gap-3">
            <button type="submit" className="w-full bg-[#cca01d] text-[#1a1a1a] font-bold py-3.5 mx-auto rounded-lg hover:bg-[#d8a91f] transition-colors uppercase tracking-wider text-sm flex items-center justify-center gap-2">
              <CheckCircle className="w-4 h-4" /> CRIAR EVENTO
            </button>
            <button type="button" onClick={() => { setIsCreateModalOpen(false); setFieldErrors({}); }} className="w-full bg-transparent border border-white/10 text-white font-medium py-3.5 mx-auto rounded-lg hover:bg-white/5 transition-colors text-sm">
              Voltar
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal Pagamento */}
      <Modal isOpen={isPaymentModalOpen} onClose={() => setIsPaymentModalOpen(false)} title="Pagamento: Acesso Pago">
        {selectedEvent && (
          <div className="space-y-6">
            <div className="bg-primary/10 border border-primary/20 rounded-xl p-4 text-center">
               <h3 className="text-xl font-bold font-headline mb-1 text-white">{selectedEvent.name}</h3>
               <div className="flex justify-center gap-4 text-xs text-on-surface-variant font-medium mt-2">
                 <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> {selectedEvent.date}</span>
                 <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {selectedEvent.location}</span>
               </div>
               <p className="text-primary text-2xl font-bold mt-4">{selectedEvent.fee}</p>
            </div>

            {/* Dados do Participante */}
            <div className="space-y-3">
               <h4 className="text-xs font-bold font-mono tracking-widest uppercase text-on-surface-variant">Dados do Participante</h4>
               <div className="space-y-2.5">
                 <input type="text" value={participantForm.nome} onChange={e => setParticipantForm({...participantForm, nome: e.target.value})} placeholder="Nome Completo" className="w-full bg-surface border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary text-sm" />
                 <input type="text" value={participantForm.documento} onChange={e => setParticipantForm({...participantForm, documento: e.target.value})} placeholder="RG/CPF/RNM" className="w-full bg-surface border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary text-sm" />
                 <div className="grid grid-cols-2 gap-2.5">
                    <input type="text" value={participantForm.whatsapp} onChange={e => setParticipantForm({...participantForm, whatsapp: e.target.value})} placeholder="WhatsApp" className="w-full bg-surface border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary text-sm" />
                    <input type="email" value={participantForm.email} onChange={e => setParticipantForm({...participantForm, email: e.target.value})} placeholder="E-mail" className="w-full bg-surface border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary text-sm" />
                 </div>
               </div>
            </div>
            
            {/* Formas de Pagamento */}
            <div className="space-y-3">
               <h4 className="text-xs font-bold font-mono tracking-widest uppercase text-on-surface-variant">Forma de Pagamento</h4>
               <div className="grid grid-cols-2 gap-2">
                 <button onClick={() => setPaymentMethod('pix')} className={`p-2 border rounded-lg flex items-center justify-center gap-2 text-xs font-bold transition-colors ${paymentMethod === 'pix' ? 'border-primary bg-primary/10 text-primary' : 'border-white/10 text-on-surface-variant hover:bg-white/5'}`}>
                   <QrCode className="w-4 h-4" /> PIX
                 </button>
                 <button onClick={() => setPaymentMethod('credito')} className={`p-2 border rounded-lg flex items-center justify-center gap-2 text-xs font-bold transition-colors ${paymentMethod === 'credito' ? 'border-primary bg-primary/10 text-primary' : 'border-white/10 text-on-surface-variant hover:bg-white/5'}`}>
                   <CreditCard className="w-4 h-4" /> Crédito
                 </button>
                 <button onClick={() => setPaymentMethod('debito')} className={`p-2 border rounded-lg flex items-center justify-center gap-2 text-xs font-bold transition-colors ${paymentMethod === 'debito' ? 'border-primary bg-primary/10 text-primary' : 'border-white/10 text-on-surface-variant hover:bg-white/5'}`}>
                   <Smartphone className="w-4 h-4" /> Débito
                 </button>
                 <button onClick={() => setPaymentMethod('transferencia')} className={`p-2 border rounded-lg flex items-center justify-center gap-2 text-xs font-bold transition-colors ${paymentMethod === 'transferencia' ? 'border-primary bg-primary/10 text-primary' : 'border-white/10 text-on-surface-variant hover:bg-white/5'}`}>
                   <Landmark className="w-4 h-4" /> Transf.
                 </button>
               </div>

               {paymentMethod === 'pix' && (
                  <div className="bg-surface border border-white/5 rounded-2xl p-6 flex flex-col items-center justify-center mt-4">
                    <div className="w-40 h-40 bg-white rounded-xl p-2 mb-4">
                      {/* Mock QR Code */}
                      <img src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=00020126420014br.gov.bcb.pix...${selectedEvent.id}`} alt="QR Code PIX" className="w-full h-full object-contain" />
                    </div>
                    <p className="text-xs text-on-surface-variant mb-3 font-mono">Escaneie o QR Code com o app do seu banco</p>
                    
                    <div className="w-full flex items-center justify-between bg-black/20 border border-white/10 rounded-lg p-3">
                       <span className="font-mono text-xs text-on-surface-variant truncate mr-2">00020126440014br.gov.bcb.pix...</span>
                       <button 
                        onClick={handleCopyPix}
                        className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary hover:text-primary/80 transition-colors shrink-0"
                       >
                         {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                         {copied ? 'Copiado' : 'Copiar'}
                       </button>
                    </div>
                  </div>
               )}

               {(paymentMethod === 'credito' || paymentMethod === 'debito') && (
                  <div className="bg-surface border border-white/5 rounded-xl p-4 mt-4 space-y-3">
                    <input type="text" placeholder="Nome no Cartão" className="w-full bg-black/20 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-primary text-sm" />
                    <input type="text" placeholder="Número do Cartão" className="w-full bg-black/20 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-primary text-sm" />
                    <div className="grid grid-cols-2 gap-3">
                       <input type="text" placeholder="MM/AA" className="w-full bg-black/20 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-primary text-sm" />
                       <input type="text" placeholder="CVC" className="w-full bg-black/20 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-primary text-sm" />
                    </div>
                    {paymentMethod === 'credito' && (
                       <select className="w-full bg-black/20 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-primary text-sm appearance-none">
                          <option value="1">1x de {selectedEvent.fee} sem juros</option>
                          <option value="2">2x de R$ ${(parseFloat(selectedEvent.fee.replace('R$', '').replace(',','.'))/2).toFixed(2).replace('.',',')} sem juros</option>
                          <option value="3">3x de R$ ${(parseFloat(selectedEvent.fee.replace('R$', '').replace(',','.'))/3).toFixed(2).replace('.',',')} sem juros</option>
                       </select>
                    )}
                  </div>
               )}

               {paymentMethod === 'transferencia' && (
                  <div className="bg-surface border border-white/5 rounded-xl p-4 mt-4 space-y-2 text-sm text-on-surface-variant font-mono">
                     <p className="text-white font-bold mb-2">Dados Bancários - Conta Igreja</p>
                     <p>Banco: <span className="text-white">033 - Santander</span></p>
                     <p>Agência: <span className="text-white">1234</span></p>
                     <p>Conta Corrente: <span className="text-white">123456-7</span></p>
                     <p>CNPJ: <span className="text-white">00.000.000/0001-00</span></p>
                     <p className="mt-4 text-xs">Por favor, envie o comprovante de transferência para nosso WhatsApp após a realização do pagamento para conciliação bancária.</p>
                  </div>
               )}
            </div>

            <button onClick={processPayment} className="w-full bg-primary text-on-primary font-bold py-3.5 rounded-lg hover:bg-primary/90 transition-colors uppercase tracking-wider text-sm flex items-center justify-center gap-2">
              <CheckCircle className="w-4 h-4" /> {paymentMethod === 'pix' ? 'CONFIRMAR COMPRA PIX' : paymentMethod === 'transferencia' ? 'CONFIRMAR TRANSFERÊNCIA' : 'INICIAR PAGAMENTO'}
            </button>
          </div>
        )}
      </Modal>

    </div>
  );
}
