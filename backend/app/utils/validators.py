from typing import Dict, Any, List, Optional
from datetime import date
import re

class TaskValidator:
    @staticmethod
    def validate_task_create(data: Dict[str, Any]) -> List[str]:
        """Validate task creation data"""
        errors = []
        
        # Check required fields
        required_fields = ['lesson_id', 'assigned_to', 'due_date']
        for field in required_fields:
            if field not in data:
                errors.append(f"{field} is required")
        
        if 'due_date' in data:
            try:
                due_date = datetime.strptime(data['due_date'], "%Y-%m-%d").date()
                if due_date < date.today():
                    errors.append("Due date cannot be in the past")
            except ValueError:
                errors.append("Invalid due date format")
        
        # Validate priority
        valid_priorities = ['low', 'medium', 'high']
        if 'priority' in data and data['priority'] not in valid_priorities:
            errors.append(f"Priority must be one of: {', '.join(valid_priorities)}")
        
        return errors

    @staticmethod
    def validate_stage_update(data: Dict[str, Any]) -> List[str]:
        """Validate task stage update"""
        errors = []
        
        valid_statuses = ['pending', 'in_progress', 'completed', 'blocked']
        if 'stage_status' in data and data['stage_status'] not in valid_statuses:
            errors.append(f"Status must be one of: {', '.join(valid_statuses)}")
        
        return errors

class UserValidator:
    @staticmethod
    def validate_user_create(data: Dict[str, Any]) -> List[str]:
        """Validate user creation data"""
        errors = []
        
        # Username validation
        if 'username' not in data:
            errors.append("Username is required")
        elif len(data['username']) < 3:
            errors.append("Username must be at least 3 characters")
        elif not re.match(r'^[a-zA-Z0-9_]+$', data['username']):
            errors.append("Username can only contain letters, numbers, and underscore")
        
        # Email validation
        if 'email' not in data:
            errors.append("Email is required")
        elif not re.match(r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$', data['email']):
            errors.append("Invalid email format")
        
        # Password validation
        if 'password' not in data:
            errors.append("Password is required")
        elif len(data['password']) < 6:
            errors.append("Password must be at least 6 characters")
        
        # Phone validation (optional)
        if 'phone' in data and data['phone']:
            if not re.match(r'^\+?[1-9]\d{1,14}$', data['phone']):
                errors.append("Invalid phone number format")
        
        return errors

class DateValidator:
    @staticmethod
    def validate_date_range(start_date: str, end_date: str) -> List[str]:
        """Validate date range"""
        errors = []
        
        try:
            start = datetime.strptime(start_date, "%Y-%m-%d").date()
            end = datetime.strptime(end_date, "%Y-%m-%d").date()
            
            if start > end:
                errors.append("Start date cannot be after end date")
            
            if end > date.today():
                errors.append("End date cannot be in the future")
                
        except ValueError:
            errors.append("Invalid date format. Use YYYY-MM-DD")
        
        return errors