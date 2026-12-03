import { loginUser } from "../api/auth.js";
import { saveSession } from "../storage/session.js";

export function initLogin() {
  const form = document.querySelector("#login-form");
  const message = document.querySelector("#login-message");
  const emailInput = document.querySelector("#login-email");
  const submitButton = form.querySelector('button[type="submit"]');

  let submitting = false;

  emailInput.addEventListener("input", () => {
    emailInput.setCustomValidity("");
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (submitting) {
      return;
    }

    const formData = new FormData(form);
    const email = formData.get("email").trim().toLowerCase();
    const password = formData.get("password");

    if (!/^[^@\s]+@stud\.noroff\.no$/.test(email)) {
      emailInput.setCustomValidity(
        "Please use your @stud.noroff.no email address.",
      );
      emailInput.reportValidity();
      return;
    }

    submitting = true;
    submitButton.disabled = true;
    submitButton.textContent = "Logging in...";
    form.setAttribute("aria-busy", "true");

    message.className = "";
    message.textContent = "Logging in...";

    try {
      const user = await loginUser({ email, password });

      saveSession(user);
      form.reset();

      window.location.assign(import.meta.env.BASE_URL);
    } catch (error) {
      message.className = "alert alert-danger";

      message.textContent =
        error instanceof TypeError
          ? "Could not connect. Check your connection and try again."
          : error.message;

      message.focus();
    } finally {
      submitting = false;
      submitButton.disabled = false;
      submitButton.textContent = "Log in";
      form.setAttribute("aria-busy", "false");
    }
  });
}