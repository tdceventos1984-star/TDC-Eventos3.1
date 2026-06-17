export type EventType = 'CONGRESSO' | 'CONFERENCIA' | 'RETIRO' | 'ACAMPAMENTO' | 'ENCONTRO' | 'CURSO' | 'TREINAMENTO';
export type EventStatus = 'PLANEJAMENTO' | 'ABERTO' | 'EM_ANDAMENTO' | 'ENCERRADO' | 'CANCELADO';

export interface EventInfo {
  id: string;
  title: string;
  description: string;
  type: EventType;
  startDate: string;
  endDate: string;
  location: string;
  capacity?: number;
  status: EventStatus;
  createdAt: string;
  updatedAt: string;
}

export interface Registration {
  id: string;
  eventId: string;
  userId: string;
  registrationDate: string;
  status: 'PENDING' | 'CONFIRMED' | 'CANCELLED';
  checkInAt?: string;
}
