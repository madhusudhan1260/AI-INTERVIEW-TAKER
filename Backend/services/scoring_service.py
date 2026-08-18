from models.question import Question
from models.interview import Interview

class ScoringService:
    @staticmethod
    def calculate_interview_score(interview_id):
        questions = Question.query.filter_by(interview_id=interview_id).all()
        if not questions:
            return 0.0
        
        valid_scores = [q.score for q in questions if q.score is not None]
        if not valid_scores:
            return 0.0
            
        return round(sum(valid_scores) / len(valid_scores), 1)

    @staticmethod
    def detect_weak_areas(user_id, accuracy_threshold=65.0):
        # Aggregate scores across all questions answered by user grouped by category
        questions = Question.query.join(Interview).filter(
            Interview.user_id == user_id,
            Question.score > 0
        ).all()

        category_map = {}
        for q in questions:
            cat = q.category or "General"
            category_map.setdefault(cat, []).append(q.score)

        weak_areas = []
        breakdown = {}
        for cat, scores in category_map.items():
            avg = round(sum(scores) / len(scores), 1)
            breakdown[cat] = {
                "average_score": avg,
                "questions_attempted": len(scores)
            }
            if avg < accuracy_threshold:
                weak_areas.append({
                    "category": cat,
                    "accuracy": avg,
                    "recommended_action": f"Practice advanced modules in {cat}"
                })

        return weak_areas, breakdown