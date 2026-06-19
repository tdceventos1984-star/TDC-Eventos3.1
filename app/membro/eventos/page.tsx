'use client';

import { useAppContext, Evento } from "@/contexts/AppContext";
import { Calendar, MapPin, Ticket, Clock, Search, Filter, ChevronDown } from "lucide-react";
import { useState, useMemo } from "react";
import { motion } from "motion/react";
import { isEventExpired } from "./dateUtils";

export default function MembroEventos() {
  const { currentUser, eventos, inscricoes, addInscricao } = useAppContext();
  const myUserId = currentUser?.id || '4'; // João Silva
  
  const [selectedEvent, setSelectedEvent] = useState<Evento | null>(null);

  const eventosDisponiveis = eventos.filter(e => e.status !== 'FECHADO');
  const myInscricoes = inscricoes.filter(i => i.userId === myUserId);

  // Search, Filter, Sort State
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'livre' | 'pago'>('all');
  const [sortBy, setSortBy] = useState<'dateAsc' | 'dateDesc' | 'nameAsc' | 'nameDesc' | 'priceAsc' | 'priceDesc'>('dateAsc');
  const [showFilters, setShowFilters] = useState(false);

  const parsedFee = (feeStr: string) => {
    if (!feeStr || feeStr.toLowerCase() === 'gratuito') return 0;
    return parseFloat(feeStr.replace('R$', '').replace('.', '').replace(',', '.')) || 0;
  };

  const filteredAndSortedEvents = useMemo(() => {
    let result = [...eventosDisponiveis];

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

    // Sort
    result.sort((a, b) => {
      switch (sortBy) {
        case 'dateAsc':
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
  }, [eventosDisponiveis, searchTerm, filterType, sortBy]);

  const handleInscrever = (evento: Evento) => {
    // Check if event is expired
    if (isEventExpired(evento.date)) {
      alert("Inscrições encerradas: Este evento já venceu!");
      return;
    }

    // Check if already subscribed
    if (myInscricoes.some(i => i.eventoId === evento.id)) {
      alert("Você já está inscrito neste evento!");
      return;
    }

    const valor = evento.type === 'pago' ? parseFloat(evento.fee.replace('R$ ', '').replace('.', '').replace(',', '.')) || 0 : 0;
    const status = evento.type === 'pago' ? 'PENDENTE' : 'ISENTO';

    addInscricao({
      eventoId: evento.id,
      userId: myUserId,
      statusPagamento: status,
      valorPago: valor
    });

    alert(evento.type === 'pago' ? "Inscrição iniciada. Efetue o pagamento." : "Inscrição confirmada com sucesso!");
    setSelectedEvent(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-headline text-white">Eventos</h1>
        <p className="text-sm text-on-surface-variant mt-1">Encontre e inscreva-se nos próximos eventos da igreja.</p>
      </div>

      <div className="bg-surface-container border border-white/5 rounded-xl p-4 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="w-5 h-5 text-on-surface-variant absolute left-3 top-3" />
            <input 
              type="text" 
              placeholder="Pesquisar eventos..." 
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
          <div className="grid grid-cols-1 gap-4 mt-4 pt-4 border-t border-white/5">
            <div>
              <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-2">Tipo de Evento</label>
              <div className="flex gap-2">
                <button onClick={() => setFilterType('all')} className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${filterType === 'all' ? 'bg-primary text-on-primary' : 'bg-surface text-on-surface-variant border border-white/10'}`}>Todos</button>
                <button onClick={() => setFilterType('livre')} className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${filterType === 'livre' ? 'bg-primary text-on-primary' : 'bg-surface text-on-surface-variant border border-white/10'}`}>Gratuito</button>
                <button onClick={() => setFilterType('pago')} className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${filterType === 'pago' ? 'bg-primary text-on-primary' : 'bg-surface text-on-surface-variant border border-white/10'}`}>Pago</button>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredAndSortedEvents.map(evento => {
          const isSubscribed = myInscricoes.some(i => i.eventoId === evento.id);
          const isExpired = isEventExpired(evento.date);
          
          return (
            <div key={evento.id} className="bg-surface-container border border-white/5 rounded-2xl overflow-hidden hover:border-primary/50 transition-colors group">
              <div className="h-40 bg-white/10 relative">
                 <img src={evento.image} alt={evento.name} className="absolute inset-0 w-full h-full object-cover" />
                 <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold text-white uppercase tracking-wider border border-white/10">
                   {evento.type}
                 </div>
                 {isSubscribed && (
                   <div className="absolute top-3 right-3 bg-green-500 text-white px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider shadow-lg">
                     Inscrito
                   </div>
                 )}
                 {!isSubscribed && isExpired && (
                   <div className="absolute top-3 right-3 bg-red-600 text-white px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider shadow-lg">
                     Evento Vencido
                   </div>
                 )}
              </div>
              <div className="p-5 space-y-4">
                <div>
                  <h3 className="font-bold text-lg text-white group-hover:text-primary transition-colors">{evento.name}</h3>
                  <p className="text-sm text-on-surface-variant line-clamp-2 mt-1">{evento.description}</p>
                </div>
                <div className="space-y-2 text-sm text-on-surface-variant">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-primary" />
                    <span className={isExpired ? 'text-red-400 font-semibold' : ''}>
                      {evento.date} {isExpired && '(Vencido)'}
                    </span>
                  </div>

                  {evento.location && (
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-primary" />
                      <span>{evento.location}</span>
                    </div>
                  )}
                  {evento.type === 'pago' && (
                    <div className="flex items-center gap-2 font-bold text-white">
                      <Ticket className="w-4 h-4 text-primary" />
                      <span>{evento.fee}</span>
                    </div>
                  )}
                </div>
                
                <button 
                  onClick={() => setSelectedEvent(evento)}
                  disabled={isSubscribed || isExpired}
                  className={`w-full py-2.5 rounded-lg font-bold text-sm transition-colors ${
                    isSubscribed 
                      ? 'bg-surface border border-white/10 text-on-surface-variant cursor-not-allowed' 
                      : isExpired
                        ? 'bg-red-500/10 border border-red-500/20 text-red-400 cursor-not-allowed opacity-60'
                        : 'bg-primary text-on-primary hover:bg-primary/90'
                  }`}
                >
                  {isSubscribed ? 'Já Inscrito' : isExpired ? 'Evento Vencido' : (evento.type === 'pago' ? 'Comprar Ingresso' : 'Confirmar Presença')}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal Inscrição */}
      {selectedEvent && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-surface border border-white/10 p-6 rounded-2xl w-full max-w-md"
          >
            <h2 className="text-xl font-bold font-headline text-white mb-2">Confirmar Inscrição</h2>
            <p className="text-sm text-on-surface-variant mb-6">
               Deseja confirmar sua inscrição em <strong className="text-white">{selectedEvent.name}</strong>?
            </p>
            
            {selectedEvent.type === 'pago' && (
              <div className="bg-surface-container border border-white/5 rounded-xl p-4 mb-6">
                 <div className="text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-1">Valor do Ingresso</div>
                 <div className="text-2xl font-mono font-bold text-primary">{selectedEvent.fee}</div>
                 <p className="text-xs text-on-surface-variant mt-2">Você será redirecionado para o pagamento após a confirmação.</p>
              </div>
            )}

            <div className="flex gap-3">
              <button 
                onClick={() => setSelectedEvent(null)}
                className="flex-1 py-2.5 bg-surface-container border border-white/10 text-white rounded-lg font-bold text-sm hover:bg-white/5 transition-colors"
              >
                Cancelar
              </button>
              <button 
                onClick={() => handleInscrever(selectedEvent)}
                className="flex-1 py-2.5 bg-primary text-on-primary rounded-lg font-bold text-sm hover:bg-primary/90 transition-colors"
              >
                Confirmar
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  )
}
