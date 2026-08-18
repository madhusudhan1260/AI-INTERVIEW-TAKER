/**
 * InterviewAI — Results & Analytics Controller
 */

document.addEventListener('DOMContentLoaded', async () => {
  if (!APIClient.isAuthenticated()) {
    window.location.href = 'login.html';
    return;
  }

  const urlParams = new URLSearchParams(window.location.search);
  const interviewId = urlParams.get('interview_id');

  try {
    if (interviewId) {
      // Load specific interview breakdown
      const data = await APIClient.getInterview(interviewId);
      renderSingleInterview(data.interview, data.questions);
    } else {
      // Load full history
      const historyData = await APIClient.getHistory();
      renderHistory(historyData.interviews || []);
    }
  } catch (err) {
    console.error('[Results Error]:', err);
  }
});

function renderSingleInterview(interview, questions) {
  const titleEl = document.getElementById('resultsTitle') || document.querySelector('h1');
  const scoreEl = document.getElementById('finalScore') || document.querySelector('.final-score');
  const detailsContainer = document.getElementById('questionsBreakdown') || document.querySelector('.questions-breakdown');

  if (titleEl) titleEl.innerText = `${interview.job_role} Interview Report`;
  if (scoreEl) scoreEl.innerText = `${Math.round(interview.overall_score || 0)}%`;

  if (detailsContainer && questions) {
    detailsContainer.innerHTML = questions.map((q, idx) => `
      <div style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 1.25rem; margin-bottom: 1.25rem;">
        <h4 style="margin: 0 0 0.5rem 0; color: #1e293b;">Q${idx + 1}: ${q.question_text}</h4>
        <div style="background: #f8fafc; padding: 0.75rem; border-radius: 6px; margin-bottom: 0.75rem; font-size: 0.9rem; color: #334155;">
          <strong>Your Answer:</strong> ${q.user_answer || '<em>No answer provided</em>'}
        </div>
        <div style="display: flex; gap: 1rem; font-size: 0.85rem; font-weight: 600; color: #475569; margin-bottom: 0.5rem;">
          <span>Score: ${Math.round(q.score || 0)}/100</span>
          <span>Clarity: ${Math.round(q.clarity || 0)}%</span>
          <span>Relevance: ${Math.round(q.relevance || 0)}%</span>
        </div>
        <p style="margin: 0; font-size: 0.9rem; color: #64748b;"><strong>AI Feedback:</strong> ${q.feedback || 'Good attempt.'}</p>
      </div>
    `).join('');
  }
}

function renderHistory(interviews) {
  const container = document.getElementById('historyList') || document.querySelector('.history-container');
  if (!container) return;

  if (interviews.length === 0) {
    container.innerHTML = `<p style="text-align:center; color: #64748b; padding: 2rem;">No previous interviews found.</p>`;
    return;
  }

  container.innerHTML = interviews.map(item => `
    <div style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 1rem 1.5rem; margin-bottom: 0.75rem; display: flex; justify-content: space-between; align-items: center;">
      <div>
        <h4 style="margin: 0 0 0.25rem 0; color: #0f172a;">${item.job_role} (${item.round_type})</h4>
        <span style="font-size: 0.85rem; color: #64748b;">${new Date(item.created_at).toLocaleDateString()} &bull; ${item.difficulty}</span>
      </div>
      <div style="display: flex; align-items: center; gap: 1rem;">
        <span style="font-size: 1.25rem; font-weight: 700; color: #4f46e5;">${Math.round(item.overall_score || 0)}%</span>
        <a href="results.html?interview_id=${item.id}" class="btn btn-sm" style="padding: 0.4rem 0.8rem; font-size: 0.85rem;">View Transcript</a>
      </div>
    </div>
  `).join('');
}