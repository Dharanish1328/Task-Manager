from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.models.models import Chapter, Lesson, User
from app.schemas.schemas import ChapterCreate, ChapterResponse, LessonResponse
from app.core.dependencies import get_current_admin, get_current_user

router = APIRouter(prefix="/chapters", tags=["Chapters"])

@router.get("/", response_model=List[ChapterResponse])
def get_chapters(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get all chapters"""
    chapters = db.query(Chapter).offset(skip).limit(limit).all()
    return chapters

@router.get("/{chapter_id}", response_model=ChapterResponse)
def get_chapter(
    chapter_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get chapter by ID"""
    chapter = db.query(Chapter).filter(Chapter.id == chapter_id).first()
    if not chapter:
        raise HTTPException(status_code=404, detail="Chapter not found")
    return chapter

@router.get("/{chapter_id}/lessons", response_model=List[LessonResponse])
def get_chapter_lessons(
    chapter_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get all lessons for a chapter"""
    lessons = db.query(Lesson).filter(Lesson.chapter_id == chapter_id).all()
    return lessons

@router.post("/", response_model=ChapterResponse)
def create_chapter(
    chapter: ChapterCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin)
):
    """Create a new chapter (Admin only)"""
    db_chapter = Chapter(
        subject_id=chapter.subject_id,
        chapter_name=chapter.chapter_name,
        description=chapter.description,
        order_index=chapter.order_index
    )
    db.add(db_chapter)
    db.commit()
    db.refresh(db_chapter)
    return db_chapter

@router.put("/{chapter_id}", response_model=ChapterResponse)
def update_chapter(
    chapter_id: int,
    chapter: ChapterCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin)
):
    """Update chapter (Admin only)"""
    db_chapter = db.query(Chapter).filter(Chapter.id == chapter_id).first()
    if not db_chapter:
        raise HTTPException(status_code=404, detail="Chapter not found")
    
    db_chapter.chapter_name = chapter.chapter_name
    db_chapter.description = chapter.description
    db_chapter.order_index = chapter.order_index
    db.commit()
    db.refresh(db_chapter)
    return db_chapter

@router.delete("/{chapter_id}")
def delete_chapter(
    chapter_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin)
):
    """Delete chapter (Admin only)"""
    db_chapter = db.query(Chapter).filter(Chapter.id == chapter_id).first()
    if not db_chapter:
        raise HTTPException(status_code=404, detail="Chapter not found")
    
    db.delete(db_chapter)
    db.commit()
    return {"message": "Chapter deleted successfully"}