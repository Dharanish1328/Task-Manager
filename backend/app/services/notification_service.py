from typing import List, Dict, Any, Optional
from datetime import datetime
import logging
from app.services.email_service import send_email, send_html_email
from app.services.whatsapp_service import send_whatsapp, send_whatsapp_template
from app.services.ivr_service import trigger_ivr, trigger_ivr_with_menu
from app.models.models import Task, User, ReminderLog
from app.utils.constants import REMINDER_DAYS
from sqlalchemy.orm import Session

logger = logging.getLogger(__name__)

class NotificationService:
    def __init__(self, db: Session):
        self.db = db
    
    def send_task_created_notification(self, task: Task, assignee: User, assigner: User):
        """Send notification when task is created"""
        subject = f"New Task Assigned: {task.lesson.lesson_name}"
        
        # Email content
        html_content = f"""
        <h2>New Task Assigned</h2>
        <p>Hello {assignee.full_name},</p>
        <p>A new task has been assigned to you by {assigner.full_name}.</p>
        
        <h3>Task Details:</h3>
        <ul>
            <li><strong>Lesson:</strong> {task.lesson.lesson_name}</li>
            <li><strong>Due Date:</strong> {task.due_date}</li>
            <li><strong>Priority:</strong> {task.priority}</li>
        </ul>
        
        <h3>Workflow Stages:</h3>
        <ol>
            <li>AI Image Creation</li>
            <li>Image Voice-over</li>
            <li>Screen Recording</li>
            <li>Screen Voice-over</li>
            <li>AI Audio Track</li>
            <li>Video Editing</li>
        </ol>
        
        <p>Please log in to the system to start working on your task.</p>
        """
        
        # Send email
        if assignee.email:
            send_html_email(assignee.email, subject, html_content)
        
        # Send WhatsApp (optional)
        if assignee.phone:
            message = f"New task assigned: {task.lesson.lesson_name}. Due: {task.due_date}"
            send_whatsapp(assignee.phone, message)
    
    def send_stage_completed_notification(self, task: Task, stage_name: str, user: User):
        """Send notification when stage is completed"""
        subject = f"Stage Completed: {stage_name}"
        
        message = f"""
        Great job! You've completed the '{stage_name}' stage.
        Task: {task.lesson.lesson_name}
        
        Next stage: {self._get_next_stage(task, stage_name)}
        """
        
        if user.email:
            send_email(user.email, subject, message)
    
    def send_task_completed_notification(self, task: Task, user: User, admin: User):
        """Send notification when task is completed"""
        subject = f"Task Completed: {task.lesson.lesson_name}"
        
        # To creator
        creator_message = f"""
        Congratulations! You've completed all stages of the task.
        Task: {task.lesson.lesson_name}
        Completed on: {datetime.now().strftime('%Y-%m-%d %H:%M')}
        """
        
        if user.email:
            send_email(user.email, subject, creator_message)
        
        # To admin
        admin_message = f"""
        Task completed by {user.full_name}
        Task: {task.lesson.lesson_name}
        Completed on: {datetime.now().strftime('%Y-%m-%d %H:%M')}
        """
        
        if admin and admin.email:
            send_email(admin.email, f"Task Completed - {task.lesson.lesson_name}", admin_message)
    
    def send_overdue_reminder(self, task: Task, user: User, days_overdue: int):
        """Send overdue reminder with escalation"""
        
        # Check if already sent today
        last_reminder = self.db.query(ReminderLog).filter(
            ReminderLog.task_id == task.id,
            ReminderLog.sent_at >= datetime.now().date()
        ).first()
        
        if last_reminder:
            return
        
        # Determine reminder type based on days overdue
        if days_overdue >= REMINDER_DAYS['ivr']:
            self._send_ivr_reminder(task, user)
        elif days_overdue >= REMINDER_DAYS['whatsapp']:
            self._send_whatsapp_reminder(task, user)
        elif days_overdue >= REMINDER_DAYS['email']:
            self._send_email_reminder(task, user)
    
    def _send_email_reminder(self, task: Task, user: User):
        """Send email reminder"""
        subject = f"⚠️ URGENT: Task Overdue - {task.lesson.lesson_name}"
        
        html_content = f"""
        <h2>Task Overdue Alert</h2>
        <p>Hello {user.full_name},</p>
        <p>Your task is <strong>overdue by {(datetime.now().date() - task.due_date).days} days</strong>.</p>
        
        <h3>Task Details:</h3>
        <ul>
            <li><strong>Lesson:</strong> {task.lesson.lesson_name}</li>
            <li><strong>Due Date:</strong> {task.due_date}</li>
            <li><strong>Days Overdue:</strong> {(datetime.now().date() - task.due_date).days}</li>
        </ul>
        
        <p>Please complete your task immediately to avoid further escalation.</p>
        <p><strong>Next step:</strong> If not completed in 2 days, WhatsApp reminder will be sent.</p>
        """
        
        success = send_html_email(user.email, subject, html_content)
        
        # Log reminder
        self._log_reminder(task.id, "email", user.email, success)
    
    def _send_whatsapp_reminder(self, task: Task, user: User):
        """Send WhatsApp reminder"""
        days_overdue = (datetime.now().date() - task.due_date).days
        
        message = f"""
⚠️ *TASK OVERDUE ALERT*

Hello {user.full_name},

Your task is *{days_overdue} days overdue*!

📚 *Lesson:* {task.lesson.lesson_name}
📅 *Due Date:* {task.due_date}
⏰ *Days Overdue:* {days_overdue}

Please complete immediately. Further delay will trigger an automated IVR call.

_AI Video Task Management System_
        """
        
        success = send_whatsapp(user.phone, message)
        
        # Log reminder
        self._log_reminder(task.id, "whatsapp", user.phone, success)
    
    def _send_ivr_reminder(self, task: Task, user: User):
        """Send IVR call reminder"""
        days_overdue = (datetime.now().date() - task.due_date).days
        
        task_details = {
            "lesson_name": task.lesson.lesson_name,
            "due_date": str(task.due_date),
            "days_overdue": days_overdue
        }
        
        success = trigger_ivr_with_menu(user.phone, task_details)
        
        # Log reminder
        self._log_reminder(task.id, "ivr", user.phone, success)
    
    def _log_reminder(self, task_id: int, reminder_type: str, sent_to: str, success: bool):
        """Log reminder in database"""
        log = ReminderLog(
            task_id=task_id,
            reminder_type=reminder_type,
            sent_to=sent_to,
            status="sent" if success else "failed"
        )
        self.db.add(log)
        self.db.commit()
    
    def _get_next_stage(self, task: Task, current_stage: str) -> str:
        """Get next stage in workflow"""
        stages = [
            "AI Image Creation",
            "Image Voice-over",
            "Screen Recording",
            "Screen Voice-over",
            "AI Audio Track",
            "Video Editing"
        ]
        
        try:
            current_index = stages.index(current_stage)
            if current_index < len(stages) - 1:
                return stages[current_index + 1]
            return "Task Completion"
        except ValueError:
            return "Unknown"