from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, and_
from typing import List, Optional
from datetime import date, timedelta, datetime
from app.core.database import get_db
from app.models.models import Task, TaskStage, User, Lesson, Subject, Chapter
from app.core.dependencies import get_current_user, get_current_admin

router = APIRouter(prefix="/reports", tags=["Reports"])

@router.get("/admin/stats")
def get_admin_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin)
):
    """Get admin dashboard stats"""
    
    # User stats
    total_users = db.query(User).count()
    total_admins = db.query(User).filter(User.role == "admin").count()
    total_creators = db.query(User).filter(User.role == "creator").count()
    active_users = db.query(User).filter(User.is_active == True).count()
    
    # Task stats
    total_tasks = db.query(Task).count()
    completed_tasks = db.query(Task).filter(Task.status == "completed").count()
    in_progress_tasks = db.query(Task).filter(Task.status == "in_progress").count()
    pending_tasks = db.query(Task).filter(Task.status == "pending").count()
    
    today = date.today()
    overdue_tasks = db.query(Task).filter(
        Task.due_date < today,
        Task.status != "completed"
    ).count()
    
    # Course stats
    total_subjects = db.query(Subject).count()
    total_chapters = db.query(Chapter).count()
    total_lessons = db.query(Lesson).count()
    
    return {
        "totalUsers": total_users,
        "totalAdmins": total_admins,
        "totalCreators": total_creators,
        "activeUsers": active_users,
        "totalTasks": total_tasks,
        "completedTasks": completed_tasks,
        "inProgressTasks": in_progress_tasks,
        "pendingTasks": pending_tasks,
        "overdueTasks": overdue_tasks,
        "totalSubjects": total_subjects,
        "totalChapters": total_chapters,
        "totalLessons": total_lessons
    }

@router.get("/creator-stats")
def get_creator_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get stats for current creator"""
    
    total_tasks = db.query(Task).filter(Task.assigned_to == current_user.id).count()
    completed_tasks = db.query(Task).filter(
        Task.assigned_to == current_user.id,
        Task.status == "completed"
    ).count()
    
    today = date.today()
    overdue_tasks = db.query(Task).filter(
        Task.assigned_to == current_user.id,
        Task.due_date < today,
        Task.status != "completed"
    ).count()
    
    in_progress = db.query(Task).filter(
        Task.assigned_to == current_user.id,
        Task.status == "in_progress"
    ).count()
    
    pending = db.query(Task).filter(
        Task.assigned_to == current_user.id,
        Task.status == "pending"
    ).count()
    
    # Calculate completion rate
    completion_rate = (completed_tasks / total_tasks * 100) if total_tasks > 0 else 0
    
    return {
        "totalTasks": total_tasks,
        "completedTasks": completed_tasks,
        "inProgressTasks": in_progress,
        "pendingTasks": pending,
        "overdueTasks": overdue_tasks,
        "completionRate": round(completion_rate, 2)
    }

@router.get("/stage-progress")
def get_stage_progress(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get progress for each stage"""
    
    stages = [
        "AI Image Creation",
        "Image Voice-over",
        "Screen Recording",
        "Screen Voice-over",
        "AI Audio Track",
        "Video Editing"
    ]
    
    result = []
    
    for stage_name in stages:
        query = db.query(TaskStage).filter(TaskStage.stage_name == stage_name)
        
        # Filter by user if creator
        if current_user.role == "creator":
            query = query.join(Task).filter(Task.assigned_to == current_user.id)
        
        total = query.count()
        completed = query.filter(TaskStage.stage_status == "completed").count()
        in_progress = query.filter(TaskStage.stage_status == "in_progress").count()
        pending = total - completed - in_progress
        
        completion_rate = (completed / total * 100) if total > 0 else 0
        
        result.append({
            "stage_name": stage_name,
            "total": total,
            "completed": completed,
            "in_progress": in_progress,
            "pending": pending,
            "completion_rate": round(completion_rate, 2)
        })
    
    return result

