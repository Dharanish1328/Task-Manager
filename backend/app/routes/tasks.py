from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import date, datetime
from app.core.database import get_db
from app.models.models import Task, TaskStage, User, Lesson, FileUpload
from app.schemas.schemas import (
    TaskCreate, TaskResponse, TaskUpdate,
    TaskStageResponse, TaskStageUpdate
)
from app.core.dependencies import get_current_user, get_current_admin

router = APIRouter(prefix="/tasks", tags=["Tasks"])

STAGES = [
    "AI Image Creation",
    "Image Voice-over",
    "Screen Recording",
    "Screen Voice-over",
    "AI Audio Track",
    "Video Editing"
]

# Helper function to calculate task progress
def calculate_task_progress(db: Session, task_id: int) -> dict:
    """Calculate task progress"""
    stages = db.query(TaskStage).filter(TaskStage.task_id == task_id).all()
    total = len(stages)
    if total == 0:
        return {"completed": 0, "in_progress": 0, "pending": 0, "percentage": 0}
    
    completed = sum(1 for s in stages if s.stage_status == "completed")
    in_progress = sum(1 for s in stages if s.stage_status == "in_progress")
    pending = total - completed - in_progress
    percentage = (completed / total) * 100
    
    return {
        "completed": completed,
        "in_progress": in_progress,
        "pending": pending,
        "percentage": round(percentage, 2)
    }

@router.post("/", response_model=TaskResponse)
def create_task(
    task: TaskCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin)
):
    """Create a new task (Admin only)"""
    # Verify lesson exists
    lesson = db.query(Lesson).filter(Lesson.id == task.lesson_id).first()
    if not lesson:
        raise HTTPException(status_code=404, detail="Lesson not found")
    
    # Verify assigned user exists and is a creator
    assignee = db.query(User).filter(
        User.id == task.assigned_to,
        User.role == "creator"
    ).first()
    if not assignee:
        raise HTTPException(status_code=404, detail="Creator not found")
    
    # Create task
    db_task = Task(
        lesson_id=task.lesson_id,
        assigned_to=task.assigned_to,
        assigned_by=current_user.id,
        start_date=date.today(),
        due_date=task.due_date,
        priority=task.priority,
        status="pending"
    )
    
    db.add(db_task)
    db.commit()
    db.refresh(db_task)
    
    # Create default stages
    for stage_name in STAGES:
        db_stage = TaskStage(
            task_id=db_task.id,
            stage_name=stage_name,
            stage_status="pending",
            last_updated=datetime.now()
        )
        db.add(db_stage)
    
    db.commit()
    
    # Return response with names
    return {
        "id": db_task.id,
        "lesson_id": db_task.lesson_id,
        "lesson_name": lesson.lesson_name,
        "assigned_to": db_task.assigned_to,
        "assignee_name": assignee.full_name or assignee.username,
        "assigned_by": db_task.assigned_by,
        "assigner_name": current_user.full_name or current_user.username,
        "start_date": db_task.start_date,
        "due_date": db_task.due_date,
        "status": db_task.status,
        "priority": db_task.priority,
        "created_at": db_task.created_at,
        "updated_at": db_task.updated_at,
        "progress": 0,
        "file_count": 0
    }

