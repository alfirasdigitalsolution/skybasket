import { renderHeader } from '../components/header.js';
import { renderFooter } from '../components/footer.js';
import { loginDemoUser, registerDemoUser } from '../services/accountService.js';
import { appPath } from '../utils/paths.js';

function bindLoginForm() {
  const form = document.getElementById('login-form');
  form?.addEventListener('submit', (event) => {
    event.preventDefault();
    loginDemoUser({ email: document.getElementById('login-email').value });
    window.location.assign(appPath('account.html'));
  });
}

function bindRegisterForm() {
  const form = document.getElementById('register-form');
  const passwordInput = document.getElementById('reg-password');
  const confirmPasswordInput = document.getElementById('reg-confirm-password');
  const showPasswordsInput = document.getElementById('show-passwords');

  const validatePasswordMatch = () => {
    confirmPasswordInput.setCustomValidity(
      confirmPasswordInput.value && confirmPasswordInput.value !== passwordInput.value
        ? 'Passwords do not match.'
        : ''
    );
  };

  passwordInput?.addEventListener('input', validatePasswordMatch);
  confirmPasswordInput?.addEventListener('input', validatePasswordMatch);
  showPasswordsInput?.addEventListener('change', () => {
    const inputType = showPasswordsInput.checked ? 'text' : 'password';
    passwordInput.type = inputType;
    confirmPasswordInput.type = inputType;
  });

  form?.addEventListener('submit', (event) => {
    event.preventDefault();
    validatePasswordMatch();
    if (!form.reportValidity()) return;

    registerDemoUser({
      name: document.getElementById('reg-name').value,
      email: document.getElementById('reg-email').value,
      phone: document.getElementById('reg-phone').value,
      city: document.getElementById('reg-city').value,
      street: document.getElementById('reg-street').value,
      flatHouseNumber: document.getElementById('reg-flat-house').value
    });
    window.location.assign(appPath('account.html'));
  });
}

document.addEventListener('DOMContentLoaded', () => {
  renderHeader();
  renderFooter();
  bindLoginForm();
  bindRegisterForm();
});
