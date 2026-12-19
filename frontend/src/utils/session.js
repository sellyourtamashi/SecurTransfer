const ACCESS = 'access_token';
const REFRESH = 'refresh_token';
const USER = 'username';

export function getToken() {
  return localStorage.getItem(ACCESS);
}

export function getUsername() {
  return localStorage.getItem(USER) || '';
}

export function isLoggedIn() {
  return Boolean(getToken());
}

export function saveSession({ access, refresh }, username) {
  localStorage.setItem(ACCESS, access);
  if (refresh) localStorage.setItem(REFRESH, refresh);
  localStorage.setItem(USER, username);
}

export function clearSession() {
  localStorage.removeItem(ACCESS);
  localStorage.removeItem(REFRESH);
  localStorage.removeItem(USER);
}
