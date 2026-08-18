import os
import json
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from werkzeug.utils import secure_filename
from config import Config
from database.db import db
from models.user import User
from models.resume import Resume
from services.resume_service import ResumeService

resume_bp = Blueprint('resume', __name__, url_prefix='/api/resume')

@resume_bp.route('/upload', methods=['POST'])
@jwt_required()
def upload_resume():
    user_id = int(get_jwt_identity())
    user = User.query.get_or_404(user_id)

    if 'file' not in request.files:
        return jsonify({"error": "No file part in request"}), 400

    file = request.files['file']
    if not file or not file.filename.endswith('.pdf'):
        return jsonify({"error": "Only PDF files are supported"}), 400

    os.makedirs(Config.UPLOAD_FOLDER, exist_ok=True)
    filename = secure_filename(f"user_{user_id}_{file.filename}")
    filepath = os.path.join(Config.UPLOAD_FOLDER, filename)
    file.save(filepath)

    # Extract and run AI analysis
    extracted_text = ResumeService.extract_text_from_pdf(filepath)
    analysis = ResumeService.analyze_resume(extracted_text, target_role=user.target_role)

    resume_entry = Resume(
        user_id=user_id,
        filename=file.filename,
        overall_score=analysis.get('overall_score', 0),
        technical_skills_score=analysis.get('technical_skills_score', 0),
        projects_score=analysis.get('projects_score', 0),
        experience_score=analysis.get('experience_score', 0),
        communication_score=analysis.get('communication_score', 0),
        missing_skills=json.dumps(analysis.get('missing_skills', [])),
        recommendations=json.dumps(analysis.get('recommendations', []))
    )
    db.session.add(resume_entry)
    db.session.commit()

    return jsonify({
        "message": "Resume analyzed successfully",
        "analysis": resume_entry.to_dict()
    }), 201

@resume_bp.route('/latest', methods=['GET'])
@jwt_required()
def get_latest_resume():
    user_id = int(get_jwt_identity())
    resume = Resume.query.filter_by(user_id=user_id).order_by(Resume.created_at.desc()).first()
    if not resume:
        return jsonify({"message": "No resume analysis found", "analysis": None}), 200
    return jsonify({"analysis": resume.to_dict()}), 200