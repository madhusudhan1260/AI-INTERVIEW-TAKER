-- PostgreSQL / SQLite Compatible Core Schema

CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    email VARCHAR(120) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'student',
    target_role VARCHAR(100) DEFAULT 'Software Developer',
    experience_level VARCHAR(50) DEFAULT 'Fresher',
    skills TEXT DEFAULT '',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS interviews (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    job_role VARCHAR(100) NOT NULL,
    round_type VARCHAR(50) NOT NULL,
    difficulty VARCHAR(50) DEFAULT 'Medium',
    overall_score FLOAT DEFAULT 0.0,
    status VARCHAR(50) DEFAULT 'in_progress',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS questions (
    id SERIAL PRIMARY KEY,
    interview_id INTEGER NOT NULL REFERENCES interviews(id) ON DELETE CASCADE,
    question_text TEXT NOT NULL,
    category VARCHAR(100) DEFAULT 'General',
    user_answer TEXT DEFAULT '',
    score FLOAT DEFAULT 0.0,
    relevance FLOAT DEFAULT 0.0,
    clarity FLOAT DEFAULT 0.0,
    feedback TEXT DEFAULT '',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS resumes (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    filename VARCHAR(255) NOT NULL,
    overall_score INTEGER DEFAULT 0,
    technical_skills_score INTEGER DEFAULT 0,
    projects_score INTEGER DEFAULT 0,
    experience_score INTEGER DEFAULT 0,
    communication_score INTEGER DEFAULT 0,
    missing_skills TEXT DEFAULT '[]',
    recommendations TEXT DEFAULT '[]',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS study_plans (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(150) NOT NULL,
    plan_json TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);