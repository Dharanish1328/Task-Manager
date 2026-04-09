import { saveAs } from 'file-saver';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

class ExportService {
  exportToCSV(data, filename = 'export.csv') {
    if (!data || !data.length) {
      console.warn('No data to export');
      return;
    }

    // Get headers
    const headers = Object.keys(data[0]);
    
    // Create CSV content
    const csvContent = [
      headers.join(','),
      ...data.map(row => headers.map(header => 
        JSON.stringify(row[header] || '').replace(/,/g, ';')
      ).join(','))
    ].join('\n');

    // Create blob and download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    saveAs(blob, filename);
  }

  exportToExcel(data, filename = 'export.xlsx', sheetName = 'Sheet1') {
    if (!data || !data.length) {
      console.warn('No data to export');
      return;
    }

    // Create workbook and worksheet
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(data);
    
    // Auto-size columns
    const colWidths = [];
    const headers = Object.keys(data[0]);
    
    headers.forEach((header, index) => {
      const maxLength = Math.max(
        header.length,
        ...data.map(row => String(row[header] || '').length)
      );
      colWidths[index] = { wch: maxLength + 2 };
    });
    
    ws['!cols'] = colWidths;
    
    // Add to workbook
    XLSX.utils.book_append_sheet(wb, ws, sheetName);
    
    // Export
    XLSX.writeFile(wb, filename);
  }

  exportToJSON(data, filename = 'export.json') {
    if (!data) {
      console.warn('No data to export');
      return;
    }

    const jsonContent = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonContent], { type: 'application/json' });
    saveAs(blob, filename);
  }

  exportToPDF(data, filename = 'export.pdf', title = 'Report') {
    if (!data || !data.length) {
      console.warn('No data to export');
      return;
    }

    const doc = new jsPDF();
    
    // Add title
    doc.setFontSize(18);
    doc.text(title, 14, 22);
    
    // Add date
    doc.setFontSize(11);
    doc.setTextColor(100);
    doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 32);
    
    // Prepare table data
    const headers = Object.keys(data[0]);
    const rows = data.map(row => headers.map(header => String(row[header] || '')));
    
    // Add table
    doc.autoTable({
      head: [headers],
      body: rows,
      startY: 40,
      styles: { fontSize: 8 },
      headStyles: { fillColor: [41, 128, 185] },
      alternateRowStyles: { fillColor: [245, 245, 245] },
    });
    
    // Save PDF
    doc.save(filename);
  }

  exportTaskReport(tasks, format = 'excel') {
    const reportData = tasks.map(task => ({
      'Task ID': task.id,
      'Lesson': task.lesson_name,
      'Assigned To': task.assignee_name,
      'Due Date': task.due_date,
      'Status': task.status,
      'Priority': task.priority,
      'Days Overdue': task.days_overdue || 0,
      'Progress': task.progress ? `${task.progress}%` : '0%'
    }));

    const filename = `task-report-${new Date().toISOString().split('T')[0]}`;

    switch(format) {
      case 'csv':
        this.exportToCSV(reportData, `${filename}.csv`);
        break;
      case 'excel':
        this.exportToExcel(reportData, `${filename}.xlsx`, 'Tasks');
        break;
      case 'json':
        this.exportToJSON(reportData, `${filename}.json`);
        break;
      case 'pdf':
        this.exportToPDF(reportData, `${filename}.pdf`, 'Task Report');
        break;
      default:
        console.warn(`Unsupported format: ${format}`);
    }
  }

  exportUserPerformance(data, format = 'excel') {
    const filename = `performance-${new Date().toISOString().split('T')[0]}`;
    
    switch(format) {
      case 'csv':
        this.exportToCSV(data, `${filename}.csv`);
        break;
      case 'excel':
        this.exportToExcel(data, `${filename}.xlsx`, 'Performance');
        break;
      case 'json':
        this.exportToJSON(data, `${filename}.json`);
        break;
      case 'pdf':
        this.exportToPDF(data, `${filename}.pdf`, 'User Performance Report');
        break;
    }
  }
}

export default new ExportService();