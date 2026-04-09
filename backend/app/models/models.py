from sqlalchemy import Column, Integer, String, Date, DateTime, ForeignKey, Enum, Text, Boolean, TIMESTAMP
from sqlalchemy.orm import relationship
from app.core.database import Base
from datetime import datetime
import enum

class UserRole(str, enum.Enum):
    ADMIN = "admin"
    CREATOR = "creator"

class TaskStatus(str, enum.Enum):
    PENDING = "pending"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"
    OVERDUE = "overdue"

class StageName(str, enum.Enum):
    AI_IMAGE = "AI Image Creation"
    IMAGE_VOICEOVER = "Image Voice-over"
    SCREEN_RECORDING = "Screen Recording"
    SCREEN_VOICEOVER = "Screen Voice-over"
    AI_AUDIO = "AI Audio Track"
    VIDEO_EDITING = "Video Editing"

class StageStatus(str, enum.Enum):
    PENDING = "pending"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"
    BLOCKED = "blocked"

class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(50), unique=True, nullable=False)
    email = Column(String(100), unique=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    phone = Column(String(20))
    full_name = Column(String(100))
    role = Column(Enum(UserRole), default=UserRole.CREATOR)
    is_active = Column(Boolean, default=True)
    created_at = Column(TIMESTAMP, default=datetime.utcnow)
    updated_at = Column(TIMESTAMP, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    assigned_tasks = relationship("Task", foreign_keys="Task.assigned_to", back_populates="assignee")
    created_tasks = relationship("Task", foreign_keys="Task.assigned_by", back_populates="assigner")
    file_uploads = relationship("FileUpload", back_populates="uploader")

class Subject(Base):
    __tablename__ = "subjects"
    
    id = Column(Integer, primary_key=True, index=True)
    subject_name = Column(String(100), nullable=False)
    description = Column(Text)
    created_by = Column(Integer, ForeignKey("users.id"))
    created_at = Column(TIMESTAMP, default=datetime.utcnow)
    
    # Relationships
    chapters = relationship("Chapter", back_populates="subject", cascade="all, delete-orphan")

class Chapter(Base):
    __tablename__ = "chapters"
    
    id = Column(Integer, primary_key=True, index=True)
    subject_id = Column(Integer, ForeignKey("subjects.id", ondelete="CASCADE"), nullable=False)
    chapter_name = Column(String(100), nullable=False)
    description = Column(Text)
    order_index = Column(Integer)
    created_at = Column(TIMESTAMP, default=datetime.utcnow)
    
    # Relationships
    subject = relationship("Subject", back_populates="chapters")
    lessons = relationship("Lesson", back_populates="chapter", cascade="all, delete-orphan")

class Lesson(Base):
    __tablename__ = "lessons"
    
    id = Column(Integer, primary_key=True, index=True)
    chapter_id = Column(Integer, ForeignKey("chapters.id", ondelete="CASCADE"), nullable=False)
    lesson_name = Column(String(200), nullable=False)
    description = Column(Text)
    duration_minutes = Column(Integer)
    order_index = Column(Integer)
    created_at = Column(TIMESTAMP, default=datetime.utcnow)
    
    # Relationships
    chapter = relationship("Chapter", back_populates="lessons")
    tasks = relationship("Task", back_populates="lesson", cascade="all, delete-orphan")

class Task(Base):
    __tablename__ = "tasks"
    
    id = Column(Integer, primary_key=True, index=True)
    lesson_id = Column(Integer, ForeignKey("lessons.id"), nullable=False)
    assigned_to = Column(Integer, ForeignKey("users.id"), nullable=False)
    assigned_by = Column(Integer, ForeignKey("users.id"), nullable=False)
    start_date = Column(Date, nullable=False)
    due_date = Column(Date, nullable=False)
    status = Column(Enum(TaskStatus), default=TaskStatus.PENDING)
    priority = Column(Enum("low", "medium", "high"), default="medium")
    created_at = Column(TIMESTAMP, default=datetime.utcnow)
    updated_at = Column(TIMESTAMP, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    lesson = relationship("Lesson", back_populates="tasks")
    assignee = relationship("User", foreign_keys=[assigned_to], back_populates="assigned_tasks")
    assigner = relationship("User", foreign_keys=[assigned_by], back_populates="created_tasks")
    stages = relationship("TaskStage", back_populates="task", cascade="all, delete-orphan")
    reminder_logs = relationship("ReminderLog", back_populates="task", cascade="all, delete-orphan")

class TaskStage(Base):
    __tablename__ = "task_stages"
    
    id = Column(Integer, primary_key=True, index=True)
    task_id = Column(Integer, ForeignKey("tasks.id", ondelete="CASCADE"), nullable=False)
    stage_name = Column(Enum(StageName), nullable=False)
    stage_status = Column(Enum(StageStatus), default=StageStatus.PENDING)
    notes = Column(Text)
    file_url = Column(String(500))
    started_at = Column(TIMESTAMP)
    completed_at = Column(TIMESTAMP)
    last_updated = Column(TIMESTAMP, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    task = relationship("Task", back_populates="stages")
    file_uploads = relationship("FileUpload", back_populates="task_stage", cascade="all, delete-orphan")

class ReminderLog(Base):
    __tablename__ = "reminder_logs"
    
    id = Column(Integer, primary_key=True, index=True)
    task_id = Column(Integer, ForeignKey("tasks.id", ondelete="CASCADE"), nullable=False)
    reminder_type = Column(Enum("email", "whatsapp", "ivr"), nullable=False)
    sent_to = Column(String(100), nullable=False)
    sent_at = Column(TIMESTAMP, default=datetime.utcnow)
    status = Column(Enum("sent", "failed", "pending"), default="sent")
    response_message = Column(Text)
    
    # Relationships
    task = relationship("Task", back_populates="reminder_logs")

class FileUpload(Base):
    __tablename__ = "file_uploads"
    
    id = Column(Integer, primary_key=True, index=True)
    task_stage_id = Column(Integer, ForeignKey("task_stages.id", ondelete="CASCADE"), nullable=False)
    file_name = Column(String(255), nullable=False)
    file_path = Column(String(500), nullable=False)
    file_size = Column(Integer)
    uploaded_by = Column(Integer, ForeignKey("users.id"))
    uploaded_at = Column(TIMESTAMP, default=datetime.utcnow)
    
    # Relationships
    task_stage = relationship("TaskStage", back_populates="file_uploads")
    uploader = relationship("User", back_populates="file_uploads")