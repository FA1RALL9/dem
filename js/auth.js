const STORAGE_KEY = "trial_site_users";
const SESSION_KEY = "trial_site_session";

function getUsers() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveUsers(users) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
}

function setSession(user) {
  sessionStorage.setItem(
    SESSION_KEY,
    JSON.stringify({ email: user.email, name: user.name })
  );
}

function getSession() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function clearSession() {
  sessionStorage.removeItem(SESSION_KEY);
}

function showMessage(el, text, type) {
  if (!el) return;
  el.textContent = text;
  el.className = `form-message visible ${type}`;
}

function hideMessage(el) {
  if (!el) return;
  el.textContent = "";
  el.className = "form-message";
}

function setFieldError(input, errorEl, message) {
  if (message) {
    input.classList.add("invalid");
    if (errorEl) errorEl.textContent = message;
    return false;
  }
  input.classList.remove("invalid");
  if (errorEl) errorEl.textContent = "";
  return true;
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function validatePassword(password) {
  if (password.length < 6) {
    return "Пароль должен быть не короче 6 символов";
  }
  return "";
}

function initPasswordToggle(container) {
  const input = container.querySelector("input");
  const btn = container.querySelector("[data-toggle-password]");
  if (!input || !btn) return;

  btn.addEventListener("click", () => {
    const hidden = input.type === "password";
    input.type = hidden ? "text" : "password";
    btn.textContent = hidden ? "Скрыть" : "Показать";
  });
}

function handleRegister(form) {
  const messageEl = form.querySelector("[data-form-message]");
  const nameInput = form.querySelector("#name");
  const emailInput = form.querySelector("#email");
  const passwordInput = form.querySelector("#password");
  const confirmInput = form.querySelector("#passwordConfirm");

  const nameErr = form.querySelector("[data-error-for='name']");
  const emailErr = form.querySelector("[data-error-for='email']");
  const passwordErr = form.querySelector("[data-error-for='password']");
  const confirmErr = form.querySelector("[data-error-for='passwordConfirm']");

  hideMessage(messageEl);

  const name = nameInput.value.trim();
  const email = emailInput.value.trim().toLowerCase();
  const password = passwordInput.value;
  const confirm = confirmInput.value;

  let valid = true;
  valid =
    setFieldError(
      nameInput,
      nameErr,
      name.length < 2 ? "Введите имя (минимум 2 символа)" : ""
    ) && valid;
  valid =
    setFieldError(
      emailInput,
      emailErr,
      !isValidEmail(email) ? "Введите корректный email" : ""
    ) && valid;
  valid =
    setFieldError(passwordInput, passwordErr, validatePassword(password)) &&
    valid;
  valid =
    setFieldError(
      confirmInput,
      confirmErr,
      password !== confirm ? "Пароли не совпадают" : ""
    ) && valid;

  if (!valid) return;

  const users = getUsers();
  if (users.some((u) => u.email === email)) {
    setFieldError(emailInput, emailErr, "Этот email уже зарегистрирован");
    showMessage(messageEl, "Пользователь с таким email уже существует", "error");
    return;
  }

  users.push({ name, email, password });
  saveUsers(users);
  setSession({ name, email });

  showMessage(messageEl, "Регистрация успешна! Перенаправление…", "success");
  form.querySelector("[type='submit']").disabled = true;

  setTimeout(() => {
    window.location.href = "index.html";
  }, 1200);
}

function handleLogin(form) {
  const messageEl = form.querySelector("[data-form-message]");
  const emailInput = form.querySelector("#email");
  const passwordInput = form.querySelector("#password");
  const emailErr = form.querySelector("[data-error-for='email']");
  const passwordErr = form.querySelector("[data-error-for='password']");

  hideMessage(messageEl);

  const email = emailInput.value.trim().toLowerCase();
  const password = passwordInput.value;

  let valid = true;
  valid =
    setFieldError(
      emailInput,
      emailErr,
      !isValidEmail(email) ? "Введите корректный email" : ""
    ) && valid;
  valid =
    setFieldError(
      passwordInput,
      passwordErr,
      !password ? "Введите пароль" : ""
    ) && valid;

  if (!valid) return;

  const user = getUsers().find((u) => u.email === email && u.password === password);

  if (!user) {
    showMessage(messageEl, "Неверный email или пароль", "error");
    setFieldError(emailInput, emailErr, "");
    setFieldError(passwordInput, passwordErr, "");
    return;
  }

  setSession({ name: user.name, email: user.email });
  showMessage(messageEl, "Вход выполнен! Перенаправление…", "success");
  form.querySelector("[type='submit']").disabled = true;

  setTimeout(() => {
    window.location.href = "index.html";
  }, 800);
}

document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll(".password-toggle").forEach(initPasswordToggle);

  const registerForm = document.getElementById("register-form");
  if (registerForm) {
    registerForm.addEventListener("submit", (e) => {
      e.preventDefault();
      handleRegister(registerForm);
    });
  }

  const loginForm = document.getElementById("login-form");
  if (loginForm) {
    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();
      handleLogin(loginForm);
    });
  }
});

export { getSession, clearSession, getUsers };
