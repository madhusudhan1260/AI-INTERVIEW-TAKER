from datetime import datetime
from database.db import db

class Interview(db.Model):
    __tablename__ = 'interviews'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    job_role = db.Column(db.String(100), nullable=False)
    round_type = db.Column(db.String(50), nullable=False)  # Technical, HR, Coding, Behavioral
    difficulty = db.Column(db.String(50), default='Medium')
    overall_score = db.Column(db.Float, default=0.0)
    status = db.Column(db.String(50), default='in_progress') # in_progress, completed
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    questions = db.relationship('Question', backref='interview', lazy=True, cascade="all, delete-orphan")

    def to_dict(self):
        return {
            "id": self.id,
            "user_id": self.user_id,
            "job_role": self.job_role,
            "round_type": self.round_type,
            "difficulty": self.difficulty,
            "overall_score": self.overall_score,
            "status": self.status,
            "created_at": self.created_at.isoformat(),
            "questions": [q.to_dict() for q in self.questions]
        }