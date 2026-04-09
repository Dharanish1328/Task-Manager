from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.models import User
from app.schemas.schemas import UserResponse
from app.core.security import verify_password, get_password_hash
from app.core.dependencies import get_current_user
from pydantic import BaseModel
from typing import Optional

router = APIRouter(prefix="/users", tags=["Profile"])

class ProfileUpdate(BaseModel):
    full_name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    current_password: Optional[str] = None
    new_password: Optional[str] = None

@router.put("/profile", response_model=UserResponse)
def update_profile(
    profile: ProfileUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update current user's profile"""
    
    # Check if email is already taken
    if profile.email and profile.email != current_user.email:
        existing_user = db.query(User).filter(User.email == profile.email).first()
        if existing_user:
            raise HTTPException(status_code=400, detail="Email already registered")
        current_user.email = profile.email
    
    # Update other fields
    if profile.full_name:
        current_user.full_name = profile.full_name
    if profile.phone:
        current_user.phone = profile.phone
    
    # Change password if provided
    if profile.current_password and profile.new_password:
        if not verify_password(profile.current_password, current_user.password_hash):
            raise HTTPException(status_code=400, detail="Current password is incorrect")
        
        if len(profile.new_password) < 6:
            raise HTTPException(status_code=400, detail="New password must be at least 6 characters")
        
        current_user.password_hash = get_password_hash(profile.new_password)
    
    db.commit()
    db.refresh(current_user)
    
    return current_user