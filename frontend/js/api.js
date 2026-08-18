/**
 * InterviewAI — Core API Client
 */

const API_BASE_URL = 'http://127.0.0.1:3000/api';

class APIClient {
  static setToken(token) { 
    localStorage.setItem('interviewai_token', token); 
  }

  static getToken() { 
    return localStorage.getItem('interviewai_token'); 
  }

  static setUser(user) { 
    localStorage.setItem('interviewai_user', JSON.stringify(user)); 
  }

  static getUser() { 
    const u = localStorage.getItem('interviewai_user'); 
    return u ? JSON.parse(u) : null; 
  }

  static isAuthenticated() {
    return !!this.getToken();
  }

  static logout() {
    localStorage.removeItem('interviewai_token');
    localStorage.removeItem('interviewai_user');
    sessionStorage.clear();
    window.location.href = 'login.html';
  }

  static async request(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const headers = options.headers || {};
    const token = this.getToken();
    
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    if (!(options.body instanceof FormData)) {
      headers['Content-Type'] = 'application/json';
    }

    try {
      const res = await fetch(url, { ...options, headers });
      const data = await res.json().catch(() => ({}));
      
      if (!res.ok) {
        if (res.status === 401 && !endpoint.includes('/auth/')) {
          this.logout();
        }
        throw new Error(data.error || data.msg || data.message || `Request failed (${res.status})`);
      }
      return data;
    } catch (err) {
      console.error(`[API Error] ${endpoint}:`, err);
      throw err;
    }
  }

  // Auth
  static async register(data) {
    const res = await this.request('/auth/register', { method: 'POST', body: JSON.stringify(data) });
    if (res.access_token) {
      this.setToken(res.access_token);
      this.setUser(res.user);
    }
    return res;
  }

  static async login(data) {
    const res = await this.request('/auth/login', { method: 'POST', body: JSON.stringify(data) });
    if (res.access_token) {
      this.setToken(res.access_token);
      this.setUser(res.user);
    }
    return res;
  }

  static getProfile() { 
    return this.request('/auth/profile', { method: 'GET' }); 
  }

  // Interview & Transcripts
  static createInterview(data) { 
    return this.request('/interview/create', { method: 'POST', body: JSON.stringify(data) }); 
  }

  static getInterview(id) { 
    return this.request(`/interview/${id}`, { method: 'GET' }); 
  }

  static submitAnswer(qId, ans) { 
    return this.request('/interview/submit-answer', { method: 'POST', body: JSON.stringify({ question_id: qId, answer: ans }) }); 
  }

  static completeInterview(id) { 
    return this.request(`/interview/${id}/complete`, { method: 'POST' }); 
  }

  // Resume
  static uploadResume(file) { 
    const fd = new FormData(); 
    fd.append('file', file); 
    return this.request('/resume/upload', { method: 'POST', body: fd }); 
  }

  static getLatestResume() {
    return this.request('/resume/latest', { method: 'GET' });
  }

  // Dashboard & Study Plan
  static getDashboard() { 
    return this.request('/results/dashboard', { method: 'GET' }); 
  }

  static getHistory() {
    return this.request('/results/history', { method: 'GET' });
  }

  static generateStudyPlan() { 
    return this.request('/study-plan/generate', { method: 'POST' }); 
  }

  static getLatestStudyPlan() {
    return this.request('/study-plan/latest', { method: 'GET' });
  }
}

window.APIClient = APIClient;