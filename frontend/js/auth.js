/**
 * InterviewAI — Authentication Handler
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Clear any broken token on auth screen visit
  // (Prevents loop redirects if old token was invalid)
  const isAuthPage = window.location.pathname.includes('login.html') || window.location.pathname.includes('register.html');

  // 2. Handle Registration Click
  const registerBtn = document.getElementById('registerSubmitBtn') || document.querySelector('#registerForm button');
  const registerMessage = document.getElementById('registerMessage');

  if (registerBtn) {
    registerBtn.addEventListener('click', async (e) => {
      e.preventDefault();

      const nameInput = document.getElementById('name');
      const emailInput = document.getElementById('email');
      const passwordInput = document.getElementById('password');

      const name = nameInput ? nameInput.value.trim() : '';
      const email = emailInput ? emailInput.value.trim() : '';
      const password = passwordInput ? passwordInput.value : '';

      if (!name || !email || !password) {
        showMessage(registerMessage, 'Please fill in all fields.', 'error');
        return;
      }

      registerBtn.disabled = true;
      registerBtn.innerText = 'Creating Account...';
      clearMessage(registerMessage);

      try {
        const response = await APIClient.register({
          name: name,
          email: email,
          password: password,
          target_role: 'Software Developer',
          experience_level: 'Fresher',
          skills: 'Python, SQL, Web Development'
        });

        if (response.access_token) {
          showMessage(registerMessage, 'Account created! Redirecting to Dashboard...', 'success');
          setTimeout(() => {
            window.location.href = 'dashboard.html';
          }, 800);
        }
      } catch (err) {
        showMessage(registerMessage, err.message || 'Registration failed.', 'error');
        registerBtn.disabled = false;
        registerBtn.innerText = 'Create Account';
      }
    });
  }

  // 3. Handle Login Click
  const loginBtn = document.getElementById('loginSubmitBtn') || document.querySelector('#loginForm button');
  const loginMessage = document.getElementById('loginMessage');

  if (loginBtn) {
    loginBtn.addEventListener('click', async (e) => {
      e.preventDefault();

      const emailInput = document.getElementById('email');
      const passwordInput = document.getElementById('password');

      const email = emailInput ? emailInput.value.trim() : '';
      const password = passwordInput ? passwordInput.value : '';

      if (!email || !password) {
        showMessage(loginMessage, 'Please enter your email and password.', 'error');
        return;
      }

      loginBtn.disabled = true;
      loginBtn.innerText = 'Signing In...';
      clearMessage(loginMessage);

      try {
        const response = await APIClient.login({
          email: email,
          password: password
        });

        if (response.access_token) {
          showMessage(loginMessage, 'Login successful! Redirecting...', 'success');
          setTimeout(() => {
            window.location.href = 'dashboard.html';
          }, 800);
        }
      } catch (err) {
        showMessage(loginMessage, err.message || 'Invalid email or password.', 'error');
        loginBtn.disabled = false;
        loginBtn.innerText = 'Sign In';
      }
    });
  }
});

function showMessage(el, text, type) {
  if (!el) {
    alert(text);
    return;
  }
  el.innerText = text;
  el.style.display = 'block';
  el.style.padding = '0.6rem 0.8rem';
  el.style.marginTop = '1rem';
  el.style.borderRadius = '6px';
  el.style.fontSize = '0.9rem';
  el.style.textAlign = 'center';

  if (type === 'error') {
    el.style.backgroundColor = '#fee2e2';
    el.style.color = '#b91c1c';
    el.style.border = '1px solid #fca5a5';
  } else {
    el.style.backgroundColor = '#dcfce7';
    el.style.color = '#15803d';
    el.style.border = '1px solid #86efac';
  }
}

function clearMessage(el) {
  if (!el) return;
  el.innerText = '';
  el.style.display = 'none';
}