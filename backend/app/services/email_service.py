import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from app.core.config import settings
import logging
from typing import List
from datetime import datetime

logger = logging.getLogger(__name__)

class EmailService:
    def __init__(self):
        self.smtp_host = settings.SMTP_HOST
        self.smtp_port = settings.SMTP_PORT
        self.smtp_user = settings.SMTP_USER
        self.smtp_password = settings.SMTP_PASSWORD
        
    def send_email(self, to_email: str, subject: str, body: str, html: bool = False) -> bool:
        """Send email using SMTP"""
        try:
            # Create message
            msg = MIMEMultipart('alternative' if html else 'mixed')
            msg['From'] = self.smtp_user
            msg['To'] = to_email
            msg['Subject'] = subject
            
            # Attach body
            if html:
                msg.attach(MIMEText(body, 'html'))
            else:
                msg.attach(MIMEText(body, 'plain'))
            
            # Connect to server
            server = smtplib.SMTP(self.smtp_host, self.smtp_port)
            server.starttls()
            server.login(self.smtp_user, self.smtp_password)
            
            # Send email
            server.send_message(msg)
            server.quit()
            
            logger.info(f"Email sent to {to_email}")
            return True
            
        except Exception as e:
            logger.error(f"Failed to send email: {e}")
            return False
    
    def send_overdue_notification(self, to_email: str, creator_name: str, task_details: dict) -> bool:
        """Send overdue task notification email"""
        subject = f"⚠️ URGENT: Task Overdue - {task_details['lesson_name']}"
        
        html_body = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body {{
                    font-family: Arial, sans-serif;
                    line-height: 1.6;
                    color: #333;
                }}
                .container {{
                    max-width: 600px;
                    margin: 0 auto;
                    padding: 20px;
                    background-color: #f9f9f9;
                    border-radius: 10px;
                }}
                .header {{
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    color: white;
                    padding: 20px;
                    text-align: center;
                    border-radius: 10px 10px 0 0;
                }}
                .content {{
                    background: white;
                    padding: 30px;
                    border-radius: 0 0 10px 10px;
                }}
                .task-details {{
                    background: #f0f0f0;
                    padding: 20px;
                    border-radius: 8px;
                    margin: 20px 0;
                }}
                .detail-row {{
                    display: flex;
                    justify-content: space-between;
                    margin-bottom: 10px;
                    padding-bottom: 10px;
                    border-bottom: 1px solid #ddd;
                }}
                .detail-label {{
                    font-weight: bold;
                    color: #555;
                }}
                .detail-value {{
                    color: #333;
                }}
                .warning {{
                    background: #fff3cd;
                    border: 1px solid #ffeeba;
                    color: #856404;
                    padding: 15px;
                    border-radius: 8px;
                    margin: 20px 0;
                }}
                .button {{
                    display: inline-block;
                    padding: 12px 24px;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    color: white;
                    text-decoration: none;
                    border-radius: 5px;
                    margin-top: 20px;
                }}
                .footer {{
                    text-align: center;
                    margin-top: 30px;
                    padding-top: 20px;
                    border-top: 1px solid #ddd;
                    color: #777;
                    font-size: 12px;
                }}
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>⚠️ Task Overdue Alert</h1>
                </div>
                
                <div class="content">
                    <h2>Hello {creator_name},</h2>
                    
                    <p>This is an automated reminder that one of your assigned tasks is now <strong>overdue</strong>. Please take immediate action.</p>
                    
                    <div class="warning">
                        <strong>⚠️ Immediate Action Required</strong>
                    </div>
                    
                    <div class="task-details">
                        <h3>Task Details:</h3>
                        
                        <div class="detail-row">
                            <span class="detail-label">Lesson:</span>
                            <span class="detail-value">{task_details['lesson_name']}</span>
                        </div>
                        
                        <div class="detail-row">
                            <span class="detail-label">Due Date:</span>
                            <span class="detail-value">{task_details['due_date']}</span>
                        </div>
                        
                        <div class="detail-row">
                            <span class="detail-label">Days Overdue:</span>
                            <span class="detail-value" style="color: #dc3545; font-weight: bold;">
                                {task_details['days_overdue']} days
                            </span>
                        </div>
                        
                        <div class="detail-row">
                            <span class="detail-label">Current Status:</span>
                            <span class="detail-value">{task_details['status']}</span>
                        </div>
                        
                        <div class="detail-row">
                            <span class="detail-label">Priority:</span>
                            <span class="detail-value" style="text-transform: uppercase; color: {
                                'red' if task_details['priority'] == 'high' else 
                                'orange' if task_details['priority'] == 'medium' else 
                                'green'
                            };">
                                {task_details['priority']}
                            </span>
                        </div>
                        
                        <div class="detail-row">
                            <span class="detail-label">Progress:</span>
                            <span class="detail-value">{task_details['progress']}%</span>
                        </div>
                    </div>
                    
                    <div class="warning">
                        <p><strong>Consequences of continued delay:</strong></p>
                        <ul>
                            <li>If overdue by 2 days: WhatsApp reminder will be sent</li>
                            <li>If overdue by 5 days: Automated IVR call will be triggered</li>
                            <li>Repeated delays may affect your performance rating</li>
                        </ul>
                    </div>
                    
                    <div style="text-align: center;">
                        <a href="http://localhost:3000/tasks/{task_details['task_id']}" class="button">
                            View Task Dashboard
                        </a>
                    </div>
                    
                    <p style="margin-top: 20px;">
                        Please log in to the system and update your task status immediately.
                    </p>
                </div>
                
                <div class="footer">
                    <p>This is an automated message from AI Video Task Management System.</p>
                    <p>© 2026 AI Video Task Manager. All rights reserved.</p>
                </div>
            </div>
        </body>
        </html>
        """
        
        return self.send_email(to_email, subject, html_body, html=True)
    
    def send_task_reminder(self, to_email: str, creator_name: str, task_details: dict) -> bool:
        """Send task reminder email (24h before due date)"""
        subject = f"📅 Reminder: Task Due Tomorrow - {task_details['lesson_name']}"
        
        html_body = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body {{
                    font-family: Arial, sans-serif;
                    line-height: 1.6;
                    color: #333;
                }}
                .container {{
                    max-width: 600px;
                    margin: 0 auto;
                    padding: 20px;
                    background-color: #f9f9f9;
                    border-radius: 10px;
                }}
                .header {{
                    background: linear-gradient(135deg, #28a745 0%, #20c997 100%);
                    color: white;
                    padding: 20px;
                    text-align: center;
                    border-radius: 10px 10px 0 0;
                }}
                .content {{
                    background: white;
                    padding: 30px;
                    border-radius: 0 0 10px 10px;
                }}
                .task-details {{
                    background: #f8f9fa;
                    padding: 20px;
                    border-radius: 8px;
                    margin: 20px 0;
                }}
                .button {{
                    display: inline-block;
                    padding: 12px 24px;
                    background: linear-gradient(135deg, #28a745 0%, #20c997 100%);
                    color: white;
                    text-decoration: none;
                    border-radius: 5px;
                    margin-top: 20px;
                }}
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>📅 Task Due Tomorrow</h1>
                </div>
                
                <div class="content">
                    <h2>Hello {creator_name},</h2>
                    
                    <p>This is a friendly reminder that you have a task due tomorrow.</p>
                    
                    <div class="task-details">
                        <h3>Task Details:</h3>
                        <p><strong>Lesson:</strong> {task_details['lesson_name']}</p>
                        <p><strong>Due Date:</strong> {task_details['due_date']}</p>
                        <p><strong>Priority:</strong> {task_details['priority']}</p>
                    </div>
                    
                    <div style="text-align: center;">
                        <a href="http://localhost:3000/tasks/{task_details['task_id']}" class="button">
                            View Task
                        </a>
                    </div>
                </div>
            </div>
        </body>
        </html>
        """
        
        return self.send_email(to_email, subject, html_body, html=True)

# Create singleton instance
email_service = EmailService()