from datetime import datetime
from database.db import db

class Question(db.Model):
    __tablename__ = 'questions'
    
    id = db.Column(db.Integer, primary_key=True)
    interview_id = db.Column(db.Integer, db.ForeignKey('interviews.id'), nullable=False)
    question_text = db.Column(db.Text, nullable=False)
    category = db.Column(db.String(100), default='General')
    user_answer = db.Column(db.Text, default='')
    score = db.Column(db.Float, default=0.0)
    relevance = db.Column(db.Float, default=0.0)
    clarity = db.Column(db.Float, default=0.0)
    feedback = db.Column(db.Text, default='')
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "interview_id": self.interview_id,
            "question_text": self.question_text,
            "category": self.category,
            "user_answer": self.user_answer,
            "score": self.score,
            "relevance": self.relevance,
            "clarity": self.clarity,
            "feedback": self.feedback
        }