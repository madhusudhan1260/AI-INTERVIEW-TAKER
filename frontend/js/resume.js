const resumeForm = document.getElementById("resumeForm");
const resumeResult = document.getElementById("resumeResult");

if (resumeForm) {
    resumeForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const fileInput = document.getElementById("resumeFile");

        if (!fileInput.files.length) {
            resumeResult.innerText = "Please select a valid document.";
            resumeResult.style.color = "#dc2626";
            return;
        }

        const file = fileInput.files[0];
        resumeResult.innerText = `Uploading "${file.name}" for analysis...`;
        resumeResult.style.color = "var(--primary)";

        // Simulated asynchronous backend processing
        setTimeout(() => {
            resumeResult.innerText = "Resume parsed successfully! Questions updated in Dashboard.";
            resumeResult.style.color = "#16a34a";
        }, 1500);
    });
}