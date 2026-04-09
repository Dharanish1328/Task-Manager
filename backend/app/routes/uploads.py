from fastapi import APIRouter, UploadFile, File, Form, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.models import TaskStage, FileUpload, User, Task
from app.services.file_service import file_service
from app.core.dependencies import get_current_user, get_current_admin  # Add this import
import os
import shutil
from datetime import datetime
import aiofiles
from pathlib import Path
from typing import List

router = APIRouter(prefix="/upload", tags=["Uploads"])

@router.post("/task/{task_id}/stage/{stage_id}")
async def upload_stage_file(
    task_id: int,
    stage_id: int,
    file: UploadFile = File(...),
    stage_name: str = Form(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Upload file for a task stage"""
    
    # Verify stage exists and belongs to task
    stage = db.query(TaskStage).filter(
        TaskStage.id == stage_id,
        TaskStage.task_id == task_id
    ).first()
    
    if not stage:
        raise HTTPException(status_code=404, detail="Stage not found")
    
    # Check file size (max 100MB)
    file_size = 0
    content = await file.read()
    file_size = len(content)
    
    if file_size > 100 * 1024 * 1024:  # 100MB
        raise HTTPException(status_code=400, detail="File size exceeds maximum allowed size of 100MB")
    
    # Validate file type
    allowed_types = {
        'image': ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'svg'],
        'video': ['mp4', 'mov', 'avi', 'mkv', 'webm', 'flv'],
        'audio': ['mp3', 'wav', 'ogg', 'm4a', 'aac'],
        'document': ['pdf', 'doc', 'docx', 'txt', 'ppt', 'pptx', 'xls', 'xlsx']
    }
    
    ext = file.filename.split('.')[-1].lower()
    file_type = "unknown"
    for ftype, extensions in allowed_types.items():
        if ext in extensions:
            file_type = ftype
            break
    
    if file_type == "unknown":
        raise HTTPException(status_code=400, detail=f"File type .{ext} not allowed")
    
    # Create directory structure
    upload_dir = Path("uploads")
    sub_dir = "images" if "image" in stage_name.lower() else \
              "videos" if "recording" in stage_name.lower() or "video" in stage_name.lower() else \
              "audio" if "audio" in stage_name.lower() or "voice" in stage_name.lower() else \
              "documents"
    
    task_dir = upload_dir / sub_dir / f"task_{task_id}"
    task_dir.mkdir(parents=True, exist_ok=True)
    
    # Generate unique filename
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    safe_filename = f"{timestamp}_{file.filename.replace(' ', '_')}"
    file_path = task_dir / safe_filename
    
    # Save file
    async with aiofiles.open(file_path, 'wb') as out_file:
        await out_file.write(content)
    
    # Create file URL
    file_url = f"/uploads/{sub_dir}/task_{task_id}/{safe_filename}"
    
    # Update stage with file URL
    stage.file_url = file_url
    stage.last_updated = datetime.now()
    
    # Save file record in database
    db_file = FileUpload(
        task_stage_id=stage_id,
        file_name=file.filename,
        file_path=str(file_path),
        file_size=file_size,
        uploaded_by=current_user.id,
        uploaded_at=datetime.now()
    )
    
    db.add(db_file)
    db.commit()
    
    return {
        "message": "File uploaded successfully",
        "file_url": file_url,
        "file_name": file.filename,
        "file_size": file_size,
        "file_type": file_type
    }

@router.get("/stage/{stage_id}/files")
def get_stage_files(
    stage_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get all files for a stage"""
    files = db.query(FileUpload).filter(
        FileUpload.task_stage_id == stage_id
    ).all()
    
    return [{
        "id": f.id,
        "file_name": f.file_name,
        "file_url": f.file_path.replace("uploads", "/uploads").replace("\\", "/"),
        "file_size": f.file_size,
        "uploaded_at": f.uploaded_at,
        "uploaded_by": f.uploaded_by
    } for f in files]

@router.get("/task/{task_id}/files")
def get_task_files(
    task_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get all files for a task"""
    stages = db.query(TaskStage).filter(TaskStage.task_id == task_id).all()
    stage_ids = [s.id for s in stages]
    
    files = db.query(FileUpload).filter(
        FileUpload.task_stage_id.in_(stage_ids)
    ).all()
    
    result = []
    for file in files:
        stage = db.query(TaskStage).filter(TaskStage.id == file.task_stage_id).first()
        result.append({
            "id": file.id,
            "file_name": file.file_name,
            "file_url": file.file_path.replace("uploads", "/uploads").replace("\\", "/"),
            "file_size": file.file_size,
            "stage_name": stage.stage_name if stage else "Unknown",
            "uploaded_at": file.uploaded_at,
            "uploaded_by": file.uploaded_by
        })
    
    return result

@router.delete("/file/{file_id}")
def delete_file(
    file_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Delete uploaded file"""
    file_record = db.query(FileUpload).filter(
        FileUpload.id == file_id,
        FileUpload.uploaded_by == current_user.id
    ).first()
    
    if not file_record:
        raise HTTPException(status_code=404, detail="File not found or not authorized")
    
    # Delete from filesystem
    file_path = Path(file_record.file_path)
    if file_path.exists():
        file_path.unlink()
    
    # Delete from database
    db.delete(file_record)
    db.commit()
    
    return {"message": "File deleted successfully"}

@router.get("/admin/all-files")
def get_all_files(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin),
    skip: int = 0,
    limit: int = 100
):
    """Get all uploaded files (Admin only)"""
    files = db.query(FileUpload).order_by(
        FileUpload.uploaded_at.desc()
    ).offset(skip).limit(limit).all()
    
    result = []
    for file in files:
        stage = db.query(TaskStage).filter(TaskStage.id == file.task_stage_id).first()
        task = db.query(Task).filter(Task.id == stage.task_id).first() if stage else None
        uploader = db.query(User).filter(User.id == file.uploaded_by).first()
        
        result.append({
            "id": file.id,
            "file_name": file.file_name,
            "file_url": file.file_path.replace("uploads", "/uploads").replace("\\", "/"),
            "file_size": file.file_size,
            "stage_name": stage.stage_name if stage else "Unknown",
            "task_id": stage.task_id if stage else None,
            "uploaded_by_name": uploader.full_name or uploader.username if uploader else "Unknown",
            "uploaded_at": file.uploaded_at
        })
    
    return result