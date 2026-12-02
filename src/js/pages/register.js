import { registerUser } from "../api/auth.js";

export function initRegister() {
  const form = document.querySelector("#register-form");
  const message = document.querySelector("#register-message");
  const emailInput = document.querySelector("#register-email");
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

    const name = formData.get("name").trim();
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
    submitButton.textContent = "Creating account...";
    form.setAttribute("aria-busy", "true");

    message.className = "";
    message.textContent = "Creating your account...";

    try {
      await registerUser({ name, email, password });

      form.reset();
      form.hidden = true;

      message.className = "alert alert-success";
      message.textContent =
        "Your account has been created successfully.";
      message.focus();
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
      submitButton.textContent = "Create account";
      form.setAttribute("aria-busy", "false");
    }
  });
}