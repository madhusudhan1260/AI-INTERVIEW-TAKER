/**
 * InterviewAI — Frontend API Client
 * Base URL targets the local Flask backend running on port 3000
 */

const API_BASE_URL = 'http://127.0.0.1:3000/api';

class APIClient {
  // Token Management
  static setToken(token) {
    localStorage.setItem('interviewai_token', token);
  }

  static getToken() {
    return localStorage.getItem('interviewai_token');
  }

  static removeToken() {
    localStorage.removeItem('interviewai_token');
    localStorage.removeItem('interviewai_user');
  }

  static setUser(user) {
    localStorage.setItem('interviewai_user', JSON.stringify(user));
  }

  static getUser() {
    const user = localStorage.getItem('interviewai_user');
    return user ? JSON.parse(user) : null;
  }

  static isAuthenticated() {
    return !!this.getToken();
  }

  // Core Fetch Wrapper
  static async request(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const headers = options.headers || {};

    const token = this.getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    // Default to application/json unless sending FormData (e.g. file upload)
    if (!(options.body instanceof FormData)) {
      headers['Content-Type'] = 'application/json';
    }

    const config = {
      ...options,
      headers
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        // If unauthorized or token expired, clean up session
        if (response.status === 401 && !endpoint.includes('/auth/login')) {
          this.removeToken();
          window.location.href = '/login.html';
        }
        throw new Error(data.error || data.msg || 'Something went wrong');
      }

      return data;
    } catch (error) {
      console.error(`[API Error] ${endpoint}:`, error.message);
      throw error;
    }
  }

  /* ================= AUTHENTICATION ================= */

  static async register(userData) {
    // userData: { name, email, password, target_role, experience_level, skills }
    const res = await this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData)
    });
    if (res.access_token) {
      this.setToken(res.access_token);
      this.setUser(res.user);
    }
    return res;
  }

  static async login(credentials) {
    // credentials: { email, password }
    const res = await this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials)
    });
    if (res.access_token) {
      this.setToken(res.access_token);
      this.setUser(res.user);
    }
    return res;
  }

  static logout() {
    this.removeToken();
    window.location.href = '/login.html';
  }

  static async getProfile() {
    return await this.request('/auth/profile', { method: 'GET' });
  }

  static async updateProfile(profileData) {
    return await this.request('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(profileData)
    });
  }

  /* ================= INTERVIEW ENGINE ================= */

  static async createInterview(params) {
    // params: { job_role, round_type, difficulty, question_count }
    return await this.request('/interview/create', {
      method: 'POST',
      body: JSON.stringify(params)
    });
  }

  static async getInterview(interviewId) {
    return await this.request(`/interview/${interviewId}`, { method: 'GET' });
  }

  static async submitAnswer(questionId, answer) {
    return await this.request('/interview/submit-answer', {
      method: 'POST',
      body: JSON.stringify({ question_id: questionId, answer })
    });
  }

  static async completeInterview(interviewId) {
    return await this.request(`/interview/${interviewId}/complete`, {
      method: 'POST'
    });
  }

  /* ================= RESUME ATS PARSER ================= */

  static async uploadResume(file) {
    const formData = new FormData();
    formData.append('file', file);

    return await this.request('/resume/upload', {
      method: 'POST',
      body: formData
    });
  }

  static async getLatestResume() {
    return await this.request('/resume/latest', { method: 'GET' });
  }

  /* ================= RESULTS & DASHBOARD ================= */

  static async getDashboard() {
    return await this.request('/results/dashboard', { method: 'GET' });
  }

  static async getHistory() {
    return await this.request('/results/history', { method: 'GET' });
  }

  /* ================= STUDY PLAN ================= */

  static async generateStudyPlan() {
    return await this.request('/study-plan/generate', { method: 'POST' });
  }

  static async getLatestStudyPlan() {
    return await this.request('/study-plan/latest', { method: 'GET' });
  }
}

// Make globally accessible across script tags
window.APIClient = APIClient;