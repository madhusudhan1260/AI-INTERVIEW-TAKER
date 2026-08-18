const loginForm = document.getElementById("loginForm");

if (loginForm) {

    loginForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const email =
            document.getElementById("email").value;

        const password =
            document.getElementById("password").value;

        console.log("Login:", email);

        // Backend connection will be added later.

        document.getElementById("loginMessage").innerText =
            "Login system will be connected to the backend.";
    });
}


const registerForm =
    document.getElementById("registerForm");

if (registerForm) {

    registerForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const name =
            document.getElementById("name").value;

        const email =
            document.getElementById("email").value;

        console.log("Register:", name, email);

        document.getElementById("registerMessage").innerText =
            "Registration system will be connected to the backend.";
    });
}