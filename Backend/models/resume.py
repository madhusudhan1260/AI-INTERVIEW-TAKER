import json
from datetime import datetime
from database.db import db

class Resume(db.Model):
    __tablename__ = 'resumes'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    filename = db.Column(db.String(255), nullable=False)
    overall_score = db.Column(db.Integer, default=0)
    technical_skills_score = db.Column(db.Integer, default=0)
    projects_score = db.Column(db.Integer, default=0)
    experience_score = db.Column(db.Integer, default=0)
    communication_score = db.Column(db.Integer, default=0)
    missing_skills = db.Column(db.Text, default='[]')
    recommendations = db.Column(db.Text, default='[]')
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "user_id": self.user_id,
            "filename": self.filename,
            "overall_score": self.overall_score,
            "breakdown": {
                "technical_skills": self.technical_skills_score,
                "projects": self.projects_score,
                "experience": self.experience_score,
                "communication": self.communication_score
            },
            "missing_skills": json.loads(self.missing_skills),
            "recommendations": json.loads(self.recommendations),
            "created_at": self.created_at.isoformat()
        }