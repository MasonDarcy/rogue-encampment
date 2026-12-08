import { api } from './api.js';
import { h } from './util.js';
import { icon } from './icons.js';
import { startApp } from './app.js';
import { forgetDeviceKeys } from './e2ee.js';

async function boot() {
  try {
    await api.get('/api/me');
    startApp();
  } catch (e) {
    // Signed out (not just unreachable): a signed-out device keeps no DM key.
    if (e.message === 'Not logged in') await forgetDeviceKeys();
    renderAuth();
  }
}

async function renderAuth(mode = 'login') {
  const root = document.getElementById('root');
  root.innerHTML = '';
  let serverName = 'Campfire';
  try { serverName = (await api.get('/api/server')).name; } catch { /* ignore */ }

  const err = h('div', { class: 'error-text', hidden: true });
  const username = h('input', { class: 'input', autocomplete: 'username', maxLength: 32, required: true });
  const password = h('input', { class: 'input', type: 'password', autocomplete: mode === 'login' ? 'current-password' : 'new-password', required: true });
  const joinCode = h('input', { class: 'input', autocomplete: 'off', placeholder: 'Ask whoever runs the server' });
  const submit = h('button', { class: 'btn btn-primary', type: 'submit' }, mode === 'login' ? 'Log In' : 'Create Account');

  const form = h('form', {
    class: 'auth-card',
    onsubmit: async (e) => {
      e.preventDefault();
      err.hidden = true;
      submit.disabled = true;
      try {
        if (mode === 'login') await api.post('/api/login', { username: username.value.trim(), password: password.value });
        else await api.post('/api/register', { username: username.value.trim(), password: password.value, joinCode: joinCode.value.trim() });
        startApp();
      } catch (ex) {
        err.textContent = ex.message;
        err.hidden = false;
        submit.disabled = false;
      }
    },
  },
  h('div', { style: { display: 'flex', justifyContent: 'center', marginBottom: '12px', color: '#5865f2' } }, icon('flame', 48)),
  h('h1', null, mode === 'login' ? 'Welcome back!' : 'Create an account'),
  h('div', { class: 'auth-sub' }, mode === 'login' ? `Log in to ${serverName}` : `Join ${serverName}`),
  h('div', { class: 'field' }, h('label', null, 'Username'), username),
  h('div', { class: 'field' }, h('label', null, 'Password'), password),
  mode === 'register' ? h('div', { class: 'field' }, h('label', null, 'Invite code'), joinCode) : null,
  submit,
  err,
  h('div', { class: 'auth-switch' },
    mode === 'login' ? 'Need an account? ' : 'Already have an account? ',
    h('a', { onclick: () => renderAuth(mode === 'login' ? 'register' : 'login') }, mode === 'login' ? 'Register' : 'Log in')));

  root.appendChild(h('div', { class: 'auth-wrap' }, form));
  username.focus();
}

boot();
