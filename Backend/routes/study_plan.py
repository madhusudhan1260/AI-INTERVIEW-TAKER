import json
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from database.db import db
from models.user import User
from models.result import StudyPlan
from services.ai_service import AIService
from services.scoring_service import ScoringService

study_plan_bp = Blueprint('study_plan', __name__, url_prefix='/api/study-plan')

@study_plan_bp.route('/generate', methods=['POST'])
@jwt_required()
def generate_plan():
    user_id = int(get_jwt_identity())
    user = User.query.get_or_404(user_id)

    # Detect user weak areas dynamically
    weak_areas_data, _ = ScoringService.detect_weak_areas(user_id)
    weak_categories = [w['category'] for w in weak_areas_data]

    # Generate plan using AI
    plan_data = AIService.generate_study_plan(user.target_role, weak_categories)

    study_plan = StudyPlan(
        user_id=user_id,
        title=plan_data.get('title', f"7-Day Prep Plan for {user.target_role}"),
        plan_json=json.dumps(plan_data.get('schedule', []))
    )
    db.session.add(study_plan)
    db.session.commit()

    return jsonify({
        "message": "Study plan generated successfully",
        "plan": study_plan.to_dict()
    }), 201

@study_plan_bp.route('/latest', methods=['GET'])
@jwt_required()
def get_latest_plan():
    user_id = int(get_jwt_identity())
    plan = StudyPlan.query.filter_by(user_id=user_id).order_by(StudyPlan.created_at.desc()).first()
    if not plan:
        return jsonify({"message": "No study plan found", "plan": None}), 200
    return jsonify({"plan": plan.to_dict()}), 200