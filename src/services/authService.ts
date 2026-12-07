export interface AuthUser {
  email: string;
  name: string;
}

interface StoredAccount {
  email: string;
  name: string;
  password: string;
}

const ACCOUNTS_KEY = 'fitai_accounts_db';
const SESSION_KEY = 'fitai_current_session';

function getAccounts(): Record<string, StoredAccount> {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function getCurrentSession(): AuthUser | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function registerAccount(params: {
  name: string;
  email: string;
  password: string;
}): { ok: true; user: AuthUser } | { ok: false; error: string } {
  const email = params.email.trim().toLowerCase();
  const name = params.name.trim();
  const password = params.password;

  if (!name || !email.includes('@') || password.length < 4) {
    return { ok: false, error: 'Geçerli bir ad, e-posta ve en az 4 karakterli şifre gir.' };
  }

  const accounts = getAccounts();
  if (accounts[email]) {
    return { ok: false, error: 'Bu e-posta ile zaten bir hesap var. Giriş yapabilirsin.' };
  }

  accounts[email] = { email, name, password };
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));

  const user = { email, name };
  localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  return { ok: true, user };
}

export function loginAccount(params: {
  email: string;
  password: string;
}): { ok: true; user: AuthUser } | { ok: false; error: string } {
  const email = params.email.trim().toLowerCase();
  const accounts = getAccounts();
  const acc = accounts[email];

  if (!acc || acc.password !== params.password) {
    return { ok: false, error: 'E-posta veya şifre hatalı.' };
  }

  const user = { email: acc.email, name: acc.name };
  localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  return { ok: true, user };
}

export function logoutAccount(): void {
  localStorage.removeItem(SESSION_KEY);
}
