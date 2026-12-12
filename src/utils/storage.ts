import { AuthSession, UserAccountData, Wallet } from '../types';
import {
  createDemoAccountData,
  createFreshAccountData,
  DEMO_ACCOUNT_EMAIL,
} from './seedData';

const SESSION_KEY = 'sakujalan_session_v2';
const ACCOUNTS_KEY = 'sakujalan_accounts_v2';

type AccountsMap = Record<string, UserAccountData>;

function readAccountsMap(): AccountsMap {
  try {
    const raw = window.localStorage.getItem(ACCOUNTS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (typeof parsed === 'object' && parsed !== null) {
      return parsed as AccountsMap;
    }
  } catch {
    // Ignore corrupted storage
  }
  return {};
}

function writeAccountsMap(map: AccountsMap): void {
  try {
    window.localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadSession(): AuthSession | null {
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AuthSession>;
    if (typeof parsed.email === 'string' && parsed.email.trim().length > 0) {
      return {
        email: parsed.email.trim().toLowerCase(),
        isDemo: Boolean(parsed.isDemo),
      };
    }
  } catch {
    // Ignore corrupted session
  }
  return null;
}

export function saveSession(session: AuthSession | null): void {
  try {
    if (!session) {
      window.localStorage.removeItem(SESSION_KEY);
    } else {
      window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    }
  } catch {
    // Ignore storage errors
  }
}

function isValidWallet(w: unknown): w is Wallet {
  const obj = typeof w === 'object' && w !== null ? (w as Partial<Wallet>) : null;
  return Boolean(
    obj &&
      typeof obj.id === 'string' &&
      typeof obj.name === 'string' &&
      typeof obj.budgetLimit === 'number' &&
      Array.isArray(obj.expenses) &&
      Array.isArray(obj.splitBills),
  );
}

export function loadAccountData(email: string, isDemo: boolean): UserAccountData {
  const key = isDemo ? DEMO_ACCOUNT_EMAIL : email.trim().toLowerCase();
  const map = readAccountsMap();
  const existing = map[key];

  if (
    existing &&
    Array.isArray(existing.wallets) &&
    existing.wallets.length > 0 &&
    existing.wallets.every(isValidWallet)
  ) {
    const activeExists = existing.wallets.some((w) => w.id === existing.activeWalletId);
    return {
      ...existing,
      activeWalletId: activeExists ? existing.activeWalletId : existing.wallets[0].id,
      hasSeenOnboarding: Boolean(existing.hasSeenOnboarding),
    };
  }

  const created = isDemo ? createDemoAccountData(false) : createFreshAccountData(key);
  map[key] = created;
  writeAccountsMap(map);
  return created;
}

export function saveAccountData(data: UserAccountData): void {
  const key = data.isDemo ? DEMO_ACCOUNT_EMAIL : data.email.trim().toLowerCase();
  const map = readAccountsMap();
  map[key] = data;
  writeAccountsMap(map);
}

export function resetDemoAccountData(preserveOnboardingSeen = true): UserAccountData {
  const map = readAccountsMap();
  const prevSeen = preserveOnboardingSeen ? Boolean(map[DEMO_ACCOUNT_EMAIL]?.hasSeenOnboarding) : false;
  const freshDemo = createDemoAccountData(prevSeen);
  map[DEMO_ACCOUNT_EMAIL] = freshDemo;
  writeAccountsMap(map);
  return freshDemo;
}
