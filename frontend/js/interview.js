const questions = [
    "Can you explain the difference between synchronous and asynchronous execution in JavaScript?",
    "What is the difference between a list and a tuple in Python?",
    "Explain how indexing works in relational databases and when it is beneficial.",
    "Describe a challenging technical problem you solved recently and your approach.",
    "How does the Virtual DOM work in modern frontend frameworks?"
];

let currentQuestionIndex = 0;
let isRecording = false;
let recognition = null;
let mediaStream = null;

// UI Elements
const questionText = document.getElementById("questionText");
const progressIndicator = document.getElementById("progressIndicator");
const transcriptText = document.getElementById("transcriptText");
const recordBtn = document.getElementById("recordBtn");
const nextBtn = document.getElementById("nextBtn");
const aiStatus = document.getElementById("aiStatus");
const toggleCamBtn = document.getElementById("toggleCamBtn");
const userVideo = document.getElementById("userVideo");
const cameraPlaceholder = document.getElementById("cameraPlaceholder");

// Web Speech API Initialization
if ("webkitSpeechRecognition" in window || "SpeechRecognition" in window) {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onresult = (event) => {
        let transcript = "";
        for (let i = event.resultIndex; i < event.results.length; ++i) {
            transcript += event.results[i][0].transcript;
        }
        transcriptText.innerText = transcript;
    };

    recognition.onerror = (e) => {
        console.error("Speech Recognition Error:", e);
        aiStatus.innerText = "Error listening";
    };
} else {
    transcriptText.innerText = "Speech Recognition is not supported by your browser.";
}

// Camera Toggle Handler
toggleCamBtn.addEventListener("click", async () => {
    if (!mediaStream) {
        try {
            mediaStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
            userVideo.srcObject = mediaStream;
            cameraPlaceholder.style.display = "none";
            toggleCamBtn.innerText = "Turn Off Camera";
        } catch (err) {
            alert("Could not access camera: " + err.message);
        }
    } else {
        mediaStream.getTracks().forEach(track => track.stop());
        mediaStream = null;
        userVideo.srcObject = null;
        cameraPlaceholder.style.display = "block";
        toggleCamBtn.innerText = "Turn On Camera";
    }
});

// Recording Toggle Handler
recordBtn.addEventListener("click", () => {
    if (!recognition) return;

    if (!isRecording) {
        recognition.start();
        isRecording = true;
        recordBtn.innerText = "Stop Recording";
        recordBtn.style.backgroundColor = "#dc2626";
        aiStatus.innerText = "Listening...";
    } else {
        recognition.stop();
        isRecording = false;
        recordBtn.innerText = "Start Recording";
        recordBtn.style.backgroundColor = "";
        aiStatus.innerText = "Processing Answer...";
    }
});

// Next Question Handler
nextBtn.addEventListener("click", () => {
    if (isRecording) {
        recognition.stop();
        isRecording = false;
        recordBtn.innerText = "Start Recording";
        recordBtn.style.backgroundColor = "";
    }

    currentQuestionIndex++;
    if (currentQuestionIndex < questions.length) {
        questionText.innerText = questions[currentQuestionIndex];
        progressIndicator.innerText = `Question ${currentQuestionIndex + 1} / ${questions.length}`;
        transcriptText.innerText = "Your answer will appear here in real time...";
        aiStatus.innerText = "Ready";
    } else {
        window.location.href = "results.html";
    }
});