import json
from openai import OpenAI
from config import Config

client = OpenAI(api_key=Config.OPENAI_API_KEY) if Config.OPENAI_API_KEY else None

class AIService:
    @staticmethod
    def _fallback_questions(job_role, round_type, count):
        catalog = [
            {"question": f"Explain the internal architecture and life cycle relevant to a {job_role}.", "category": "Architecture"},
            {"question": "How do you optimize slow database queries and handle race conditions?", "category": "DBMS"},
            {"question": "Walk me through an end-to-end technical system you built from scratch.", "category": "Projects"},
            {"question": "Tell me about a time you had a technical disagreement with a teammate and resolved it.", "category": "Behavioral"},
            {"question": "Explain the difference between synchronous and asynchronous execution with examples.", "category": "Core Fundamentals"}
        ]
        return catalog[:count]

    @staticmethod
    def generate_interview_questions(job_role, round_type, difficulty, count=5):
        if not client:
            return AIService._fallback_questions(job_role, round_type, count)

        prompt = f"""
        Generate {count} realistic, distinct {round_type} interview questions for a {job_role} at {difficulty} level.
        Return ONLY valid JSON format structured exactly like this:
        {{
            "questions": [
                {{"question": "string", "category": "e.g. DBMS, DSA, System Design, Behavioral"}}
            ]
        }}
        """
        try:
            response = client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[{"role": "user", "content": prompt}],
                response_format={"type": "json_object"}
            )
            data = json.loads(response.choices[0].message.content)
            return data.get("questions", AIService._fallback_questions(job_role, round_type, count))
        except Exception as e:
            print(f"[AIService Warning] OpenAI API call failed ({e}). Using mock questions.")
            return AIService._fallback_questions(job_role, round_type, count)

    @staticmethod
    def evaluate_answer(question_text, category, user_answer):
        fallback_eval = {
            "score": 75.0 if user_answer.strip() else 0.0,
            "relevance": 80.0 if user_answer.strip() else 0.0,
            "clarity": 70.0 if user_answer.strip() else 0.0,
            "feedback": "Solid answer. Include specific operational metrics and trade-offs to make it stand out." if user_answer.strip() else "No answer provided."
        }

        if not client or not user_answer.strip():
            return fallback_eval

        prompt = f"""
        Question: {question_text}
        Domain Category: {category}
        Candidate Answer: {user_answer}

        Evaluate strictly. Return ONLY valid JSON format structured like this:
        {{
            "score": float (0-100),
            "relevance": float (0-100),
            "clarity": float (0-100),
            "feedback": "Concise 2-3 bullet recommendations for improvement"
        }}
        """
        try:
            response = client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[{"role": "user", "content": prompt}],
                response_format={"type": "json_object"}
            )
            return json.loads(response.choices[0].message.content)
        except Exception as e:
            print(f"[AIService Warning] OpenAI evaluation failed ({e}). Using fallback scoring.")
            return fallback_eval

    @staticmethod
    def generate_study_plan(job_role, weak_areas):
        fallback_plan = {
            "title": f"7-Day Focused Mastery: {job_role}",
            "schedule": [
                {"day": 1, "topic": "Core Fundamentals", "tasks": ["Review language syntax", "Solve 5 practice problems"]},
                {"day": 2, "topic": "Data Structures", "tasks": ["Trees and Graphs", "Implement BFS/DFS"]},
                {"day": 3, "topic": "Databases", "tasks": ["Indexing and Joins", "Write complex queries"]},
                {"day": 4, "topic": "System Design", "tasks": ["Caching strategies", "Load balancing basics"]},
                {"day": 5, "topic": "Behavioral & STAR", "tasks": ["Draft project stories", "Practice leadership questions"]},
                {"day": 6, "topic": "Mock Revision", "tasks": ["Timed coding round", "Review weak topics"]},
                {"day": 7, "topic": "Full Mock Simulation", "tasks": ["Complete 1 hr mock interview", "Final analysis"]}
            ]
        }

        if not client:
            return fallback_plan

        weak_str = ", ".join(weak_areas) if weak_areas else "Core Fundamentals, Databases, System Design"
        prompt = f"""
        Create a 7-day personalized technical interview preparation plan for a {job_role}.
        Target these specific identified weak areas: {weak_str}.
        Return ONLY valid JSON format structured like this:
        {{
            "title": "Plan title",
            "schedule": [
                {{"day": 1, "topic": "string", "tasks": ["task 1", "task 2"]}}
            ]
        }}
        """
        try:
            response = client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[{"role": "user", "content": prompt}],
                response_format={"type": "json_object"}
            )
            return json.loads(response.choices[0].message.content)
        except Exception as e:
            print(f"[AIService Warning] OpenAI study plan call failed ({e}). Using fallback plan.")
            return fallback_plan