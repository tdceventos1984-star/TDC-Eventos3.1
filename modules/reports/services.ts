import { ReportFormat, ReportData, ReportTemplate } from './types';

// TODO: Preparar geração de PDFs e Excel
export class ReportsService {
  static async generateReport(templateId: string, format: ReportFormat): Promise<string> {
    // Future: Retorna a URL de download
    throw new Error("Not implemented");
  }

  static async getReportData(templateId: string): Promise<ReportData> {
    throw new Error("Not implemented");
  }
}
