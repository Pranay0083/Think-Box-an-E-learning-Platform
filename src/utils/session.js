// Where the signed-in user's id and JWT live in the browser.
// "Remember me" uses localStorage (survives restarts); otherwise sessionStorage.
const KEYS = ['userID', 'isLogin', 'authToken'];

const isValidToken = (token) =>
  typeof token === 'string' && token !== '' && token !== 'undefined' && token !== 'null';

export const clearSession = () => {
  KEYS.forEach((key) => {
    localStorage.removeItem(key);
    sessionStorage.removeItem(key);
  });
};

// Stores the session only when the API actually returned a token.
// Returns false (and stores nothing) otherwise.
export const saveSession = ({ userId, token }, remember) => {
  if (!isValidToken(token) || !userId) {
    clearSession();
    return false;
  }
  const storage = remember ? localStorage : sessionStorage;
  storage.setItem('userID', userId);
  storage.setItem('isLogin', 'true');
  storage.setItem('authToken', token);
  return true;
};

// Run once at startup: drop a half-written session (e.g. isLogin set but the
// token missing or the literal string "undefined") so the UI never looks
// signed in without a usable token.
export const sanitizeSession = () => {
  [localStorage, sessionStorage].forEach((storage) => {
    if (storage.getItem('isLogin') && !isValidToken(storage.getItem('authToken'))) {
      KEYS.forEach((key) => storage.removeItem(key));
    }
  });
};
