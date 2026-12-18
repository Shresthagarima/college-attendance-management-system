
document.addEventListener("DOMContentLoaded", () => {

    const loginForm = document.getElementById("loginForm");
    const emailInput = document.getElementById("email");
    const passwordInput = document.getElementById("password");
    const message = document.getElementById("message");

    if (!loginForm || !emailInput || !passwordInput || !message) {
        console.error("Login form elements not found.");
        return;
    }

    loginForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const email = emailInput.value.trim().toLowerCase();
        const password = passwordInput.value;

        if (!email || !password) {
            message.textContent = "Please enter email and password.";
            message.style.color = "red";
            return;
        }

        message.textContent = "Signing in...";
        message.style.color = "blue";

        const loginButton = loginForm.querySelector("button[type='submit']");
        loginButton.disabled = true;
        loginButton.textContent = "Please wait...";

        try {
            const response = await fetch("/api/auth/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    email: email,
                    password: password
                })
            });

            const data = await response.json();

            if (!response.ok) {
                message.textContent =
                    data.message || "Invalid email or password.";
                message.style.color = "red";
                return;
            }

            if (!data.token || !data.user) {
                message.textContent = "Invalid server response.";
                message.style.color = "red";
                return;
            }

            // Save login information
            localStorage.setItem("token", data.token);
            localStorage.setItem("user", JSON.stringify(data.user));

            message.textContent = "Login successful!";
            message.style.color = "green";

            // Redirect to dashboard
            window.location.href = "/dashboard.html";

        } catch (error) {
            console.error("Login error:", error);

            message.textContent =
                "Unable to connect to the server. Please try again.";

            message.style.color = "red";

        } finally {
            loginButton.disabled = false;
            loginButton.textContent = "Login";
        }
    });

});
