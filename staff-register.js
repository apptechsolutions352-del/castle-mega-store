const form = document.getElementById('staffRegistrationForm');
const message = document.getElementById('registrationMessage');
const button = document.getElementById('registrationButton');
let turnstileWidget;
let turnstileToken = '';

async function setupTurnstile() {
  try {
    const response = await fetch('/api/register/config', { credentials: 'same-origin' });
    const config = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(config.error || 'Registration is not available.');
    let attempts = 0;
    const renderWidget = () => {
      if (!window.turnstile) {
        attempts += 1;
        if (attempts >= 50) {
          document.getElementById('turnstileWidget').textContent = 'Anti-spam verification did not load.';
          message.textContent = 'Refresh and try again.';
          return;
        }
        setTimeout(renderWidget, 100);
        return;
      }
      turnstileWidget = window.turnstile.render('#turnstileWidget', {
        sitekey: config.siteKey,
        action: 'staff_registration',
        callback(token) {
          turnstileToken = token;
          button.disabled = false;
        },
        'expired-callback'() {
          turnstileToken = '';
          button.disabled = true;
        },
        'error-callback'() {
          turnstileToken = '';
          button.disabled = true;
          message.textContent = 'Anti-spam verification failed to load. Refresh and try again.';
        }
      });
    };
    renderWidget();
  } catch (error) {
    document.getElementById('turnstileWidget').textContent = error.message;
    message.textContent = 'Staff registration is temporarily unavailable.';
  }
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  const email = form.elements.email.value.trim();
  const password = form.elements.password.value;
  const confirmation = form.elements.passwordConfirm.value;
  message.textContent = '';

  if (password !== confirmation) {
    message.textContent = 'Passwords do not match.';
    return;
  }
  if (new TextEncoder().encode(password).length > 72) {
    message.textContent = 'Password is too long. Use no more than 72 UTF-8 bytes.';
    return;
  }
  if (!turnstileToken) {
    message.textContent = 'Complete the anti-spam check before submitting.';
    return;
  }
  button.disabled = true;
  try {
    const response = await fetch('/api/register', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, turnstileToken })
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || 'Could not submit the request.');
    form.reset();
    message.textContent = data.message;
  } catch (error) {
    message.textContent = error.message;
  } finally {
    turnstileToken = '';
    button.disabled = true;
    if (turnstileWidget !== undefined) window.turnstile.reset(turnstileWidget);
  }
});

setupTurnstile();
