/**
 * InterviewAI — Dashboard Logic & Visual Metrics
 */

document.addEventListener('DOMContentLoaded', async () => {
  // 1. Auth Guard: Redirect to login if unauthenticated
  if (!APIClient.isAuthenticated()) {
    window.location.href = 'login.html';
    return;
  }

  // 2. Personalize Header
  const user = APIClient.getUser();
  const welcomeHeading = document.getElementById('welcomeHeading') || document.querySelector('.dashboard h1');
  if (welcomeHeading && user?.name) {
    welcomeHeading.innerText = `Welcome Back, ${user.name}`;
  }

  // 3. Load Live Dashboard Analytics
  try {
    const data = await APIClient.getDashboard();
    renderStats(data);
    renderRecentInterviews(data.recent_interviews || []);
    renderSkillChart(data.category_performance || {});
  } catch (error) {
    console.warn('[Dashboard] Could not load dashboard analytics:', error.message);
  }
});

function renderStats(data) {
  const avgScoreEl = document.getElementById('avgScore');
  const totalInterviewsEl = document.getElementById('totalInterviews');
  const readinessEl = document.getElementById('readinessScore');

  if (avgScoreEl) avgScoreEl.innerText = `${Math.round(data.average_score || 0)}%`;
  if (totalInterviewsEl) totalInterviewsEl.innerText = data.total_interviews || 0;
  if (readinessEl) readinessEl.innerText = `${Math.round(data.readiness_index || 0)}%`;
}

function renderRecentInterviews(interviews) {
  const tableBody = document.getElementById('recentInterviewsTable') || document.querySelector('.history-table tbody');
  if (!tableBody) return;

  if (interviews.length === 0) {
    tableBody.innerHTML = `<tr><td colspan="4" style="text-align:center; padding: 1.5rem; color: #6b7280;">No mock interviews taken yet. Click "Start Interview" to begin.</td></tr>`;
    return;
  }

  tableBody.innerHTML = interviews.map(i => `
    <tr>
      <td>${i.job_role || 'General Tech'}</td>
      <td><span class="badge badge-${(i.difficulty || 'medium').toLowerCase()}">${i.difficulty || 'Medium'}</span></td>
      <td><strong>${Math.round(i.overall_score || 0)}%</strong></td>
      <td>${new Date(i.created_at).toLocaleDateString()}</td>
    </tr>
  `).join('');
}

function renderSkillChart(categoryPerformance) {
  const canvas = document.getElementById('skillsRadarChart');
  if (!canvas || typeof Chart === 'undefined') return;

  const labels = Object.keys(categoryPerformance).length > 0
    ? Object.keys(categoryPerformance)
    : ['DSA', 'System Design', 'DBMS', 'Core Fundamentals', 'Behavioral'];

  const scores = Object.keys(categoryPerformance).length > 0
    ? Object.values(categoryPerformance)
    : [70, 65, 80, 75, 85];

  new Chart(canvas.getContext('2d'), {
    type: 'radar',
    data: {
      labels: labels,
      datasets: [{
        label: 'Skill Proficiency (%)',
        data: scores,
        backgroundColor: 'rgba(99, 102, 241, 0.2)',
        borderColor: 'rgb(99, 102, 241)',
        pointBackgroundColor: 'rgb(99, 102, 241)',
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: 'rgb(99, 102, 241)'
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        r: {
          angleLines: { color: 'rgba(0, 0, 0, 0.08)' },
          suggestedMin: 0,
          suggestedMax: 100,
          ticks: { stepSize: 20 }
        }
      },
      plugins: {
        legend: { display: false }
      }
    }
  });
}