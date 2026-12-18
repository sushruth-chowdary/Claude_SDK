/* ==========================================================
   Code Fashion — Login page behaviour
   ========================================================== */
(function () {
  "use strict";

  const form = document.getElementById("login-form");
  const emailInput = document.getElementById("email");
  const passwordInput = document.getElementById("password");
  const rememberInput = document.getElementById("remember");
  const toggleBtn = document.getElementById("toggle-password");
  const submitBtn = document.getElementById("submit-btn");
  const submitLabel = submitBtn.querySelector(".btn__label");
  const statusEl = document.getElementById("form-status");

  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const MIN_PASSWORD = 8;
  const REMEMBER_KEY = "cf-remembered-email";

  /* ---------- Validators ---------- */
  const validators = {
    email(value) {
      const v = value.trim();
      if (!v) return "Please enter your email address.";
      if (!EMAIL_RE.test(v)) return "Please enter a valid email address, e.g. name@example.com.";
      return "";
    },
    password(value) {
      if (!value) return "Please enter your password.";
      if (value.length < MIN_PASSWORD) return `Password must be at least ${MIN_PASSWORD} characters.`;
      return "";
    },
  };

  function setFieldError(input, message) {
    const errorEl = document.getElementById(`${input.id}-error`);
    errorEl.textContent = message;
    if (message) {
      input.setAttribute("aria-invalid", "true");
    } else {
      input.removeAttribute("aria-invalid");
    }
  }

  function validateField(input) {
    const message = validators[input.name](input.value);
    setFieldError(input, message);
    return !message;
  }

  /* Validate on blur; once a field has been flagged, re-validate as the user types. */
  [emailInput, passwordInput].forEach((input) => {
    input.addEventListener("blur", () => {
      if (input.value) validateField(input);
    });
    input.addEventListener("input", () => {
      if (input.getAttribute("aria-invalid") === "true") validateField(input);
      hideStatus();
    });
  });

  /* ---------- Show / hide password ---------- */
  toggleBtn.addEventListener("click", () => {
    const show = passwordInput.type === "password";
    passwordInput.type = show ? "text" : "password";
    toggleBtn.textContent = show ? "Hide" : "Show";
    toggleBtn.setAttribute("aria-label", show ? "Hide password" : "Show password");
    toggleBtn.setAttribute("aria-pressed", String(show));
    passwordInput.focus();
  });

  /* ---------- Status banner ---------- */
  function showStatus(message, type) {
    statusEl.textContent = message;
    statusEl.className = `form-status form-status--${type}`;
    statusEl.hidden = false;
  }

  function hideStatus() {
    if (!statusEl.hidden && !submitBtn.classList.contains("is-success")) {
      statusEl.hidden = true;
      statusEl.textContent = "";
    }
  }

  /* ---------- Loading state ---------- */
  function setLoading(isLoading) {
    submitBtn.disabled = isLoading;
    submitBtn.classList.toggle("is-loading", isLoading);
    submitBtn.setAttribute("aria-busy", String(isLoading));
    submitLabel.textContent = isLoading ? "Signing in..." : "Sign In";
    form.setAttribute("aria-busy", String(isLoading));
  }

  /* ---------- Mock backend ---------- */
  function mockSignIn({ email }) {
    return new Promise((resolve) => {
      setTimeout(() => resolve({ ok: true, name: email.split("@")[0] }), 1500);
    });
  }

  /* ---------- Submit ---------- */
  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const emailOk = validateField(emailInput);
    const passwordOk = validateField(passwordInput);

    if (!emailOk || !passwordOk) {
      showStatus("Please fix the highlighted fields and try again.", "error");
      (emailOk ? passwordInput : emailInput).focus();
      return;
    }

    hideStatus();
    setLoading(true);
    showStatus("Signing in...", "info");

    const email = emailInput.value.trim();

    try {
      const result = await mockSignIn({ email, password: passwordInput.value });

      try {
        if (rememberInput.checked) localStorage.setItem(REMEMBER_KEY, email);
        else localStorage.removeItem(REMEMBER_KEY);
      } catch (_) { /* storage unavailable — ignore */ }

      setLoading(false);
      submitBtn.classList.add("is-success");
      submitBtn.disabled = true;
      submitLabel.textContent = "Signed in ✓";
      showStatus(`Welcome back, ${result.name}! You have signed in successfully.`, "success");
      passwordInput.value = "";
    } catch (err) {
      setLoading(false);
      showStatus("Something went wrong. Please try again.", "error");
    }
  });

  /* ---------- Social sign-in (mock) ---------- */
  document.querySelectorAll(".btn--social").forEach((btn) => {
    btn.addEventListener("click", () => {
      showStatus(`Redirecting to ${btn.dataset.provider} sign-in... (demo only)`, "info");
    });
  });

  /* ---------- Restore remembered email ---------- */
  try {
    const saved = localStorage.getItem(REMEMBER_KEY);
    if (saved) {
      emailInput.value = saved;
      rememberInput.checked = true;
    }
  } catch (_) { /* storage unavailable — ignore */ }
})();
