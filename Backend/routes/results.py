from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models.interview import Interview
from services.scoring_service import ScoringService

results_bp = Blueprint('results', __name__, url_prefix='/api/results')

@results_bp.route('/dashboard', methods=['GET'])
@jwt_required()
def get_dashboard_metrics():
    user_id = int(get_jwt_identity())
    interviews = Interview.query.filter_by(user_id=user_id).order_by(Interview.created_at.desc()).all()
    
    total_interviews = len(interviews)
    completed_interviews = [i for i in interviews if i.status == 'completed']
    
    overall_avg = 0.0
    if completed_interviews:
        overall_avg = round(sum([i.overall_score for i in completed_interviews]) / len(completed_interviews), 1)

    weak_areas, category_breakdown = ScoringService.detect_weak_areas(user_id)

    return jsonify({
        "metrics": {
            "total_interviews": total_interviews,
            "completed_interviews": len(completed_interviews),
            "average_score": overall_avg
        },
        "category_breakdown": category_breakdown,
        "weak_areas": weak_areas,
        "recent_interviews": [i.to_dict() for i in interviews[:5]]
    }), 200

@results_bp.route('/history', methods=['GET'])
@jwt_required()
def get_history():
    user_id = int(get_jwt_identity())
    interviews = Interview.query.filter_by(user_id=user_id).order_by(Interview.created_at.desc()).all()
    return jsonify({
        "interviews": [i.to_dict() for i in interviews]
    }), 200