"""Initialize database with sample data"""
from app.core.database import SessionLocal, engine
from app.models.models import Base, User, Subject, Chapter, Lesson, Task, TaskStage
from app.core.security import get_password_hash
from datetime import date, timedelta
from datetime import datetime

def init_db():
    """Initialize database with tables and sample data"""
    
    # Create tables
    Base.metadata.create_all(bind=engine)
    print("✅ Database tables created")
    
    db = SessionLocal()
    
    try:
        # Check if admin already exists
        admin = db.query(User).filter(User.username == "admin").first()
        
        if not admin:
            # Create admin user only
            admin = User(
                username="admin",
                email="admin@example.com",
                password_hash=get_password_hash("password"),
                full_name="System Admin",
                phone="+1234567890",
                role="admin",
                is_active=True
            )
            db.add(admin)
            db.commit()
            print("✅ Admin user created")
        else:
            print("✅ Admin user already exists")
        
        # Get admin ID
        admin = db.query(User).filter(User.username == "admin").first()
        
        # Check if sample subjects exist
        subjects_count = db.query(Subject).count()
        if subjects_count == 0:
            # Create sample subjects
            subjects = [
                Subject(
                    subject_name="Artificial Intelligence",
                    description="Introduction to AI concepts and applications",
                    created_by=admin.id
                ),
                Subject(
                    subject_name="Machine Learning",
                    description="Fundamentals of Machine Learning algorithms",
                    created_by=admin.id
                ),
                Subject(
                    subject_name="Deep Learning",
                    description="Neural networks and deep learning architectures",
                    created_by=admin.id
                )
            ]
            
            for subject in subjects:
                db.add(subject)
            
            db.commit()
            print("✅ Sample subjects created")
            
            # Get subjects
            ai_subject = db.query(Subject).filter(Subject.subject_name == "Artificial Intelligence").first()
            
            # Create chapters for AI subject
            ai_chapters = [
                Chapter(
                    subject_id=ai_subject.id,
                    chapter_name="Introduction to AI",
                    description="Basic concepts of Artificial Intelligence",
                    order_index=1
                ),
                Chapter(
                    subject_id=ai_subject.id,
                    chapter_name="AI Applications",
                    description="Real-world applications of AI",
                    order_index=2
                )
            ]
            
            for chapter in ai_chapters:
                db.add(chapter)
            
            db.commit()
            print("✅ Sample chapters created")
            
            # Get chapters
            intro_chapter = db.query(Chapter).filter(Chapter.chapter_name == "Introduction to AI").first()
            
            # Create lessons
            lessons = [
                Lesson(
                    chapter_id=intro_chapter.id,
                    lesson_name="What is AI?",
                    description="Understanding Artificial Intelligence basics",
                    duration_minutes=15,
                    order_index=1
                ),
                Lesson(
                    chapter_id=intro_chapter.id,
                    lesson_name="History of AI",
                    description="Evolution of Artificial Intelligence",
                    duration_minutes=20,
                    order_index=2
                ),
                Lesson(
                    chapter_id=intro_chapter.id,
                    lesson_name="AI vs Machine Learning",
                    description="Differences between AI and ML",
                    duration_minutes=25,
                    order_index=3
                )
            ]
            
            for lesson in lessons:
                db.add(lesson)
            
            db.commit()
            print("✅ Sample lessons created")
        else:
            print("✅ Sample data already exists")
        
        print("\n✅ Database initialized successfully!")
        print("\n📝 Default credentials:")
        print("   Admin: admin / password")
        print("\n👥 Creators can register themselves at: http://localhost:3000/register")
        
    except Exception as e:
        print(f"❌ Error initializing database: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    init_db()