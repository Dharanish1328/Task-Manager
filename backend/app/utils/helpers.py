import re
from datetime import datetime, date, timedelta
from typing import Optional, Dict, Any
import hashlib
import os

def validate_email(email: str) -> bool:
    """Validate email format"""
    pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    return re.match(pattern, email) is not None

def validate_phone(phone: str) -> bool:
    """Validate phone number format"""
    pattern = r'^\+?[1-9]\d{1,14}$'  # E.164 format
    return re.match(pattern, phone) is not None

def calculate_days_overdue(due_date: date) -> int:
    """Calculate days overdue"""
    today = date.today()
    if today > due_date:
        return (today - due_date).days
    return 0

def get_reminder_level(days_overdue: int) -> str:
    """Get reminder level based on days overdue"""
    if days_overdue >= 5:
        return "ivr"
    elif days_overdue >= 2:
        return "whatsapp"
    elif days_overdue >= 1:
        return "email"
    return "none"

def format_file_size(size_bytes: int) -> str:
    """Format file size to human readable format"""
    for unit in ['B', 'KB', 'MB', 'GB']:
        if size_bytes < 1024.0:
            return f"{size_bytes:.1f} {unit}"
        size_bytes /= 1024.0
    return f"{size_bytes:.1f} TB"

def generate_unique_filename(original_filename: str) -> str:
    """Generate unique filename"""
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    hash_obj = hashlib.md5(f"{original_filename}{timestamp}".encode())
    file_hash = hash_obj.hexdigest()[:8]
    
    name, ext = os.path.splitext(original_filename)
    return f"{name}_{timestamp}_{file_hash}{ext}"

def parse_date_range(start_date: Optional[str], end_date: Optional[str]) -> Dict[str, date]:
    """Parse and validate date range"""
    today = date.today()
    
    if start_date:
        start = datetime.strptime(start_date, "%Y-%m-%d").date()
    else:
        start = today - timedelta(days=30)
    
    if end_date:
        end = datetime.strptime(end_date, "%Y-%m-%d").date()
    else:
        end = today
    
    return {"start": start, "end": end}

def sanitize_filename(filename: str) -> str:
    """Sanitize filename to prevent path traversal"""
    # Remove any path components
    filename = os.path.basename(filename)
    # Remove any non-alphanumeric characters except . - _
    filename = re.sub(r'[^a-zA-Z0-9._-]', '', filename)
    return filename

def generate_task_summary(task_data: Dict[str, Any]) -> str:
    """Generate human-readable task summary"""
    stages = task_data.get('stages', [])
    completed_stages = sum(1 for s in stages if s.get('status') == 'completed')
    total_stages = len(stages)
    
    return f"""
Task Summary:
-------------
Lesson: {task_data.get('lesson_name')}
Assigned To: {task_data.get('assignee_name')}
Due Date: {task_data.get('due_date')}
Status: {task_data.get('status')}
Progress: {completed_stages}/{total_stages} stages completed
    """