from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime, timedelta
from app.core.database import get_db
from app.models.models import ReminderLog, Task, User
from app.core.dependencies import get_current_admin, get_current_user
from pydantic import BaseModel

router = APIRouter(prefix="/reminders", tags=["Reminders"])

class ReminderLogResponse(BaseModel):
    id: int
    task_id: int
    task_name: str
    reminder_type: str
    sent_to: str
    sent_at: datetime
    status: str

    class Config:
        from_attributes = True

@router.get("/logs", response_model=List[ReminderLogResponse])
def get_reminder_logs(
    days: int = 7,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin)
):
    """Get reminder logs for last N days (Admin only)"""
    cutoff_date = datetime.now() - timedelta(days=days)
    
    logs = db.query(ReminderLog).filter(
        ReminderLog.sent_at >= cutoff_date
    ).order_by(ReminderLog.sent_at.desc()).all()
    
    result = []
    for log in logs:
        task = db.query(Task).filter(Task.id == log.task_id).first()
        result.append({
            "id": log.id,
            "task_id": log.task_id,
            "task_name": task.lesson.lesson_name if task else "Unknown",
            "reminder_type": log.reminder_type,
            "sent_to": log.sent_to,
            "sent_at": log.sent_at,
            "status": log.status
        })
    
    return result

@router.get("/stats")
def get_reminder_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin)
):
    """Get reminder statistics (Admin only)"""
    total = db.query(ReminderLog).count()
    email_count = db.query(ReminderLog).filter(ReminderLog.reminder_type == "email").count()
    whatsapp_count = db.query(ReminderLog).filter(ReminderLog.reminder_type == "whatsapp").count()
    ivr_count = db.query(ReminderLog).filter(ReminderLog.reminder_type == "ivr").count()
    
    today = datetime.now().date()
    today_count = db.query(ReminderLog).filter(
        ReminderLog.sent_at >= today
    ).count()
    
    return {
        "total": total,
        "email": email_count,
        "whatsapp": whatsapp_count,
        "ivr": ivr_count,
        "today": today_count
    }