@router.get("/user-performance")
def get_user_performance(
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin)
):
    """Get performance metrics for all users (Admin only)"""
    
    creators = db.query(User).filter(User.role == "creator").all()
    result = []
    
    for creator in creators:
        tasks = db.query(Task).filter(Task.assigned_to == creator.id).all()
        
        total = len(tasks)
        completed = sum(1 for t in tasks if t.status == "completed")
        in_progress = sum(1 for t in tasks if t.status == "in_progress")
        pending = total - completed - in_progress
        
        today = date.today()
        overdue = sum(1 for t in tasks if t.status != "completed" and t.due_date < today)
        
        completion_rate = (completed / total * 100) if total > 0 else 0
        
        # Calculate average completion days
        completion_times = []
        for task in tasks:
            if task.status == "completed":
                stages = db.query(TaskStage).filter(TaskStage.task_id == task.id).all()
                if stages:
                    completed_stages = [s for s in stages if s.completed_at]
                    if completed_stages:
                        last_completed = max(s.completed_at for s in completed_stages)
                        days_taken = (last_completed.date() - task.start_date).days
                        if days_taken >= 0:
                            completion_times.append(days_taken)
        
        avg_days = sum(completion_times) / len(completion_times) if completion_times else 0
        
        result.append({
            "user_id": creator.id,
            "user_name": creator.full_name or creator.username,
            "email": creator.email,
            "total_tasks": total,
            "completed_tasks": completed,
            "in_progress_tasks": in_progress,
            "pending_tasks": pending,
            "overdue_tasks": overdue,
            "completion_rate": round(completion_rate, 2),
            "avg_completion_days": round(avg_days, 1)
        })
    
    return result

@router.get("/delayed-tasks")
def get_delayed_tasks(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get all delayed tasks"""
    
    today = date.today()
    query = db.query(Task, User, Lesson).join(
        User, User.id == Task.assigned_to
    ).join(
        Lesson, Lesson.id == Task.lesson_id
    ).filter(
        Task.due_date < today,
        Task.status != "completed"
    )
    
    if current_user.role == "creator":
        query = query.filter(Task.assigned_to == current_user.id)
    
    results = query.all()
    delayed_tasks = []
    
    for task, user, lesson in results:
        days_delayed = (today - task.due_date).days
        
        # Get current stage
        current_stage = db.query(TaskStage).filter(
            TaskStage.task_id == task.id,
            TaskStage.stage_status != "completed"
        ).first()
        
        # Calculate progress
        stages = db.query(TaskStage).filter(TaskStage.task_id == task.id).all()
        completed_stages = sum(1 for s in stages if s.stage_status == "completed")
        progress = (completed_stages / len(stages) * 100) if stages else 0
        
        delayed_tasks.append({
            "task_id": task.id,
            "lesson_name": lesson.lesson_name,
            "creator_name": user.full_name or user.username,
            "creator_id": user.id,
            "due_date": task.due_date.isoformat(),
            "days_delayed": days_delayed,
            "current_stage": current_stage.stage_name if current_stage else "Unknown",
            "priority": task.priority,
            "progress": round(progress, 2),
            "status": task.status
        })
    
    return delayed_tasks

@router.get("/task-summary")
def get_task_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin)
):
    """Get task summary by status (Admin only)"""
    
    total = db.query(Task).count()
    completed = db.query(Task).filter(Task.status == "completed").count()
    in_progress = db.query(Task).filter(Task.status == "in_progress").count()
    pending = db.query(Task).filter(Task.status == "pending").count()
    
    today = date.today()
    overdue = db.query(Task).filter(
        Task.due_date < today,
        Task.status != "completed"
    ).count()
    
    return {
        "total": total,
        "completed": completed,
        "in_progress": in_progress,
        "pending": pending,
        "overdue": overdue,
        "completion_rate": round((completed / total * 100), 2) if total > 0 else 0
    }