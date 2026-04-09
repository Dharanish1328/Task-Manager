from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import uvicorn
import os

from app.core.database import engine, Base
from app.services.reminder_service import reminder_scheduler
from app.services.file_service import file_service

# Create database tables
Base.metadata.create_all(bind=engine)

# Initialize FastAPI
app = FastAPI(
    title="AI Video Tutorial Task Manager",
    description="Task Management System for AI Video Creation Workflow",
    version="1.0.0"
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # React app
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Import routers
from app.routes import auth, tasks, subjects, chapters, lessons, users, reports, profile, reminders, uploads

# Include routers
app.include_router(auth.router)
app.include_router(tasks.router)
app.include_router(subjects.router)
app.include_router(chapters.router)
app.include_router(lessons.router)
app.include_router(users.router)
app.include_router(profile.router)
app.include_router(reports.router)
app.include_router(reminders.router)
app.include_router(uploads.router)

# Create uploads directory
os.makedirs("uploads", exist_ok=True)
os.makedirs("uploads/images", exist_ok=True)
os.makedirs("uploads/videos", exist_ok=True)
os.makedirs("uploads/audio", exist_ok=True)
os.makedirs("uploads/documents", exist_ok=True)
os.makedirs("uploads/temp", exist_ok=True)

app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

@app.on_event("startup")
async def startup_event():
    """Start background scheduler on app startup"""
    reminder_scheduler.start()
    print("🚀 Server started successfully!")
    print("📊 API Documentation: http://localhost:8000/docs")
    print("🔗 Frontend URL: http://localhost:3000")

@app.on_event("shutdown")
async def shutdown_event():
    """Shutdown background scheduler on app shutdown"""
    reminder_scheduler.shutdown()

@app.get("/")
async def root():
    return {
        "message": "AI Video Tutorial Task Manager API",
        "version": "1.0.0",
        "docs": "/docs",
        "endpoints": {
            "auth": "/auth",
            "users": "/users",
            "tasks": "/tasks",
            "subjects": "/subjects",
            "chapters": "/chapters",
            "lessons": "/lessons",
            "reports": "/reports",
            "uploads": "/upload"
        }
    }

@app.get("/health")
async def health_check():
    return {"status": "healthy", "timestamp": str(datetime.now())}

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)