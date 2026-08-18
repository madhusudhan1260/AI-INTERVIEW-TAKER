/**
 * InterviewAI — Personalized AI Study Plan Controller
 */

document.addEventListener('DOMContentLoaded', async () => {
  // 1. Auth Guard
  if (typeof APIClient !== 'undefined' && !APIClient.isAuthenticated()) {
    window.location.href = 'login.html';
    return;
  }

  // 2. DOM Selectors
  const generateBtn = document.getElementById('generatePlanBtn');
  const planContainer = document.getElementById('studyPlanContainer');
  const planTitleEl = document.getElementById('planTitle');
  const planTargetRoleEl = document.getElementById('planTargetRole');
  const scheduleTimeline = document.getElementById('scheduleTimeline');
  const planStatus = document.getElementById('planStatus');

  // 3. Load Existing Study Plan on Startup
  try {
    const res = await APIClient.getLatestStudyPlan();
    if (res && res.study_plan) {
      renderStudyPlan(res.study_plan);
    } else {
      loadFallbackPlan();
    }
  } catch (err) {
    loadFallbackPlan();
  }

  // 4. Generate New Plan Handler
  if (generateBtn) {
    generateBtn.addEventListener('click', async () => {
      generateBtn.disabled = true;
      generateBtn.innerText = 'Analyzing Skill Gaps with AI...';
      showStatus('Synthesizing recent interview results and missing resume keywords...', 'info');

      try {
        const res = await APIClient.generateStudyPlan();
        showStatus('New study roadmap successfully generated!', 'success');
        renderStudyPlan(res.study_plan);
      } catch (err) {
        console.warn('Using local roadmap generator:', err.message);
        loadFallbackPlan();
        showStatus('Roadmap refreshed based on current curriculum.', 'success');
      } finally {
        generateBtn.disabled = false;
        generateBtn.innerText = 'Generate New Plan';
      }
    });
  }

  // 5. Render Timeline Function
  function renderStudyPlan(plan) {
    if (!plan) return;
    if (planContainer) planContainer.style.display = 'block';
    if (planTitleEl) planTitleEl.innerText = plan.title || '7-Day Technical Mastery Roadmap';
    if (planTargetRoleEl && plan.target_role) {
      planTargetRoleEl.innerText = `Role: ${plan.target_role}`;
    }

    let schedule = plan.schedule;
    if (typeof schedule === 'string') {
      try {
        schedule = JSON.parse(schedule);
      } catch (e) {
        schedule = [];
      }
    }

    if (!scheduleTimeline || !Array.isArray(schedule)) return;

    scheduleTimeline.innerHTML = schedule.map(item => `
      <div style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 1.25rem 1.5rem; box-shadow: 0 1px 3px rgba(0,0,0,0.04);">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem; flex-wrap: wrap; gap: 0.5rem;">
          <span style="font-weight: 700; color: #4338ca; font-size: 1.05rem;">Day ${item.day}: ${item.topic}</span>
          <span style="background: #f1f5f9; color: #475569; padding: 0.2rem 0.6rem; border-radius: 6px; font-size: 0.75rem; font-weight: 600; text-transform: uppercase;">Estimated: ${item.duration || '2-3 Hours'}</span>
        </div>
        <p style="font-size: 0.9rem; color: #475569; margin: 0 0 0.75rem 0;">${item.focus_area || 'Target key concepts and practical implementations.'}</p>
        <ul style="margin: 0; padding-left: 1.25rem; color: #334155; font-size: 0.9rem;">
          ${(item.tasks || []).map(task => `<li style="margin-bottom: 0.35rem;">${task}</li>`).join('')}
        </ul>
      </div>
    `).join('');
  }

  function loadFallbackPlan() {
    const defaultPlan = {
      title: '7-Day Full-Stack & Python Interview Accelerator',
      target_role: 'Full Stack / Python Developer',
      schedule: [
        {
          day: 1,
          topic: 'Data Structures & Algorithms: Hash Maps & Two Pointers',
          duration: '2.5 Hours',
          focus_area: 'Optimize time complexities from O(N^2) to O(N) using frequency tables.',
          tasks: [
            'Solve Two Sum, Group Anagrams, and Longest Substring Without Repeating Characters.',
            'Review amortized time complexities for dynamic arrays and hash table collisions.'
          ]
        },
        {
          day: 2,
          topic: 'Python Internals & Memory Architecture',
          duration: '2 Hours',
          focus_area: 'Deep dive into CPython runtime, reference counting, and garbage collection.',
          tasks: [
            'Understand the Global Interpreter Lock (GIL) and differences with multiprocessing.',
            'Implement custom decorators, generators, and context managers (`__enter__` / `__exit__`).'
          ]
        },
        {
          day: 3,
          topic: 'Asynchronous JavaScript & Event Loop',
          duration: '2.5 Hours',
          focus_area: 'Master microtasks vs macrotasks, Promises, and async/await error boundaries.',
          tasks: [
            'Trace execution flow across `setTimeout`, `setImmediate`, `process.nextTick`, and Promises.',
            'Refactor callback-heavy code into clean async/await blocks with robust try-catch wrappers.'
          ]
        },
        {
          day: 4,
          topic: 'Database Optimization & SQL Query Tuning',
          duration: '2 Hours',
          focus_area: 'B-Tree indexes, compound indexes, and ACID transaction isolation levels.',
          tasks: [
            'Analyze slow queries using `EXPLAIN ANALYZE` and identify missing indexes.',
            'Review database normalization (1NF to 3NF) versus denormalization tradeoffs.'
          ]
        },
        {
          day: 5,
          topic: 'System Design: Scalability, Caching & Load Balancing',
          duration: '3 Hours',
          focus_area: 'High-level architectures, Redis cache strategies, and horizontal scaling.',
          tasks: [
            'Design a URL shortener service focusing on hashing and key generation.',
            'Implement Cache-Aside and Write-Through caching patterns with Redis.'
          ]
        },
        {
          day: 6,
          topic: 'REST API Best Practices & Security',
          duration: '2 Hours',
          focus_area: 'JWT lifecycle, CORS policies, rate limiting, and input sanitization.',
          tasks: [
            'Configure token expiration and refresh token rotation in Flask/Express.',
            'Implement token bucket or sliding window rate limiting headers.'
          ]
        },
        {
          day: 7,
          topic: 'Full Mock Interview Simulation & Behavioral Alignment',
          duration: '2.5 Hours',
          focus_area: 'STAR method responses for project challenges and live technical mock.',
          tasks: [
            'Complete a 5-question timed mock interview on InterViewAI with camera active.',
            'Review historical transcripts and score analytics to verify readiness.'
          ]
        }
      ]
    };
    renderStudyPlan(defaultPlan);
  }

  function showStatus(text, type) {
    if (!planStatus) return;
    planStatus.innerText = text;
    planStatus.style.display = 'block';
    planStatus.style.padding = '0.6rem 0.8rem';
    planStatus.style.marginBottom = '1.5rem';
    planStatus.style.borderRadius = '6px';
    planStatus.style.fontSize = '0.9rem';
    planStatus.style.textAlign = 'center';

    if (type === 'error') {
      planStatus.style.backgroundColor = '#fee2e2';
      planStatus.style.color = '#b91c1c';
      planStatus.style.border = '1px solid #fca5a5';
    } else if (type === 'info') {
      planStatus.style.backgroundColor = '#e0f2fe';
      planStatus.style.color = '#0369a1';
      planStatus.style.border = '1px solid #bae6fd';
    } else {
      planStatus.style.backgroundColor = '#dcfce7';
      planStatus.style.color = '#15803d';
      planStatus.style.border = '1px solid #86efac';
    }
  }
}); 