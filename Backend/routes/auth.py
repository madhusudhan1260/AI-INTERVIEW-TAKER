from flask import Blueprint, request, jsonify
from werkzeug.security import generate_password_hash, check_password_hash
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
from database.db import db
from models.user import User

auth_bp = Blueprint('auth', __name__, url_prefix='/api/auth')

@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json() or {}
    name = data.get('name')
    email = data.get('email')
    password = data.get('password')
    target_role = data.get('target_role', 'Software Developer')
    experience_level = data.get('experience_level', 'Fresher')
    skills = data.get('skills', '')

    if not name or not email or not password:
        return jsonify({"error": "Name, email, and password are required"}), 400

    if User.query.filter_by(email=email).first():
        return jsonify({"error": "User with this email already exists"}), 409

    if isinstance(skills, list):
        skills = ", ".join(skills)

    user = User(
        name=name,
        email=email,
        password_hash=generate_password_hash(password),
        target_role=target_role,
        experience_level=experience_level,
        skills=skills
    )
    db.session.add(user)
    db.session.commit()

    access_token = create_access_token(identity=str(user.id))
    return jsonify({
        "message": "User registered successfully",
        "access_token": access_token,
        "user": user.to_dict()
    }), 201

@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json() or {}
    email = data.get('email')
    password = data.get('password')

    if not email or not password:
        return jsonify({"error": "Email and password are required"}), 400

    user = User.query.filter_by(email=email).first()
    if not user or not check_password_hash(user.password_hash, password):
        return jsonify({"error": "Invalid email or password"}), 401

    access_token = create_access_token(identity=str(user.id))
    return jsonify({
        "message": "Login successful",
        "access_token": access_token,
        "user": user.to_dict()
    }), 200

@auth_bp.route('/profile', methods=['GET', 'PUT'])
@jwt_required()
def profile():
    user_id = int(get_jwt_identity())
    user = User.query.get_or_404(user_id)

    if request.method == 'PUT':
        data = request.get_json() or {}
        user.name = data.get('name', user.name)
        user.target_role = data.get('target_role', user.target_role)
        user.experience_level = data.get('experience_level', user.experience_level)
        skills = data.get('skills', user.skills)
        if isinstance(skills, list):
            skills = ", ".join(skills)
        user.skills = skills
        db.session.commit()

    return jsonify({"user": user.to_dict()}), 200