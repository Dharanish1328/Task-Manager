import csv
import io
import json
from typing import List, Dict, Any
from datetime import datetime
import pandas as pd
from reportlab.lib import colors
from reportlab.lib.pagesizes import letter, landscape
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
import logging

logger = logging.getLogger(__name__)

class ExportService:
    @staticmethod
    def export_to_csv(data: List[Dict[str, Any]], filename: str = "export.csv") -> io.BytesIO:
        """Export data to CSV"""
        output = io.BytesIO()
        
        if not data:
            return output
        
        # Get headers
        headers = data[0].keys()
        
        # Write to CSV
        writer = csv.DictWriter(io.TextIOWrapper(output, encoding='utf-8'), fieldnames=headers)
        writer.writeheader()
        writer.writerows(data)
        
        output.seek(0)
        return output
    
    @staticmethod
    def export_to_excel(data: List[Dict[str, Any]], sheet_name: str = "Sheet1") -> io.BytesIO:
        """Export data to Excel"""
        output = io.BytesIO()
        
        if not data:
            return output
        
        # Create DataFrame
        df = pd.DataFrame(data)
        
        # Write to Excel
        with pd.ExcelWriter(output, engine='openpyxl') as writer:
            df.to_excel(writer, sheet_name=sheet_name, index=False)
        
        output.seek(0)
        return output
    
    @staticmethod
    def export_to_json(data: List[Dict[str, Any]]) -> io.BytesIO:
        """Export data to JSON"""
        output = io.BytesIO()
        
        # Convert to JSON
        json_str = json.dumps(data, indent=2, default=str)
        output.write(json_str.encode('utf-8'))
        
        output.seek(0)
        return output
    
    @staticmethod
    def export_to_pdf(data: List[Dict[str, Any]], title: str = "Report") -> io.BytesIO:
        """Export data to PDF"""
        output = io.BytesIO()
        
        if not data:
            return output
        
        # Create PDF document
        doc = SimpleDocTemplate(
            output,
            pagesize=landscape(letter),
            rightMargin=30,
            leftMargin=30,
            topMargin=30,
            bottomMargin=30
        )
        
        # Styles
        styles = getSampleStyleSheet()
        title_style = styles['Title']
        normal_style = styles['Normal']
        
        # Build content
        elements = []
        
        # Title
        elements.append(Paragraph(title, title_style))
        elements.append(Spacer(1, 0.2 * inch))
        
        # Date
        elements.append(
            Paragraph(f"Generated on: {datetime.now().strftime('%Y-%m-%d %H:%M')}", normal_style)
        )
        elements.append(Spacer(1, 0.2 * inch))
        
        # Prepare table data
        headers = list(data[0].keys())
        table_data = [headers]
        
        for row in data:
            table_data.append([str(value) for value in row.values()])
        
        # Create table
        table = Table(table_data)
        table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.grey),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
            ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, 0), 10),
            ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
            ('BACKGROUND', (0, 1), (-1, -1), colors.beige),
            ('GRID', (0, 0), (-1, -1), 1, colors.black)
        ]))
        
        elements.append(table)
        
        # Build PDF
        doc.build(elements)
        output.seek(0)
        return output
    
    @staticmethod
    def get_mime_type(format: str) -> str:
        """Get MIME type for export format"""
        mime_types = {
            'csv': 'text/csv',
            'excel': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'json': 'application/json',
            'pdf': 'application/pdf'
        }
        return mime_types.get(format, 'application/octet-stream')

export_service = ExportService()