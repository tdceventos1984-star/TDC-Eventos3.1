import { Transaction, CashflowSummary } from './types';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';

function mapTransactionRow(row: any): Transaction {
  return {
    id: row.id,
    amount: Number(row.amount),
    type: row.type,
    category: row.category,
    description: row.description,
    date: row.date,
    status: row.status,
    relatedEventId: row.related_event_id ?? row.relatedEventId,
    relatedUserId: row.related_user_id ?? row.relatedUserId,
    createdAt: row.created_at ?? row.createdAt,
  };
}

export class FinanceService {
  static async getTransactions(): Promise<Transaction[]> {
    if (!isSupabaseConfigured()) {
      console.warn('Supabase not configured. Returning empty transactions list.');
      return [];
    }
    const { data, error } = await supabase
      .from('transactions')
      .select('*')
      .order('date', { ascending: false });

    if (error) {
      console.error('Error fetching transactions:', error);
      throw error;
    }
    return (data || []).map(mapTransactionRow);
  }

  static async generateCashflowSummary(startDate: string, endDate: string): Promise<CashflowSummary> {
    if (!isSupabaseConfigured()) {
      console.warn('Supabase not configured. Returning zeroed cashflow summary.');
      return {
        totalIncome: 0,
        totalExpenses: 0,
        balance: 0,
        periodStart: startDate,
        periodEnd: endDate,
      };
    }

    const { data, error } = await supabase
      .from('transactions')
      .select('*')
      .gte('date', startDate)
      .lte('date', endDate);

    if (error) {
      console.error('Error generating cashflow summary:', error);
      throw error;
    }

    let totalIncome = 0;
    let totalExpenses = 0;

    (data || []).forEach((row: any) => {
      const t = mapTransactionRow(row);
      if (t.type === 'RECEITA') {
        totalIncome += t.amount || 0;
      } else if (t.type === 'DESPESA') {
        totalExpenses += t.amount || 0;
      }
    });

    return {
      totalIncome,
      totalExpenses,
      balance: totalIncome - totalExpenses,
      periodStart: startDate,
      periodEnd: endDate,
    };
  }

  static async registerPayment(transactionId: string): Promise<void> {
    if (!isSupabaseConfigured()) {
      console.warn('Supabase not configured. Simulating payment registration.');
      return;
    }

    const { error } = await supabase
      .from('transactions')
      .update({ status: 'PAGO' })
      .eq('id', transactionId);

    if (error) {
      console.error('Error registering payment:', error);
      throw error;
    }
  }
}

