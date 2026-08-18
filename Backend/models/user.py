from datetime import datetime
from database.db import db

class User(db.Model):
    __tablename__ = 'users'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    role = db.Column(db.String(50), default='student')
    target_role = db.Column(db.String(100), default='Software Developer')
    experience_level = db.Column(db.String(50), default='Fresher')
    skills = db.Column(db.Text, default='')
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    interviews = db.relationship('Interview', backref='user', lazy=True, cascade="all, delete-orphan")
    resumes = db.relationship('Resume', backref='user', lazy=True, cascade="all, delete-orphan")
    study_plans = db.relationship('StudyPlan', backref='user', lazy=True, cascade="all, delete-orphan")

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "email": self.email,
            "role": self.role,
            "target_role": self.target_role,
            "experience_level": self.experience_level,
            "skills": [s.strip() for s in self.skills.split(',') if s.strip()] if self.skills else []
        }