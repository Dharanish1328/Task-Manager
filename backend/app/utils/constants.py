from enum import Enum

# Workflow Stages
WORKFLOW_STAGES = [
    "AI Image Creation",
    "Image Voice-over",
    "Screen Recording",
    "Screen Voice-over",
    "AI Audio Track",
    "Video Editing"
]

# Reminder escalation days
REMINDER_DAYS = {
    "email": 1,      # Send email after 1 day overdue
    "whatsapp": 2,    # Send WhatsApp after 2 days overdue
    "ivr": 5         # Trigger IVR after 5 days overdue
}

# File upload settings
MAX_FILE_SIZE = 100 * 1024 * 1024  # 100MB
ALLOWED_FILE_TYPES = {
    'image': ['jpg', 'jpeg', 'png', 'gif', 'bmp'],
    'video': ['mp4', 'mov', 'avi', 'mkv', 'webm'],
    'audio': ['mp3', 'wav', 'ogg', 'm4a'],
    'document': ['pdf', 'doc', 'docx', 'txt']
}

# Task status
class TaskStatus(str, Enum):
    PENDING = "pending"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"
    OVERDUE = "overdue"
    BLOCKED = "blocked"

# Stage status
class StageStatus(str, Enum):
    PENDING = "pending"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"
    BLOCKED = "blocked"

# Priority levels
class Priority(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"

# User roles
class UserRole(str, Enum):
    ADMIN = "admin"
    CREATOR = "creator"

# Reminder types
class ReminderType(str, Enum):
    EMAIL = "email"
    WHATSAPP = "whatsapp"
    IVR = "ivr"

# Pagination defaults
DEFAULT_PAGE_SIZE = 20
MAX_PAGE_SIZE = 100

# Cache keys
CACHE_KEYS = {
    "DASHBOARD_STATS": "dashboard:stats:{}",
    "USER_TASKS": "user:tasks:{}",
    "TASK_DETAIL": "task:detail:{}"
}

# Error messages
ERROR_MESSAGES = {
    "NOT_FOUND": "Resource not found",
    "UNAUTHORIZED": "Unauthorized access",
    "FORBIDDEN": "Access forbidden",
    "VALIDATION_ERROR": "Validation error",
    "DUPLICATE_ENTRY": "Duplicate entry",
    "DATABASE_ERROR": "Database error",
    "FILE_TOO_LARGE": "File size exceeds limit",
    "INVALID_FILE_TYPE": "Invalid file type"
}