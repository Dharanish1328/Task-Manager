from pydantic import BaseModel, EmailStr, Field
from datetime import date, datetime
from typing import Optional, List
from enum import Enum

# Enums for Pydantic
class UserRole(str, Enum):
    ADMIN = "admin"
    CREATOR = "creator"

class TaskStatus(str, Enum):
    PENDING = "pending"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"
    OVERDUE = "overdue"

class StageName(str, Enum):
    AI_IMAGE = "AI Image Creation"
    IMAGE_VOICEOVER = "Image Voice-over"
    SCREEN_RECORDING = "Screen Recording"
    SCREEN_VOICEOVER = "Screen Voice-over"
    AI_AUDIO = "AI Audio Track"
    VIDEO_EDITING = "Video Editing"

class StageStatus(str, Enum):
    PENDING = "pending"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"
    BLOCKED = "blocked"

# User Schemas
class UserBase(BaseModel):
    username: str
    email: EmailStr
    full_name: Optional[str] = None
    phone: Optional[str] = None
    role: UserRole = UserRole.CREATOR

class UserCreate(UserBase):
    password: str

class UserLogin(BaseModel):
    username: str
    password: str

class UserResponse(UserBase):
    id: int
    is_active: bool
    created_at: datetime
    
    class Config:
        from_attributes = True

class TokenResponse(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse

# Subject Schemas
class SubjectBase(BaseModel):
    subject_name: str
    description: Optional[str] = None

class SubjectCreate(SubjectBase):
    pass

class SubjectResponse(SubjectBase):
    id: int
    created_by: int
    created_at: datetime
    
    class Config:
        from_attributes = True

# Chapter Schemas
class ChapterBase(BaseModel):
    chapter_name: str
    description: Optional[str] = None
    order_index: Optional[int] = None

class ChapterCreate(ChapterBase):
    subject_id: int

class ChapterResponse(ChapterBase):
    id: int
    subject_id: int
    created_at: datetime
    
    class Config:
        from_attributes = True

# Lesson Schemas
class LessonBase(BaseModel):
    lesson_name: str
    description: Optional[str] = None
    duration_minutes: Optional[int] = None
    order_index: Optional[int] = None

class LessonCreate(LessonBase):
    chapter_id: int

class LessonResponse(LessonBase):
    id: int
    chapter_id: int
    created_at: datetime
    
    class Config:
        from_attributes = True

# Task Schemas
class TaskBase(BaseModel):
    lesson_id: int
    assigned_to: int
    due_date: date
    priority: str = "medium"

class TaskCreate(TaskBase):
    pass

class TaskUpdate(BaseModel):
    status: Optional[TaskStatus] = None
    priority: Optional[str] = None

class TaskResponse(BaseModel):
    id: int
    lesson_id: int
    assigned_to: int
    assigned_by: int
    start_date: date
    due_date: date
    status: TaskStatus
    priority: str
    created_at: datetime
    updated_at: datetime
    lesson_name: Optional[str] = None
    assignee_name: Optional[str] = None
    
    class Config:
        from_attributes = True

# Task Stage Schemas
class TaskStageBase(BaseModel):
    stage_name: StageName
    stage_status: StageStatus = StageStatus.PENDING
    notes: Optional[str] = None

class TaskStageCreate(TaskStageBase):
    task_id: int

class TaskStageUpdate(BaseModel):
    stage_status: Optional[StageStatus] = None
    notes: Optional[str] = None
    file_url: Optional[str] = None

class TaskStageResponse(TaskStageBase):
    id: int
    task_id: int
    file_url: Optional[str] = None
    started_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None
    last_updated: datetime
    
    class Config:
        from_attributes = True

# Reminder Log Schemas
class ReminderLogBase(BaseModel):
    reminder_type: str
    sent_to: str

class ReminderLogCreate(ReminderLogBase):
    task_id: int

class ReminderLogResponse(ReminderLogBase):
    id: int
    task_id: int
    sent_at: datetime
    status: str
    
    class Config:
        from_attributes = True

# Report Schemas
class TaskProgressReport(BaseModel):
    total_tasks: int
    completed_tasks: int
    pending_tasks: int
    overdue_tasks: int
    completion_rate: float

class StageProgressReport(BaseModel):
    stage_name: str
    total: int
    completed: int
    completion_rate: float