import os
from flask import Flask, jsonify
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from config import Config
from database.db import db

# Import Blueprints
from routes.auth import auth_bp
from routes.interview import interview_bp
from routes.resume import resume_bp
from routes.results import results_bp
from routes.study_plan import study_plan_bp

def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    # Enable CORS for decoupled frontend
    CORS(app, resources={r"/api/*": {"origins": "*"}})

    # Initialize Extensions
    db.init_app(app)
    jwt = JWTManager(app)

    # JWT Error handlers
    @jwt.unauthorized_loader
    def unauthorized_callback(callback):
        return jsonify({"error": "Missing or invalid authorization token"}), 401

    @jwt.expired_token_loader
    def expired_token_callback(jwt_header, jwt_payload):
        return jsonify({"error": "Token has expired, please log in again"}), 401

    # Register Blueprints
    app.register_blueprint(auth_bp)
    app.register_blueprint(interview_bp)
    app.register_blueprint(resume_bp)
    app.register_blueprint(results_bp)
    app.register_blueprint(study_plan_bp)

    @app.route('/api/health', methods=['GET'])
    def health():
        return jsonify({"status": "healthy", "service": "InterviewAI Backend"}), 200

    # Auto-create tables in SQLite/PostgreSQL
    with app.app_context():
        db.create_all()

    return app

if __name__ == '__main__':
    app = create_app()
    port = int(os.getenv('PORT', 5000))
    app.run(host='0.0.0.0', port=port, debug=True)