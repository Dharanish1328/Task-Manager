from apscheduler.schedulers.background import BackgroundScheduler
from apscheduler.triggers.interval import IntervalTrigger
from sqlalchemy.orm import Session
from datetime import date, timedelta, datetime
import logging
from app.core.database import SessionLocal
from app.models.models import Task, User, ReminderLog, Lesson
from app.services.email_service import email_service
from app.services.whatsapp_service import send_whatsapp
from app.services.ivr_service import trigger_ivr

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class ReminderScheduler:
    def __init__(self):
        self.scheduler = BackgroundScheduler()
        self.setup_jobs()
    
    def setup_jobs(self):
        # Check overdue tasks every hour
        self.scheduler.add_job(
            self.check_overdue_tasks,
            trigger=IntervalTrigger(hours=1),
            id='check_overdue_tasks',
            replace_existing=True
        )
        
        # Check for tasks due tomorrow (once per day at 9 AM)
        self.scheduler.add_job(
            self.check_tomorrow_tasks,
            trigger='cron',
            hour=9,
            minute=0,
            id='check_tomorrow_tasks',
            replace_existing=True
        )
    
    def start(self):
        self.scheduler.start()
        logger.info("Reminder scheduler started")
    
    def shutdown(self):
        self.scheduler.shutdown()
        logger.info("Reminder scheduler stopped")
    
    def check_overdue_tasks(self):
        """Check for overdue tasks and send reminders"""
        db = SessionLocal()
        try:
            today = date.today()
            
            # Find overdue tasks
            overdue_tasks = db.query(Task).filter(
                Task.due_date < today,
                Task.status != "completed"
            ).all()
            
            for task in overdue_tasks:
                self.process_overdue_task(db, task)
                
        except Exception as e:
            logger.error(f"Error checking overdue tasks: {e}")
        finally:
            db.close()
    
    def check_tomorrow_tasks(self):
        """Check for tasks due tomorrow and send reminders"""
        db = SessionLocal()
        try:
            tomorrow = date.today() + timedelta(days=1)
            
            # Find tasks due tomorrow
            upcoming_tasks = db.query(Task).filter(
                Task.due_date == tomorrow,
                Task.status != "completed"
            ).all()
            
            for task in upcoming_tasks:
                self.send_tomorrow_reminder(db, task)
                
        except Exception as e:
            logger.error(f"Error checking tomorrow tasks: {e}")
        finally:
            db.close()
    
    def process_overdue_task(self, db: Session, task: Task):
        """Process a single overdue task with escalation logic"""
        user = db.query(User).filter(User.id == task.assigned_to).first()
        lesson = db.query(Lesson).filter(Lesson.id == task.lesson_id).first()
        
        if not user or not lesson:
            return
        
        days_overdue = (date.today() - task.due_date).days
        
        # Calculate progress
        from app.models.models import TaskStage
        stages = db.query(TaskStage).filter(TaskStage.task_id == task.id).all()
        completed_stages = sum(1 for s in stages if s.stage_status == "completed")
        progress = (completed_stages / len(stages) * 100) if stages else 0
        
        task_details = {
            "task_id": task.id,
            "lesson_name": lesson.lesson_name,
            "due_date": task.due_date.strftime("%Y-%m-%d"),
            "days_overdue": days_overdue,
            "status": task.status,
            "priority": task.priority,
            "progress": round(progress, 2)
        }
        
        # Check if already sent reminder today
        last_reminder = db.query(ReminderLog).filter(
            ReminderLog.task_id == task.id,
            ReminderLog.sent_at >= datetime.now().date()
        ).first()
        
        if last_reminder:
            return
        
        # Send email for first day overdue
        if days_overdue >= 1 and days_overdue < 2:
            self.send_overdue_email(db, task, user, task_details)
        
        # Escalation logic
        if days_overdue >= 1:
            # Level 1: Email (already sent above)
            pass
            
        if days_overdue >= 2:
            # Level 2: WhatsApp
            self.send_whatsapp_reminder(db, task, user, task_details)
            
        if days_overdue >= 5:
            # Level 3: IVR Call
            self.send_ivr_reminder(db, task, user, task_details)
    
    def send_overdue_email(self, db: Session, task: Task, user: User, task_details: dict):
        """Send overdue email notification"""
        try:
            if user.email:
                success = email_service.send_overdue_notification(
                    user.email,
                    user.full_name or user.username,
                    task_details
                )
                
                # Log the reminder
                log = ReminderLog(
                    task_id=task.id,
                    reminder_type="email",
                    sent_to=user.email,
                    status="sent" if success else "failed"
                )
                db.add(log)
                db.commit()
                
                logger.info(f"Sent overdue email for task {task.id} to {user.email}")
                
        except Exception as e:
            logger.error(f"Failed to send overdue email: {e}")
    
    def send_tomorrow_reminder(self, db: Session, task: Task):
        """Send reminder for tasks due tomorrow"""
        user = db.query(User).filter(User.id == task.assigned_to).first()
        lesson = db.query(Lesson).filter(Lesson.id == task.lesson_id).first()
        
        if not user or not lesson:
            return
        
        task_details = {
            "task_id": task.id,
            "lesson_name": lesson.lesson_name,
            "due_date": task.due_date.strftime("%Y-%m-%d"),
            "priority": task.priority
        }
        
        try:
            if user.email:
                success = email_service.send_task_reminder(
                    user.email,
                    user.full_name or user.username,
                    task_details
                )
                
                # Log the reminder
                log = ReminderLog(
                    task_id=task.id,
                    reminder_type="email",
                    sent_to=user.email,
                    status="sent" if success else "failed"
                )
                db.add(log)
                db.commit()
                
                logger.info(f"Sent tomorrow reminder for task {task.id} to {user.email}")
                
        except Exception as e:
            logger.error(f"Failed to send tomorrow reminder: {e}")
    
    def send_whatsapp_reminder(self, db: Session, task: Task, user: User, task_details: dict):
        """Send WhatsApp reminder"""
        try:
            if user.phone:
                message = f"""
⚠️ *TASK OVERDUE ALERT*

Hello {user.full_name or user.username},

Your task is *{task_details['days_overdue']} days overdue*!

📚 *Lesson:* {task_details['lesson_name']}
📅 *Due Date:* {task_details['due_date']}
⏰ *Days Overdue:* {task_details['days_overdue']}
📊 *Progress:* {task_details['progress']}%

Please complete immediately. Further delay will trigger an automated IVR call.

_AI Video Task Management System_
                """
                
                success = send_whatsapp(user.phone, message)
                
                # Log the reminder
                log = ReminderLog(
                    task_id=task.id,
                    reminder_type="whatsapp",
                    sent_to=user.phone,
                    status="sent" if success else "failed"
                )
                db.add(log)
                db.commit()
                
        except Exception as e:
            logger.error(f"Failed to send WhatsApp reminder: {e}")
    
    def send_ivr_reminder(self, db: Session, task: Task, user: User, task_details: dict):
        """Send IVR call reminder"""
        try:
            if user.phone:
                success = trigger_ivr(user.phone, task_details)
                
                # Log the reminder
                log = ReminderLog(
                    task_id=task.id,
                    reminder_type="ivr",
                    sent_to=user.phone,
                    status="sent" if success else "failed"
                )
                db.add(log)
                db.commit()
                
        except Exception as e:
            logger.error(f"Failed to trigger IVR: {e}")

# Initialize scheduler
reminder_scheduler = ReminderScheduler()