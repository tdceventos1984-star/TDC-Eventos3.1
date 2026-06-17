export type ReportFormat = 'PDF' | 'EXCEL';
export type ReportCategory = 'EVENTOS' | 'CELULAS' | 'DESCENDENCIAS' | 'FINANCEIRO';

export interface ReportTemplate {
  id: string;
  name: string;
  category: ReportCategory;
  columns: string[];
  filters: Record<string, any>;
}

export interface ReportData {
  title: string;
  generatedAt: string;
  rows: any[]; // generic data representation
}
