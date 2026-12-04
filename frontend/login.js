const DEFAULT_API_URL = window.location.port === '5173' ? 'http://localhost:8000' : window.location.origin;
const savedAPIURL = localStorage.getItem('deliverypro-api');
const integratedFrontend = window.location.pathname.startsWith('/frontend/') && window.location.port !== '5173';
const useSameOrigin = integratedFrontend && ['http://localhost:8000', 'http://127.0.0.1:8000'].includes(savedAPIURL);
const API_URL = (useSameOrigin ? window.location.origin : savedAPIURL || DEFAULT_API_URL).replace(/\/$/, '');
const AUTH_TOKEN_KEY = 'deliverypro-token';

function connectionError() {
  if (window.location.protocol === 'file:') {
    return 'Abra o frontend pelo servidor local em http://localhost:5173. Páginas abertas diretamente como arquivo não podem acessar a API.';
  }
  return 'Não foi possível acessar a API. Confirme se ela está ativa em ' + API_URL + ' e se o endereço do frontend está liberado no CORS.';
}

const loginForm = document.querySelector('#login-form');
const registerForm = document.querySelector('#register-form');
const message = document.querySelector('#auth-message');

async function authRequest(path, payload, token) {
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method: payload ? 'POST' : 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      ...(payload ? { body: JSON.stringify(payload) } : {}),
    });
  } catch {
    throw new Error(connectionError());
  }

  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    const detail = typeof result.detail === 'string' ? result.detail : 'Verifique os dados informados.';
    const error = new Error(detail);
    error.status = response.status;
    throw error;
  }
  return result;
}

function showMessage(text, isError = false) {
  message.textContent = text;
  message.classList.toggle('error', isError);
  message.hidden = false;
}

function setMode(mode) {
  const isLogin = mode === 'login';
  loginForm.hidden = !isLogin;
  registerForm.hidden = isLogin;
  document.querySelector('#show-login').classList.toggle('active', isLogin);
  document.querySelector('#show-login').setAttribute('aria-selected', String(isLogin));
  document.querySelector('#show-register').classList.toggle('active', !isLogin);
  document.querySelector('#show-register').setAttribute('aria-selected', String(!isLogin));
  document.querySelector('#auth-title').textContent = isLogin ? 'Acesse sua conta' : 'Crie sua conta';
  document.querySelector('#auth-description').textContent = isLogin
    ? 'Entre para continuar gerenciando sua operação.'
    : 'Cadastre seu acesso de administrador ao DeliveryPro.';
  message.hidden = true;
}

function setBusy(form, busy) {
  form.querySelector('[type="submit"]').disabled = busy;
}

async function startSession(email, senha) {
  const result = await authRequest('/admins/login', { email, senha });
  sessionStorage.setItem(AUTH_TOKEN_KEY, result.access_token);
  window.location.replace('index.html');
}

document.querySelector('#show-login').addEventListener('click', () => setMode('login'));
document.querySelector('#show-register').addEventListener('click', () => setMode('register'));

loginForm.addEventListener('submit', async event => {
  event.preventDefault();
  setBusy(loginForm, true);
  const formData = new FormData(loginForm);
  try {
    await startSession(formData.get('email'), formData.get('senha'));
  } catch (error) {
    showMessage(error.message, true);
  } finally {
    setBusy(loginForm, false);
  }
});

registerForm.addEventListener('submit', async event => {
  event.preventDefault();
  setBusy(registerForm, true);
  const formData = new FormData(registerForm);
  const email = formData.get('email');
  const senha = formData.get('senha');

  if (senha !== formData.get('confirmar-senha')) {
    showMessage('As senhas não conferem.', true);
    setBusy(registerForm, false);
    return;
  }

  try {
    await authRequest('/admins/', {
      nome: formData.get('nome'),
      email,
      senha,
    });
    await startSession(email, senha);
  } catch (error) {
    showMessage(error.message, true);
  } finally {
    setBusy(registerForm, false);
  }
});

document.querySelector('#auth-theme').addEventListener('click', () => {
  document.body.classList.toggle('dark');
  localStorage.setItem('deliverypro-theme', document.body.classList.contains('dark') ? 'dark' : 'light');
});
if (localStorage.getItem('deliverypro-theme') === 'dark') document.body.classList.add('dark');

async function redirectAuthenticatedAdmin() {
  const token = sessionStorage.getItem(AUTH_TOKEN_KEY);
  if (!token) return;

  try {
    await authRequest('/admins/me', null, token);
    window.location.replace('index.html');
  } catch (error) {
    if (error.status === 401) {
      sessionStorage.removeItem(AUTH_TOKEN_KEY);
    } else {
      showMessage(error.message, true);
    }
  }
}

redirectAuthenticatedAdmin();
