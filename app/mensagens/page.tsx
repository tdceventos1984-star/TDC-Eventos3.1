'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAppContext, User, Message } from '@/contexts/AppContext';
import { Search, Send, Image as ImageIcon, Paperclip, MoreVertical, Phone, Video, Info, User as UserIcon, Check, CheckCheck, ShieldAlert, Terminal, Activity, Download } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function MensagensPage() {
  const router = useRouter();
  const { users, messages, addMessage, markMessagesAsRead, hasPermission } = useAppContext();

  useEffect(() => {
    if (hasPermission && !hasPermission('mensagens', 'visualizar')) {
      router.push('/');
    }
  }, [hasPermission, router]);
  
  // Using user 5 (Maria) or 1 (Pastor) or 2 (Líder) as current user for logic
  // Let's assume current user is the Administrator/Pastor for this view, or user 4.
  // Actually, let's allow a "mock login switch" or just hardcode as user 2 (Geraldo - Leader)
  const [currentUserId, setCurrentUserId] = useState('2');
  
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [messageText, setMessageText] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [messageSearchTerm, setMessageSearchTerm] = useState('');
  const [showMessageSearch, setShowMessageSearch] = useState(false);

  // Socket, Polling & Sound Effects Real-time State
  const [socketConnected, setSocketConnected] = useState(false);
  const [activePoll, setActivePoll] = useState(true);
  const [typingUsers, setTypingUsers] = useState<Record<string, boolean>>({});

  // Chat Delivery/Audit Logs states
  const [showAuditPanel, setShowAuditPanel] = useState(false);
  const [messageDeliveryStatus, setMessageDeliveryStatus] = useState<Record<string, 'enviado' | 'entregue' | 'lido'>>({});
  const [auditLogs, setAuditLogs] = useState<any[]>(() => {
    return [
      {
        id: 'AUDIT-10023',
        timestamp: new Date(Date.now() - 3000).toLocaleTimeString('pt-BR', { hour12: false }) + '.102',
        type: 'CONEXAO',
        message: 'Serviço de Auditoria escutando em porta TCP segura.'
      },
      {
        id: 'AUDIT-88492',
        timestamp: new Date(Date.now() - 2500).toLocaleTimeString('pt-BR', { hour12: false }) + '.293',
        type: 'SOCKET',
        message: 'Tentando conexão WebSocket segura com ws.churchcloud.tdc/chat...'
      },
      {
        id: 'AUDIT-99201',
        timestamp: new Date(Date.now() - 1000).toLocaleTimeString('pt-BR', { hour12: false }) + '.988',
        type: 'SOCKET',
        message: 'Handshake de Socket Real-time estabelecido. Conexão LIVE.'
      }
    ];
  });

  const currentUser = users.find(u => u.id === currentUserId);
  const selectedUser = users.find(u => u.id === selectedUserId);

  const myConversations = users.filter(u => u.id !== currentUserId).map(user => {
    const userMessages = messages.filter(m => 
      (m.senderId === currentUserId && m.receiverId === user.id) ||
      (m.receiverId === currentUserId && m.senderId === user.id)
    );
    const lastMessage = userMessages.slice(-1)[0];
    const unreadCount = userMessages.filter(m => m.receiverId === currentUserId && !m.read).length;
    
    return {
      user,
      lastMessage,
      unreadCount,
    };
  }).filter(c => c.lastMessage || c.user.profile === 'LIDER' || c.user.profile === 'PASTOR'); // Show people with history or VIPs

  // Sort by last message date
  myConversations.sort((a, b) => {
    const timeA = a.lastMessage ? new Date(a.lastMessage.timestamp).getTime() : 0;
    const timeB = b.lastMessage ? new Date(b.lastMessage.timestamp).getTime() : 0;
    return timeB - timeA;
  });

  const filteredConversations = myConversations.filter(c => {
    const term = searchTerm.toLowerCase().trim();
    const nameMatch = c.user.name.toLowerCase().includes(term);
    const contentMatch = c.lastMessage ? c.lastMessage.content.toLowerCase().includes(term) : false;
    return nameMatch || contentMatch;
  });

  const currentChatMessages = messages.filter(m => 
    (m.senderId === currentUserId && m.receiverId === selectedUserId) ||
    (m.receiverId === currentUserId && m.senderId === selectedUserId)
  );

  const filteredChatMessages = currentChatMessages.filter(msg => {
    if (!messageSearchTerm.trim()) return true;
    return msg.content.toLowerCase().includes(messageSearchTerm.toLowerCase().trim());
  });

  // Audit log registry helper
  const addAuditLog = (type: string, message: string) => {
    const timeStr = new Date().toLocaleTimeString('pt-BR', { hour12: false }) + '.' + String(new Date().getMilliseconds()).padStart(3, '0');
    const newLog = {
      id: `AUDIT-${Math.floor(Math.random() * 90000 + 10000)}`,
      timestamp: timeStr,
      type,
      message
    };
    setAuditLogs(prev => [newLog, ...prev]);

    // Also update our localStorage general audit log if desired to tie into logs page!
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem('tdc_audit_logs');
        const existing = stored ? JSON.parse(stored) : [];
        const systemLogEntry = {
          id: newLog.id,
          timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
          user: users.find(u => u.id === currentUserId)?.name || 'Geraldo Martins',
          role: users.find(u => u.id === currentUserId)?.profile || 'LIDER',
          action: 'Audit de Conversa',
          module: 'Chat Realtime',
          details: `${type}: ${message}`,
          status: 'SUCESSO',
          ip: '192.168.1.102'
        };
        localStorage.setItem('tdc_audit_logs', JSON.stringify([systemLogEntry, ...existing].slice(0, 50)));
      } catch (e) {
        console.error(e);
      }
    }
  };
  
  const handleExportLogs = () => {
    const logHeader = `==================================================\n` +
                      ` TDC EVENTOS G12 - CHAT REAL-TIME AUDIT LOGS\n` +
                      ` DATA EXPORTACAO: ${new Date().toLocaleString('pt-BR')}\n` +
                      `==================================================\n\n`;
    
    const logContent = auditLogs
      .map(log => `[${log.timestamp}] [${log.type}] ID: ${log.id}\n Mensagem: ${log.message}`)
      .join('\n\n--------------------------------------------------\n\n');
      
    const fullLog = logHeader + logContent;
    const blob = new Blob([fullLog], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `chat-audit-log-${new Date().toISOString().slice(0, 10)}.log`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Sync state delivery from messages loaded or changed
  useEffect(() => {
    setMessageDeliveryStatus(prev => {
      const updated = { ...prev };
      let changed = false;
      messages.forEach(m => {
        if (!updated[m.id]) {
          updated[m.id] = m.read ? 'lido' : 'entregue';
          changed = true;
        }
      });
      return changed ? updated : prev;
    });
  }, [messages]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [currentChatMessages.length, selectedUserId, typingUsers]);

  // Audio synthesizer chime for modern premium realtime messaging feel
  const playNotificationSound = () => {
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;
      const ctx = new AudioContextClass();
      
      const now = ctx.currentTime;
      
      // Tone 1: Pure chime
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(587.33, now); // D5
      osc1.frequency.exponentialRampToValueAtTime(880, now + 0.1); // A5
      
      gain1.gain.setValueAtTime(0.04, now);
      gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      
      osc1.connect(gain1);
      gain1.connect(ctx.destination);
      osc1.start(now);
      osc1.stop(now + 0.25);

      // Tone 2: Harmonious high note
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(880, now + 0.08); // A5
      osc2.frequency.exponentialRampToValueAtTime(1174.66, now + 0.2); // D6
      
      gain2.gain.setValueAtTime(0.04, now + 0.08);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      
      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.start(now + 0.08);
      osc2.stop(now + 0.35);
    } catch (e) {
      console.warn('Audio feedback blocked by browser autoplay policy / user permissions', e);
    }
  };

  // Simulated Web Socket layer connection state simulator
  useEffect(() => {
    setSocketConnected(false);
    addAuditLog('SOCKET', 'Pesquisando rotas de socket TCP disponíveis...');
    const connTimer = setTimeout(() => {
      setSocketConnected(true);
      addAuditLog('CONEXAO', 'Conexão gateway de sockets seguro TCP (Porta: 3000) ativa e autenticada.');
    }, 1500);
    return () => clearTimeout(connTimer);
  }, []);

  // High Frequency Polling & Background "Socket Server" payload updates simulator
  useEffect(() => {
    if (!socketConnected || !activePoll) return;

    const spontaneousPrompts = [
      {
        senderId: '1', // Pastor Principal
        contents: [
          "Geraldo, lembra de enviar o relatório de presença das células no painel administrativo.",
          "Olá líder! Como estão os preparativos para o Encontro com Deus?",
          "Parabéns pelo trabalho com a descendência RESILIÊNCIA, temos visto frutos!"
        ]
      },
      {
        senderId: '3', // Wallison Oliveira (Líder)
        contents: [
          "Líder, um participant quer levar um convidado novo na célula de sexta. Tudo bem?",
          "Paz do Senhor! Já temos a escala dos voluntários para o evento?",
          "Fui consolidar o João Silva hoje e ele está muito focado!"
        ]
      },
      {
        senderId: '4', // João Silva (Discípulo)
        contents: [
          "Líder, esqueci meu caderno de anotações na última célula, alguém achou?",
          "Pode me enviar a localização do encontro deste final de semana, por favor?",
          "Líder Geraldo, tem material para a lição de hoje?"
        ]
      },
      {
        senderId: '5', // Maria Souza (Membro)
        contents: [
          "Olá irmão Geraldo, a célula começa no mesmo horário habitual de hoje?",
          "Muito abençoada a palavra de ontem no culto, guardei no coração!",
          "Tem algum material que eu possa estudar para me preparar para a liderança de célula?"
        ]
      }
    ];

    const generateSpontaneousMessage = () => {
      const eligibleUsers = spontaneousPrompts.filter(p => p.senderId !== currentUserId);
      if (eligibleUsers.length === 0) return;

      const randomUserObj = eligibleUsers[Math.floor(Math.random() * eligibleUsers.length)];
      const randomContent = randomUserObj.contents[Math.floor(Math.random() * randomUserObj.contents.length)];

      const alreadyHas = messages.some(m => m.content === randomContent);
      if (alreadyHas) return;

      // Simulate a user "typing" on socket layer before sending message
      setTypingUsers(prev => ({ ...prev, [randomUserObj.senderId]: true }));
      const senderName = users.find(u => u.id === randomUserObj.senderId)?.name || 'Remetente';
      addAuditLog('SOCKET', `${senderName} começou a digitar via WebSockets.`);

      setTimeout(() => {
        const msgId = addMessage({
          senderId: randomUserObj.senderId,
          receiverId: currentUserId,
          content: randomContent,
          type: 'TEXT'
        });
        setTypingUsers(prev => ({ ...prev, [randomUserObj.senderId]: false }));
        // Play tone
        playNotificationSound();
        addAuditLog('CONFIRMACAO', `Pacote recebido de ${senderName}. ID msg: ${msgId}. Status do payload: ENTREGUE.`);
      }, 2000);
    };

    // High frequency check interval (every 14 seconds check for organic activity)
    const pollInterval = setInterval(() => {
      if (Math.random() < 0.4) {
        generateSpontaneousMessage();
      }
    }, 14000);

    return () => clearInterval(pollInterval);
  }, [socketConnected, activePoll, currentUserId, messages, addMessage]);

  // Handle Mark Messages as read dynamically
  useEffect(() => {
    if (selectedUserId) {
      markMessagesAsRead(selectedUserId, currentUserId);
      // Mark opposing chat messages as read simulating they read it when we switch
      const readTimer = setTimeout(() => {
        markMessagesAsRead(currentUserId, selectedUserId);
      }, 1000);
      return () => clearTimeout(readTimer);
    }
  }, [selectedUserId, currentUserId, messages, markMessagesAsRead]);

  // Reset message search when switching chats
  useEffect(() => {
    setMessageSearchTerm('');
    setShowMessageSearch(false);
  }, [selectedUserId]);

  // Simulate incoming replies that include Typing Status indicators and Read Confirmation
  const simulateReply = (recipientId: string, userMessage: string, userMsgId: string) => {
    const lowerMessage = userMessage.toLowerCase();
    let reply = "Paz do Senhor! Entendido. Que Deus abençoe! Amém.";

    if (recipientId === '1') { // Pastor Principal
      if (lowerMessage.includes('célula') || lowerMessage.includes('celula')) {
        reply = "Muito bom! Continue cuidando bem de cada vida. Vou orar pela sua célula.";
      } else if (lowerMessage.includes('relatório') || lowerMessage.includes('relatorio')) {
        reply = "Excelente Geraldo, vou aguardar o envio para revisar com a equipe distrital.";
      } else if (lowerMessage.includes('oi') || lowerMessage.includes('olá') || lowerMessage.includes('ola') || lowerMessage.includes('tudo bem')) {
        reply = "Olá Geraldo, tudo ótimo por aqui! Como posso te ajudar hoje?";
      } else {
        reply = "Perfeito, meu irmão. Vamos nos falando e alinhando os próximos passos.";
      }
    } else if (recipientId === '3') { // Wallison (Líder)
      if (lowerMessage.includes('célula') || lowerMessage.includes('celula')) {
        reply = "Perfeito líder Geraldo! Nossa célula está crescendo muito, glória a Deus.";
      } else if (lowerMessage.includes('escala') || lowerMessage.includes('louvor')) {
        reply = "Já estou montando ela aqui e te passo sem falta até o final do dia!";
      } else if (lowerMessage.includes('joão') || lowerMessage.includes('joao')) {
        reply = "Com certeza, o João é um discípulo excelente e com muito potencial de liderança.";
      } else {
        reply = "Com certeza! Estarei de acordo com suas orientações, líder Geraldo.";
      }
    } else if (recipientId === '4') { // João Silva (Discípulo)
      if (lowerMessage.includes('caderno') || lowerMessage.includes('célula') || lowerMessage.includes('celula')) {
        reply = "Ah, perfeito! Se alguém achar me avise. Obrigado, líder!";
      } else if (lowerMessage.includes('evento') || lowerMessage.includes('local') || lowerMessage.includes('pagar') || lowerMessage.includes('encontro')) {
        reply = "Entendido, líder! Vou fazer isso hoje mesmo. Obrigado pelas informações.";
      } else {
        reply = "Entendido, líder Geraldo. Muito obrigado pela atenção e pelo discipulado!";
      }
    } else if (recipientId === '5') { // Maria Souza (Membro)
      if (lowerMessage.includes('célula') || lowerMessage.includes('horas') || lowerMessage.includes('hoje')) {
        reply = "Amém! Estarei lá com certeza, vou convidar uma amiga também!";
      } else if (lowerMessage.includes('liderança') || lowerMessage.includes('líder') || lowerMessage.includes('lider')) {
        reply = "Nossa, que bênção! Quero muito aprender e servir à igreja nessa visão.";
      } else {
        reply = "Muito obrigada, irmão Geraldo! Deus te abençoe ricamente.";
      }
    }

    // Read Receipt: After 1.2s, simulated user reads our message (checks turn blue)
    setTimeout(() => {
      markMessagesAsRead(currentUserId, recipientId);
      setMessageDeliveryStatus(prev => ({ ...prev, [userMsgId]: 'lido' }));
      const recName = users.find(u => u.id === recipientId)?.name || 'Destinatário';
      addAuditLog('LEITURA', `Confirmação de recebimento e leitura obtida de ${recName} para a msg ${userMsgId}. Status: LIDO.`);
    }, 1200);

    // Typing: After 2.5s, typing indicator starts
    setTimeout(() => {
      setTypingUsers(prev => ({ ...prev, [recipientId]: true }));
      const recName = users.find(u => u.id === recipientId)?.name || 'Destinatário';
      addAuditLog('SOCKET', `${recName} começou a digitar resposta...`);
    }, 2500);

    // Delivery: After 5s, typing indicator stops, reply message is submitted and sound plays
    setTimeout(() => {
      const replyMsgId = addMessage({
        senderId: recipientId,
        receiverId: currentUserId,
        content: reply,
        type: 'TEXT'
      });
      setTypingUsers(prev => ({ ...prev, [recipientId]: false }));
      playNotificationSound();
      const recName = users.find(u => u.id === recipientId)?.name || 'Destinatário';
      addAuditLog('CONFIRMACAO', `Resposta de ${recName} recebida via WebSocket de entrada (ID: ${replyMsgId}).`);
    }, 5000);
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim() || !selectedUserId) return;

    const currentMsgText = messageText;
    const userMsgId = `m-${Date.now()}`;

    // Set immediate delivery status as 'enviado' (single check)
    setMessageDeliveryStatus(prev => ({ ...prev, [userMsgId]: 'enviado' }));

    addMessage({
      id: userMsgId,
      senderId: currentUserId,
      receiverId: selectedUserId,
      content: currentMsgText,
      type: 'TEXT'
    });

    addAuditLog('ENVIO', `Mensagem temporária enviada de ${currentUser?.name || 'Geraldo'}. ID: ${userMsgId}. Status: ENVIADO.`);
    setMessageText('');

    // Delivery confirmation: After 700ms, mark as 'entregue' (double checks)
    setTimeout(() => {
      setMessageDeliveryStatus(prev => {
        if (prev[userMsgId] === 'enviado') {
          addAuditLog('CONFIRMACAO', `Sockets do Servidor confirmaram entrega do pacote ${userMsgId} ao destino. Status: ENTREGUE.`);
          return { ...prev, [userMsgId]: 'entregue' };
        }
        return prev;
      });
    }, 700);

    // Trigger simulated reply queue (typing indicators & double check receipts)
    simulateReply(selectedUserId, currentMsgText, userMsgId);
  };

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'ONLINE': return 'bg-green-500';
      case 'AUSENTE': return 'bg-yellow-500';
      case 'OCUPADO': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <div className="flex h-[calc(100vh-6rem)] bg-surface text-white rounded-2xl overflow-hidden border border-white/5 mx-6">
      {/* Sidebar */}
      <div className="w-1/3 bg-background border-r border-white/5 flex flex-col min-w-[300px]">
        <div className="p-4 border-b border-white/5">
          <div className="flex items-center justify-between mb-4">
             <div className="flex items-center gap-3">
                <div className="relative">
                   <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center font-bold text-primary">
                     {currentUser?.name[0]}
                   </div>
                   <div className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-background ${getStatusColor(currentUser?.onlineStatus || 'OFFLINE')}`}></div>
                </div>
                <div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <h2 className="font-bold font-headline text-sm">{currentUser?.name}</h2>
                    {socketConnected ? (
                      <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[8px] font-sans font-medium bg-green-500/15 text-green-400 border border-green-500/20 shadow-sm shrink-0">
                        <span className="w-1 h-1 rounded-full bg-green-400 mr-1 animate-pulse"></span>
                        Socket TCP
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[8px] font-sans font-medium bg-yellow-400/15 text-yellow-400 border border-yellow-400/20 shadow-sm animate-pulse shrink-0">
                        Conectando...
                      </span>
                    )}
                  </div>
                  <select 
                    value={currentUserId} 
                    onChange={e => setCurrentUserId(e.target.value)}
                    className="text-xs bg-transparent text-on-surface-variant focus:outline-none cursor-pointer"
                  >
                    {users.map(u => (
                      <option key={u.id} value={u.id} className="bg-surface">Logar como: {u.name}</option>
                    ))}
                  </select>
                </div>
             </div>
             <div className="flex items-center gap-2 shrink-0">
               <button 
                 onClick={() => setActivePoll(!activePoll)}
                 title={activePoll ? "Pausar Simulador Realtime" : "Ativar Simulador Realtime"}
                 className={`text-[9px] px-2 py-0.5 rounded-full font-mono font-medium transition-all ${activePoll ? 'bg-primary/20 text-primary border border-primary/30 hover:bg-primary/35' : 'bg-white/10 text-on-surface-variant hover:bg-white/15'}`}
               >
                 {activePoll ? "LIVE" : "PAUSED"}
               </button>
               <button className="text-on-surface-variant hover:text-white transition-colors">
                  <MoreVertical className="w-5 h-5" />
               </button>
             </div>
          </div>
          <div className="relative">
            <Search className="w-4 h-4 text-on-surface-variant absolute left-3 top-3" />
            <input 
              type="text" 
              placeholder="Pesquisar conversas..." 
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full bg-surface-container border border-white/5 rounded-lg pl-9 pr-4 py-2 text-white focus:outline-none focus:border-primary text-sm transition-colors"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {filteredConversations.length > 0 ? (
            filteredConversations.map(({ user, lastMessage, unreadCount }) => (
              <div 
                key={user.id}
                onClick={() => setSelectedUserId(user.id)}
                className={`p-4 flex items-center gap-3 cursor-pointer transition-colors border-b border-white/5 ${selectedUserId === user.id ? 'bg-primary/10 border-l-2 border-l-primary' : 'hover:bg-white/5 border-l-2 border-l-transparent'}`}
              >
                <div className="relative shrink-0">
                   {user.photo ? (
                     <img src={user.photo} alt={user.name} className="w-12 h-12 rounded-full object-cover" />
                   ) : (
                     <div className="w-12 h-12 rounded-full bg-surface-container flex items-center justify-center font-bold text-on-surface-variant">
                       {user.name[0]}
                     </div>
                   )}
                   <div className={`absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full border-2 border-background ${getStatusColor(user.onlineStatus)}`}></div>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-baseline mb-1">
                    <h3 className="font-bold text-sm truncate">{user.name}</h3>
                    {lastMessage && (
                      <span className="text-[10px] text-on-surface-variant shrink-0 ml-2">
                         {new Date(lastMessage.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    )}
                  </div>
                  <div className="flex justify-between items-center">
                    {typingUsers[user.id] ? (
                      <p className="text-xs text-primary font-bold animate-pulse">
                        Digitando...
                      </p>
                    ) : (
                      <p className={`text-xs truncate ${unreadCount > 0 ? 'text-white font-medium' : 'text-on-surface-variant'}`}>
                        {lastMessage ? lastMessage.content : 'Iniciar conversa'}
                      </p>
                    )}
                    {unreadCount > 0 && !typingUsers[user.id] && (
                      <span className="bg-primary text-on-primary text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[20px] text-center shrink-0 ml-2">
                        {unreadCount}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="p-8 text-center text-on-surface-variant text-sm font-mono">
              Nenhuma conversa encontrada
            </div>
          )}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex bg-surface overflow-hidden relative">
        <div className="flex-1 flex flex-col overflow-hidden">
          {selectedUser ? (
            <>
            {/* Header */}
            <div className="h-16 px-6 border-b border-white/5 flex items-center justify-between bg-surface-container-high shrink-0">
              <div className="flex items-center gap-3 cursor-pointer">
                <div className="relative">
                   {selectedUser.photo ? (
                     <img src={selectedUser.photo} alt={selectedUser.name} className="w-10 h-10 rounded-full object-cover" />
                   ) : (
                     <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center font-bold text-on-surface-variant">
                       {selectedUser.name[0]}
                     </div>
                   )}
                   <div className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-surface-container-high ${getStatusColor(selectedUser.onlineStatus)}`}></div>
                </div>
                <div>
                  <h3 className="font-bold text-white font-headline">{selectedUser.name}</h3>
                  <p className="text-xs text-on-surface-variant capitalize">{selectedUser.onlineStatus.toLowerCase()}</p>
                </div>
              </div>
              <div className="flex items-center gap-4 text-on-surface-variant">
                <button 
                  onClick={() => setShowAuditPanel(!showAuditPanel)}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-mono transition-all duration-200 ${
                    showAuditPanel 
                      ? 'bg-primary/25 border-primary/40 text-primary' 
                      : 'border-white/5 hover:border-white/10 hover:bg-white/5 hover:text-white'
                  }`}
                  title="Mostrar Logs de Auditoria em tempo real"
                >
                  <Terminal className="w-4 h-4" />
                  <span className="hidden sm:inline">Auditoria Live</span>
                </button>
                <div className="w-px h-5 bg-white/10"></div>
                <button 
                  onClick={() => {
                    setShowMessageSearch(!showMessageSearch);
                    if (showMessageSearch) {
                      setMessageSearchTerm('');
                    }
                  }} 
                  className={`p-1.5 rounded-lg transition-colors hover:text-white hover:bg-white/5 ${showMessageSearch ? 'text-primary bg-primary/10' : ''}`}
                  title="Pesquisar mensagens"
                >
                  <Search className="w-5 h-5" />
                </button>
                <Phone className="w-5 h-5 cursor-pointer hover:text-white transition-colors" />
                <Video className="w-5 h-5 cursor-pointer hover:text-white transition-colors" />
                <div className="w-px h-5 bg-white/10 mx-1"></div>
                <Info className="w-5 h-5 cursor-pointer hover:text-white transition-colors" />
              </div>
            </div>

            <AnimatePresence>
              {showMessageSearch && (
                <motion.div 
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="bg-surface-container border-b border-white/5 px-6 py-3 flex items-center justify-between gap-4 overflow-hidden shrink-0"
                >
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2" />
                    <input 
                      type="text" 
                      placeholder="Buscar termos nesta conversa..." 
                      value={messageSearchTerm}
                      onChange={e => setMessageSearchTerm(e.target.value)}
                      className="w-full bg-surface border border-white/10 rounded-lg pl-9 pr-16 py-1.5 text-sm text-white focus:outline-none focus:border-primary placeholder:text-on-surface-variant transition-all font-sans"
                      autoFocus
                    />
                    {messageSearchTerm && (
                      <button 
                        onClick={() => setMessageSearchTerm('')}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-primary hover:text-primary-light font-medium"
                      >
                        Limpar
                      </button>
                    )}
                  </div>
                  <button 
                    onClick={() => {
                      setShowMessageSearch(false);
                      setMessageSearchTerm('');
                    }}
                    className="text-xs text-on-surface-variant hover:text-white font-mono shrink-0 px-2 py-1 hover:bg-white/5 rounded-md"
                  >
                    Fechar
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-6 bg-[url('https://transparenttextures.com/patterns/cubes.png')] bg-white/[0.01]">
              <div className="space-y-6">
                <AnimatePresence initial={false}>
                  {filteredChatMessages.length > 0 ? (
                    filteredChatMessages.map((msg, i) => {
                      const isMe = msg.senderId === currentUserId;
                      const showAvatar = !isMe && (i === 0 || filteredChatMessages[i-1].senderId !== msg.senderId);

                      // Helper to highlight search term matches
                      const highlightText = (text: string, search: string) => {
                        if (!search.trim()) return text;
                        const parts = text.split(new RegExp(`(${search.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&')})`, 'gi'));
                        return (
                          <span>
                            {parts.map((part, index) => 
                              part.toLowerCase() === search.toLowerCase().trim() ? (
                                <mark key={index} className="bg-yellow-400 text-slate-900 rounded-sm font-medium px-0.5">
                                  {part}
                                </mark>
                              ) : (
                                part
                              )
                            )}
                          </span>
                        );
                      };

                      return (
                        <motion.div 
                          key={msg.id} 
                          className={`flex ${isMe ? 'justify-end' : 'justify-start'} items-end gap-2`}
                          initial={{ opacity: 0, y: 15, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, transition: { duration: 0.15 } }}
                          transition={{ type: "spring", stiffness: 350, damping: 25 }}
                          layout
                        >
                          {!isMe && (
                            <div className="w-8 h-8 shrink-0">
                              {showAvatar && (
                                selectedUser.photo ? (
                                   <img src={selectedUser.photo} alt="Avatar" className="w-full h-full rounded-full object-cover" />
                                 ) : (
                                   <div className="w-full h-full rounded-full bg-white/10 flex items-center justify-center font-bold text-xs text-on-surface-variant">
                                     {selectedUser.name[0]}
                                   </div>
                                 )
                              )}
                            </div>
                          )}
                          
                          <div className={`max-w-[70%] ${isMe ? 'bg-primary text-on-primary rounded-2xl rounded-tr-sm' : 'bg-surface-container border border-white/5 text-white rounded-2xl rounded-tl-sm'} px-4 py-3 shadow-md`}>
                            <p className="text-sm leading-relaxed">{highlightText(msg.content, messageSearchTerm)}</p>
                            <div className={`text-[10px] mt-1.5 flex items-center justify-end gap-1 ${isMe ? 'text-on-primary/70' : 'text-on-surface-variant'}`}>
                              <span>{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                              {isMe && (
                                <span className="inline-flex items-center shrink-0 ml-1">
                                  <AnimatePresence mode="wait">
                                    {(() => {
                                      const status = messageDeliveryStatus[msg.id] || (msg.read ? 'lido' : 'entregue');
                                      if (status === 'enviado') {
                                        return (
                                          <motion.span
                                            key="enviado"
                                            initial={{ scale: 0.7, opacity: 0 }}
                                            animate={{ scale: 1, opacity: 1 }}
                                            exit={{ scale: 0.7, opacity: 0 }}
                                            title="Enviado ao servidor"
                                          >
                                            <Check className="w-3.5 h-3.5 text-white/50" />
                                          </motion.span>
                                        );
                                      }
                                      if (status === 'entregue') {
                                        return (
                                          <motion.span
                                            key="entregue"
                                            initial={{ scale: 0.7, opacity: 0 }}
                                            animate={{ scale: 1, opacity: 1 }}
                                            exit={{ scale: 0.7, opacity: 0 }}
                                            title="Entregue ao dispositivo"
                                          >
                                            <CheckCheck className="w-3.5 h-3.5 text-white/50" />
                                          </motion.span>
                                        );
                                      }
                                      return (
                                        <motion.span
                                          key="lido"
                                          initial={{ scale: 0.7, opacity: 0 }}
                                          animate={{ scale: 1, opacity: 1 }}
                                          transition={{ type: "spring", stiffness: 350, damping: 12 }}
                                          title="Lido pelo destinatário"
                                        >
                                          <CheckCheck className="w-3.5 h-3.5 text-emerald-400" />
                                        </motion.span>
                                      );
                                    })()}
                                  </AnimatePresence>
                                </span>
                              )}
                            </div>
                          </div>
                        </motion.div>
                      );
                    })
                  ) : (
                    <motion.div 
                      key="empty-search"
                      className="text-center py-12 px-4 border border-white/5 bg-white/[0.01] rounded-xl my-6"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                    >
                      <Search className="w-8 h-8 text-on-surface-variant/40 mx-auto mb-3" />
                      <p className="text-sm font-semibold text-white">Nenhum termo correspondente</p>
                      <p className="text-xs text-on-surface-variant mt-1">
                        Não encontramos &ldquo;{messageSearchTerm}&rdquo; nesta conversa.
                      </p>
                      <button 
                        onClick={() => setMessageSearchTerm('')}
                        className="mt-3 text-xs bg-primary/25 border border-primary/40 hover:bg-primary/40 px-3 py-1.5 rounded-lg text-primary hover:text-white transition-all font-medium"
                      >
                        Limpar Filtro
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Live typing indicator inside the active chat history */}
                {selectedUserId && typingUsers[selectedUserId as string] && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="flex justify-start items-end gap-2"
                  >
                    <div className="w-8 h-8 shrink-0">
                      {selectedUser?.photo ? (
                        <img src={selectedUser.photo} alt="Avatar" className="w-full h-full rounded-full object-cover" />
                      ) : (
                        <div className="w-full h-full rounded-full bg-white/10 flex items-center justify-center font-bold text-xs text-on-surface-variant">
                          {selectedUser?.name[0]}
                        </div>
                      )}
                    </div>
                    <div className="bg-surface-container border border-white/5 text-white rounded-2xl rounded-tl-sm px-4 py-3 shadow-md flex items-center gap-1">
                      <span className="text-xs text-on-surface-variant font-mono mr-1">digitando</span>
                      <span className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                      <span className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                      <span className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                    </div>
                  </motion.div>
                )}

                <div ref={messagesEndRef} />
              </div>
            </div>

            {/* Input Form */}
            <div className="p-4 bg-surface-container-high border-t border-white/5">
              <form onSubmit={handleSendMessage} className="flex items-center gap-3">
                <button type="button" className="text-on-surface-variant hover:text-white transition-colors">
                  <Paperclip className="w-5 h-5" />
                </button>
                <button type="button" className="text-on-surface-variant hover:text-white transition-colors">
                  <ImageIcon className="w-5 h-5" />
                </button>
                <div className="flex-1 bg-surface border border-white/5 rounded-xl flex items-center px-4 py-2 focus-within:border-primary/50 transition-colors">
                  <input 
                    type="text"
                    value={messageText}
                    onChange={e => setMessageText(e.target.value)}
                    placeholder="Digite sua mensagem..."
                    className="flex-1 bg-transparent border-none focus:outline-none text-white text-sm py-1 placeholder:text-on-surface-variant"
                  />
                </div>
                <button 
                  type="submit" 
                  disabled={!messageText.trim()}
                  className="w-10 h-10 rounded-xl bg-primary text-on-primary flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed hover:scale-105 transition-transform"
                >
                  <Send className="w-4 h-4 ml-1" />
                </button>
              </form>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-on-surface-variant p-6">
            <div className="w-20 h-20 rounded-full bg-surface-container flex items-center justify-center mb-6">
              <UserIcon className="w-10 h-10 text-white/20" />
            </div>
            <h3 className="text-xl font-bold font-headline text-white mb-2">Mensagens</h3>
            <p className="text-sm text-center max-w-md">Selecione uma conversa na barra lateral para iniciar o chat com líderes, participantes ou administradores.</p>
          </div>
        )}
        </div>

        {/* Live Telemetry sliding audit logs pane */}
        <AnimatePresence>
          {showAuditPanel && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 360, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              className="bg-surface-container-high border-l border-white/5 flex flex-col shrink-0 overflow-hidden font-mono"
              transition={{ type: 'spring', stiffness: 220, damping: 24 }}
            >
              <div className="h-16 px-4 border-b border-white/5 flex items-center justify-between bg-surface-container shrink-0">
                <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-wider">
                  <Terminal className="w-4 h-4 animate-pulse" />
                  <span>Console de Auditoria Chat</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={handleExportLogs}
                    className="text-xs text-emerald-400 hover:text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/20 px-2 py-1 rounded transition-colors flex items-center gap-1 font-semibold cursor-pointer"
                    title="Exportar Logs"
                    id="btn-export-audit-logs"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Exportar</span>
                  </button>
                  <button
                    onClick={() => setShowAuditPanel(false)}
                    className="text-xs text-on-surface-variant hover:text-white bg-white/5 hover:bg-white/10 px-2 py-1 rounded transition-colors cursor-pointer"
                  >
                    Fechar
                  </button>
                </div>
              </div>
              
              <div className="p-4 bg-black/40 border-b border-white/5 flex items-center justify-between text-[11px] shrink-0">
                <div className="flex items-center gap-1.5 text-emerald-400">
                  <Activity className="w-3.5 h-3.5 animate-bounce-slow" />
                  <span>Conexão ws_gateway: ativa</span>
                </div>
                <div className="text-on-surface-variant text-[10px]">
                  Porta: <span className="text-white">3000 (Local)</span>
                </div>
              </div>

              <div className="audit-logs-panel flex-1 overflow-y-auto p-4 space-y-3.5 text-xs animate-in fade-in duration-300">
                {auditLogs.map((log) => (
                  <div key={log.id} className="p-2.5 rounded bg-black/40 border border-white/5 hover:border-white/10 transition-colors">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-[10px] text-primary font-bold font-mono">[{log.type}]</span>
                      <span className="text-[9px] text-on-surface-variant font-mono">{log.timestamp}</span>
                    </div>
                    <p className="text-[11px] text-gray-300 leading-relaxed font-mono break-all select-all">{log.message}</p>
                    <div className="mt-1 text-[8px] text-right text-on-surface-variant font-mono">ID: {log.id}</div>
                  </div>
                ))}
              </div>

              <div className="p-4 bg-surface-container border-t border-white/5 text-[9px] text-on-surface-variant text-center shrink-0">
                Sincronizado em tempo real com Logs de Auditoria do Sistema
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
