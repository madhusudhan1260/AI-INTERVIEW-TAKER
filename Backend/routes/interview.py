from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from database.db import db
from models.interview import Interview
from models.question import Question
from services.ai_service import AIService
from services.scoring_service import ScoringService

interview_bp = Blueprint('interview', __name__, url_prefix='/api/interview')

@interview_bp.route('/create', methods=['POST'])
@jwt_required()
def create_interview():
    user_id = int(get_jwt_identity())
    data = request.get_json() or {}
    
    job_role = data.get('job_role', 'Software Developer')
    round_type = data.get('round_type', 'Technical') # Technical, HR, Coding, Behavioral
    difficulty = data.get('difficulty', 'Medium')
    question_count = int(data.get('question_count', 4))

    # Initialize Interview Record
    interview = Interview(
        user_id=user_id,
        job_role=job_role,
        round_type=round_type,
        difficulty=difficulty
    )
    db.session.add(interview)
    db.session.commit()

    # Generate Questions via AI
    generated_questions = AIService.generate_interview_questions(
        job_role=job_role,
        round_type=round_type,
        difficulty=difficulty,
        count=question_count
    )

    saved_questions = []
    for item in generated_questions:
        q = Question(
            interview_id=interview.id,
            question_text=item.get('question'),
            category=item.get('category', 'Technical')
        )
        db.session.add(q)
        saved_questions.append(q)

    db.session.commit()

    return jsonify({
        "interview_id": interview.id,
        "job_role": interview.job_role,
        "round_type": interview.round_type,
        "difficulty": interview.difficulty,
        "questions": [q.to_dict() for q in saved_questions]
    }), 201

@interview_bp.route('/<int:interview_id>', methods=['GET'])
@jwt_required()
def get_interview(interview_id):
    user_id = int(get_jwt_identity())
    interview = Interview.query.filter_by(id=interview_id, user_id=user_id).first_or_404()
    return jsonify(interview.to_dict()), 200

@interview_bp.route('/submit-answer', methods=['POST'])
@jwt_required()
def submit_answer():
    data = request.get_json() or {}
    question_id = data.get('question_id')
    user_answer = data.get('answer', '')

    if not question_id:
        return jsonify({"error": "question_id is required"}), 400

    question = Question.query.get_or_404(question_id)
    question.user_answer = user_answer

    # Evaluate answer
    eval_result = AIService.evaluate_answer(
        question_text=question.question_text,
        category=question.category,
        user_answer=user_answer
    )

    question.score = eval_result.get('score', 0.0)
    question.relevance = eval_result.get('relevance', 0.0)
    question.clarity = eval_result.get('clarity', 0.0)
    question.feedback = eval_result.get('feedback', '')

    db.session.commit()

    return jsonify({
        "message": "Answer evaluated successfully",
        "evaluation": question.to_dict()
    }), 200

@interview_bp.route('/<int:interview_id>/complete', methods=['POST'])
@jwt_required()
def complete_interview(interview_id):
    user_id = int(get_jwt_identity())
    interview = Interview.query.filter_by(id=interview_id, user_id=user_id).first_or_404()

    final_score = ScoringService.calculate_interview_score(interview.id)
    interview.overall_score = final_score
    interview.status = 'completed'
    db.session.commit()

    return jsonify({
        "message": "Interview completed successfully",
        "interview": interview.to_dict()
    }), 200