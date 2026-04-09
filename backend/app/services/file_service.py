import os
from pathlib import Path
from datetime import datetime
import logging

logger = logging.getLogger(__name__)

class FileService:
    def __init__(self, upload_dir: str = "uploads"):
        self.upload_dir = Path(upload_dir)
        self._ensure_directories()
    
    def _ensure_directories(self):
        """Create upload directories if they don't exist"""
        directories = [
            self.upload_dir,
            self.upload_dir / "images",
            self.upload_dir / "videos",
            self.upload_dir / "audio",
            self.upload_dir / "documents",
            self.upload_dir / "temp"
        ]
        
        for directory in directories:
            directory.mkdir(parents=True, exist_ok=True)
            logger.info(f"Ensured directory exists: {directory}")

# Create singleton instance
file_service = FileService()