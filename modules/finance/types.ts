export type TransactionType = 'RECEITA' | 'DESPESA';
export type TransactionCategory = 'DOACAO' | 'OFERTA' | 'PAGAMENTO' | 'CUSTO_OPERACIONAL' | 'EVENTO' | 'OUTROS';
export type TransactionStatus = 'PENDENTE' | 'PAGO' | 'CANCELADO';

export interface Transaction {
  id: string;
  amount: number;
  type: TransactionType;
  category: TransactionCategory;
  description: string;
  date: string; // ISO string
  status: TransactionStatus;
  relatedEventId?: string;
  relatedUserId?: string;
  createdAt: string;
}

export interface CashflowSummary {
  totalIncome: number;
  totalExpenses: number;
  balance: number;
  periodStart: string;
  periodEnd: string;
}
