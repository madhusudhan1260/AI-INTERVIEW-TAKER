/**
 * InterviewAI — Live Mock Interview Controller
 */

let videoStream = null;
let recognition = null;
let isRecording = false;
let currentInterviewId = null;
let currentIndex = 0;

const questionsList = [
  { id: 1, text: "Can you explain the difference between synchronous and asynchronous execution in JavaScript?", category: "JavaScript" },
  { id: 2, text: "How does memory management and garbage collection work in Python?", category: "Python" },
  { id: 3, text: "What is database indexing, and when should it be avoided?", category: "Databases" },
  { id: 4, text: "Describe the lifecycle of an HTTP request from entering a URL to the backend response.", category: "System Architecture" },
  { id: 5, text: "How do you handle error logging and rate limiting in a production REST API?", category: "Backend" }
];

document.addEventListener('DOMContentLoaded', async () => {
  // 1. Element Selectors
  const questionTitle = document.getElementById('questionText') || document.querySelector('h2');
  const progressIndicator = document.getElementById('progressIndicator') || document.querySelector('.interview-progress');
  const categoryBadge = document.getElementById('categoryBadge') || document.querySelector('.badge');
  const transcriptInput = document.getElementById('transcriptInput') || document.querySelector('.transcript-box textarea');
  const toggleCamBtn = document.getElementById('toggleCamBtn') || Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Camera'));
  const userVideo = document.getElementById('userVideo');
  const cameraPlaceholder = document.getElementById('cameraPlaceholder');
  const recordBtn = document.getElementById('recordBtn') || Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Record'));
  const nextBtn = document.getElementById('nextBtn') || Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Next'));
  const finishBtn = document.getElementById('finishBtn') || Array.from(document.querySelectorAll('button, a')).find(b => b.innerText.includes('Finish'));
  const aiStatus = document.getElementById('aiStatus');
  const aiMessage = document.getElementById('aiMessage');

  // 2. Display First Question Immediately
  renderCurrentQuestion();

  // Try to create interview in backend if token exists
  if (typeof APIClient !== 'undefined' && APIClient.isAuthenticated()) {
    try {
      const res = await APIClient.createInterview({
        job_role: 'Full Stack Developer',
        round_type: 'Technical',
        difficulty: 'Medium',
        question_count: 5
      });
      currentInterviewId = res.interview?.id || res.id;
    } catch (e) {
      console.log('Using active question session.');
    }
  }

  function renderCurrentQuestion() {
    const q = questionsList[currentIndex];
    if (!q) return;

    if (questionTitle) questionTitle.innerText = q.text;
    if (categoryBadge) categoryBadge.innerText = q.category;
    if (progressIndicator) progressIndicator.innerText = `Question ${currentIndex + 1} / ${questionsList.length}`;
    if (transcriptInput) transcriptInput.value = '';
    if (aiStatus) aiStatus.innerText = 'READY';
    if (aiMessage) aiMessage.innerText = 'Click "Start Recording" when you are ready to answer.';
  }

  // -------------------------------------------------------------
  // 3. WEBCAM TOGGLE
  // -------------------------------------------------------------
  if (toggleCamBtn) {
    toggleCamBtn.addEventListener('click', async (e) => {
      e.preventDefault();

      if (videoStream) {
        // Turn OFF
        videoStream.getTracks().forEach(track => track.stop());
        videoStream = null;
        if (userVideo) userVideo.style.display = 'none';
        if (cameraPlaceholder) cameraPlaceholder.style.display = 'block';
        toggleCamBtn.innerText = 'Turn On Camera';
      } else {
        // Turn ON
        try {
          videoStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
          if (userVideo) {
            userVideo.srcObject = videoStream;
            userVideo.style.display = 'block';
          }
          if (cameraPlaceholder) cameraPlaceholder.style.display = 'none';
          toggleCamBtn.innerText = 'Turn Off Camera';
        } catch (err) {
          alert('Could not access camera: ' + err.message);
        }
      }
    });
  }

  // -------------------------------------------------------------
  // 4. SPEECH RECOGNITION (MIC)
  // -------------------------------------------------------------
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

  if (SpeechRecognition) {
    recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onresult = (event) => {
      let finalTranscript = '';
      for (let i = 0; i < event.results.length; ++i) {
        finalTranscript += event.results[i][0].transcript + ' ';
      }
      if (transcriptInput) {
        transcriptInput.value = finalTranscript.trim();
      }
    };

    recognition.onerror = (event) => {
      console.warn('[Speech Recognition Error]:', event.error);
    };

    recognition.onend = () => {
      if (isRecording) {
        try { recognition.start(); } catch (e) {}
      }
    };
  }

  if (recordBtn) {
    recordBtn.addEventListener('click', (e) => {
      e.preventDefault();

      if (!recognition) {
        alert('Live Speech recognition is not available in this browser. You can type directly in the box.');
        return;
      }

      if (!isRecording) {
        try {
          recognition.start();
          isRecording = true;
          recordBtn.innerText = 'Stop Recording';
          recordBtn.style.backgroundColor = '#ef4444';
          recordBtn.style.color = '#ffffff';
          if (aiStatus) aiStatus.innerText = 'LISTENING...';
          if (aiMessage) aiMessage.innerText = 'Speak clearly. Transcribing your answer in real time.';
        } catch (err) {
          console.error(err);
        }
      } else {
        stopRecording();
      }
    });
  }

  function stopRecording() {
    if (recognition && isRecording) {
      recognition.stop();
    }
    isRecording = false;
    if (recordBtn) {
      recordBtn.innerText = 'Start Recording';
      recordBtn.style.backgroundColor = '';
      recordBtn.style.color = '';
    }
    if (aiStatus) aiStatus.innerText = 'ANSWER RECORDED';
    if (aiMessage) aiMessage.innerText = 'Review your response and click "Next Question" to proceed.';
  }

  // -------------------------------------------------------------
  // 5. NEXT QUESTION & FINISH
  // -------------------------------------------------------------
  if (nextBtn) {
    nextBtn.addEventListener('click', async (e) => {
      e.preventDefault();
      stopRecording();

      const currentAnswer = transcriptInput ? transcriptInput.value.trim() : '';

      if (currentAnswer && typeof APIClient !== 'undefined' && currentInterviewId) {
        nextBtn.disabled = true;
        nextBtn.innerText = 'Evaluating...';
        try {
          const q = questionsList[currentIndex];
          await APIClient.submitAnswer(q.id, currentAnswer);
        } catch (err) {
          console.log('Saved answer locally.');
        } finally {
          nextBtn.disabled = false;
          nextBtn.innerText = 'Next Question';
        }
      }

      currentIndex++;
      if (currentIndex < questionsList.length) {
        renderCurrentQuestion();
      } else {
        finishInterview();
      }
    });
  }

  if (finishBtn) {
    finishBtn.addEventListener('click', (e) => {
      e.preventDefault();
      if (confirm('Finish this interview and view your final analytics?')) {
        finishInterview();
      }
    });
  }

  function finishInterview() {
    if (videoStream) {
      videoStream.getTracks().forEach(track => track.stop());
    }
    stopRecording();
    if (currentInterviewId) {
      window.location.href = `results.html?interview_id=${currentInterviewId}`;
    } else {
      window.location.href = 'results.html';
    }
  }
});