@router.get("/", response_model=List[TaskResponse])
def get_tasks(
    skip: int = 0,
    limit: int = 100,
    status: Optional[str] = None,
    assigned_to: Optional[int] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get tasks - filtered by role"""
    query = db.query(Task)
    
    # Filter by role
    if current_user.role == "creator":
        query = query.filter(Task.assigned_to == current_user.id)
    
    if status:
        query = query.filter(Task.status == status)
    
    if assigned_to and current_user.role == "admin":
        query = query.filter(Task.assigned_to == assigned_to)
    
    tasks = query.offset(skip).limit(limit).all()
    
    # Add lesson and assignee names
    result = []
    for task in tasks:
        lesson = db.query(Lesson).filter(Lesson.id == task.lesson_id).first()
        assignee = db.query(User).filter(User.id == task.assigned_to).first()
        assigner = db.query(User).filter(User.id == task.assigned_by).first()
        
        # Calculate progress
        progress_data = calculate_task_progress(db, task.id)
        
        # Get file count
        stages = db.query(TaskStage).filter(TaskStage.task_id == task.id).all()
        stage_ids = [s.id for s in stages]
        file_count = db.query(FileUpload).filter(FileUpload.task_stage_id.in_(stage_ids)).count() if stage_ids else 0
        
        result.append({
            "id": task.id,
            "lesson_id": task.lesson_id,
            "lesson_name": lesson.lesson_name if lesson else None,
            "assigned_to": task.assigned_to,
            "assignee_name": assignee.full_name if assignee else None,
            "assigned_by": task.assigned_by,
            "assigner_name": assigner.full_name if assigner else None,
            "start_date": task.start_date,
            "due_date": task.due_date,
            "status": task.status,
            "priority": task.priority,
            "created_at": task.created_at,
            "updated_at": task.updated_at,
            "progress": progress_data["percentage"],
            "completed_stages": progress_data["completed"],
            "in_progress_stages": progress_data["in_progress"],
            "pending_stages": progress_data["pending"],
            "file_count": file_count
        })
    
    return result

@router.get("/my-tasks", response_model=List[TaskResponse])
def get_my_tasks(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get tasks assigned to current user (for creators)"""
    tasks = db.query(Task).filter(Task.assigned_to == current_user.id).all()
    
    result = []
    for task in tasks:
        lesson = db.query(Lesson).filter(Lesson.id == task.lesson_id).first()
        
        # Calculate progress
        progress_data = calculate_task_progress(db, task.id)
        
        # Get file count
        stages = db.query(TaskStage).filter(TaskStage.task_id == task.id).all()
        stage_ids = [s.id for s in stages]
        file_count = db.query(FileUpload).filter(FileUpload.task_stage_id.in_(stage_ids)).count() if stage_ids else 0
        
        result.append({
            "id": task.id,
            "lesson_id": task.lesson_id,
            "lesson_name": lesson.lesson_name if lesson else None,
            "assigned_to": task.assigned_to,
            "assignee_name": current_user.full_name or current_user.username,
            "assigned_by": task.assigned_by,
            "assigner_name": None,
            "start_date": task.start_date,
            "due_date": task.due_date,
            "status": task.status,
            "priority": task.priority,
            "created_at": task.created_at,
            "updated_at": task.updated_at,
            "progress": progress_data["percentage"],
            "completed_stages": progress_data["completed"],
            "in_progress_stages": progress_data["in_progress"],
            "pending_stages": progress_data["pending"],
            "total_stages": len(stages),
            "file_count": file_count
        })
    
    return result

@router.get("/{task_id}", response_model=TaskResponse)
def get_task(
    task_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get task by ID with permission check"""
    task = db.query(Task).filter(Task.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    
    # Check permissions
    if current_user.role == "creator" and task.assigned_to != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to view this task")
    
    # Get related data
    lesson = db.query(Lesson).filter(Lesson.id == task.lesson_id).first()
    assignee = db.query(User).filter(User.id == task.assigned_to).first()
    assigner = db.query(User).filter(User.id == task.assigned_by).first()
    
    # Calculate progress
    progress_data = calculate_task_progress(db, task.id)
    
    # Get file count
    stages = db.query(TaskStage).filter(TaskStage.task_id == task.id).all()
    stage_ids = [s.id for s in stages]
    file_count = db.query(FileUpload).filter(FileUpload.task_stage_id.in_(stage_ids)).count() if stage_ids else 0
    
    return {
        "id": task.id,
        "lesson_id": task.lesson_id,
        "lesson_name": lesson.lesson_name if lesson else None,
        "assigned_to": task.assigned_to,
        "assignee_name": assignee.full_name or assignee.username if assignee else None,
        "assigned_by": task.assigned_by,
        "assigner_name": assigner.full_name or assigner.username if assigner else None,
        "start_date": task.start_date,
        "due_date": task.due_date,
        "status": task.status,
        "priority": task.priority,
        "created_at": task.created_at,
        "updated_at": task.updated_at,
        "progress": progress_data["percentage"],
        "completed_stages": progress_data["completed"],
        "in_progress_stages": progress_data["in_progress"],
        "pending_stages": progress_data["pending"],
        "total_stages": len(stages),
        "file_count": file_count
    }

@router.put("/{task_id}", response_model=TaskResponse)
def update_task(
    task_id: int,
    task_update: TaskUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update task"""
    task = db.query(Task).filter(Task.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    
    # Check permissions
    if current_user.role == "creator" and task.assigned_to != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to update this task")
    
    # Update fields
    if task_update.status:
        task.status = task_update.status
    if task_update.priority:
        task.priority = task_update.priority
    
    db.commit()
    db.refresh(task)
    
    return get_task(task_id, db, current_user)

@router.get("/{task_id}/stages", response_model=List[TaskStageResponse])
def get_task_stages(
    task_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get all stages for a task"""
    task = db.query(Task).filter(Task.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    
    # Check permissions
    if current_user.role == "creator" and task.assigned_to != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    stages = db.query(TaskStage).filter(TaskStage.task_id == task_id).all()
    
    # Convert to response format
    result = []
    for stage in stages:
        # Get files for this stage
        files = db.query(FileUpload).filter(FileUpload.task_stage_id == stage.id).all()
        file_info = [{
            "id": f.id,
            "file_name": f.file_name,
            "file_url": f.file_path.replace("uploads", "/uploads").replace("\\", "/"),
            "file_size": f.file_size,
            "uploaded_at": f.uploaded_at
        } for f in files]
        
        result.append({
            "id": stage.id,
            "task_id": stage.task_id,
            "stage_name": stage.stage_name,
            "stage_status": stage.stage_status,
            "notes": stage.notes,
            "file_url": stage.file_url,
            "files": file_info,
            "started_at": stage.started_at,
            "completed_at": stage.completed_at,
            "last_updated": stage.last_updated
        })
    
    return result

@router.put("/stages/{stage_id}", response_model=TaskStageResponse)
def update_task_stage(
    stage_id: int,
    stage_update: TaskStageUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update task stage status"""
    stage = db.query(TaskStage).filter(TaskStage.id == stage_id).first()
    if not stage:
        raise HTTPException(status_code=404, detail="Stage not found")
    
    # Check permissions
    task = db.query(Task).filter(Task.id == stage.task_id).first()
    if current_user.role == "creator" and task.assigned_to != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    # Update stage
    if stage_update.stage_status:
        old_status = stage.stage_status
        stage.stage_status = stage_update.stage_status
        
        # Set timestamps
        now = datetime.now()
        if stage_update.stage_status == "in_progress" and old_status != "in_progress":
            stage.started_at = now
        elif stage_update.stage_status == "completed" and old_status != "completed":
            stage.completed_at = now
    
    if stage_update.notes is not None:
        stage.notes = stage_update.notes
    
    stage.last_updated = datetime.now()
    db.commit()
    db.refresh(stage)
    
    # Update overall task status if all stages completed
    all_stages = db.query(TaskStage).filter(TaskStage.task_id == task.id).all()
    if all(s.stage_status == "completed" for s in all_stages):
        task.status = "completed"
        db.commit()
    elif any(s.stage_status == "in_progress" for s in all_stages):
        if task.status != "in_progress":
            task.status = "in_progress"
            db.commit()
    
    # Get files for this stage
    files = db.query(FileUpload).filter(FileUpload.task_stage_id == stage.id).all()
    file_info = [{
        "id": f.id,
        "file_name": f.file_name,
        "file_url": f.file_path.replace("uploads", "/uploads").replace("\\", "/"),
        "file_size": f.file_size,
        "uploaded_at": f.uploaded_at
    } for f in files]
    
    return {
        "id": stage.id,
        "task_id": stage.task_id,
        "stage_name": stage.stage_name,
        "stage_status": stage.stage_status,
        "notes": stage.notes,
        "file_url": stage.file_url,
        "files": file_info,
        "started_at": stage.started_at,
        "completed_at": stage.completed_at,
        "last_updated": stage.last_updated
    }

@router.delete("/{task_id}")
def delete_task(
    task_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin)
):
    """Delete task (Admin only)"""
    task = db.query(Task).filter(Task.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    
    db.delete(task)
    db.commit()
    
    return {"message": "Task deleted successfully"}