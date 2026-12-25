export type RoleType = 'PATIENT' | 'DOCTOR' | 'PHARMACY' | 'ADMIN';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: RoleType;
  healthId?: string;
  specialty?: string;
  facilityName?: string;
  status?: 'ACTIVE' | 'PENDING' | 'SUSPENDED';
  verified?: boolean;
  avatarUrl?: string | null;
}

export interface AuthResponse {
  accessToken: string;
  user: AuthUser;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  role: RoleType;
  specialty?: string;
  licenseNumber?: string;
  facilityName?: string;
  phone?: string;
  bloodType?: string;
}

export class ApiError extends Error {
  public readonly status: number;
  public readonly details?: unknown;

  constructor(message: string, status: number, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

export const TOKEN_STORAGE_KEY = 'shasthyo_token';
export const USER_STORAGE_KEY = 'shasthyo_user';

export function getStoredToken(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function getStoredUser(): AuthUser | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(USER_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AuthUser> | null;
    if (
      !parsed ||
      typeof parsed.id !== 'string' ||
      typeof parsed.email !== 'string' ||
      typeof parsed.name !== 'string' ||
      !['PATIENT', 'DOCTOR', 'PHARMACY', 'ADMIN'].includes(String(parsed.role))
    ) {
      clearAuthSession();
      return null;
    }
    return parsed as AuthUser;
  } catch {
    clearAuthSession();
    return null;
  }
}

export function saveAuthSession(token: string, user: AuthUser): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
    window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}

export function updateStoredUser(patch: Partial<AuthUser>): void {
  if (typeof window === 'undefined') return;
  const current = getStoredUser();
  if (!current) return;
  try {
    window.localStorage.setItem(
      USER_STORAGE_KEY,
      JSON.stringify({ ...current, ...patch })
    );
  } catch {
    // Ignore storage quota errors
  }
}

export function clearAuthSession(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    window.localStorage.removeItem(USER_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

function buildUrl(path: string): string {
  const normalizedBase = API_BASE_URL.replace(/\/+$/, '');
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${normalizedBase}${normalizedPath}`;
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getStoredToken();
  const headers = new Headers(options.headers);

  if (!headers.has('Accept')) {
    headers.set('Accept', 'application/json');
  }

  if (
    options.body !== undefined &&
    typeof options.body === 'string' &&
    !headers.has('Content-Type')
  ) {
    headers.set('Content-Type', 'application/json');
  }

  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(buildUrl(path), {
    ...options,
    headers,
  });

  const contentType = response.headers.get('content-type') || '';
  const isJson = contentType.includes('application/json');
  const payload: unknown = isJson
    ? await response.json().catch(() => null)
    : await response.text().catch(() => '');

  if (!response.ok) {
    let errorMessage = `Request failed with status ${response.status}`;
    if (
      payload &&
      typeof payload === 'object' &&
      'message' in payload
    ) {
      const rawMessage = (payload as { message: unknown }).message;
      if (Array.isArray(rawMessage)) {
        errorMessage = rawMessage.map(String).join(', ');
      } else if (typeof rawMessage === 'string' && rawMessage.trim()) {
        errorMessage = rawMessage;
      }
    } else if (typeof payload === 'string' && payload.trim()) {
      errorMessage = payload;
    }

    throw new ApiError(errorMessage, response.status, payload);
  }

  return payload as T;
}

function normalizeAuthResponse(raw: unknown): AuthResponse {
  if (!raw || typeof raw !== 'object') {
    throw new ApiError('Invalid authentication response from server', 500, raw);
  }

  const record = raw as {
    accessToken?: unknown;
    access_token?: unknown;
    token?: unknown;
    user?: AuthUser;
  };

  const token =
    typeof record.accessToken === 'string'
      ? record.accessToken
      : typeof record.access_token === 'string'
        ? record.access_token
        : typeof record.token === 'string'
          ? record.token
          : null;

  if (!token || !record.user) {
    throw new ApiError('Missing token or user in authentication response', 500, raw);
  }

  return {
    accessToken: token,
    user: record.user,
  };
}

export async function loginWithApi(
  email: string,
  password: string
): Promise<AuthResponse> {
  const raw = await apiFetch<unknown>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: email.trim(), password }),
  });

  const auth = normalizeAuthResponse(raw);
  saveAuthSession(auth.accessToken, auth.user);
  return auth;
}

export async function registerWithApi(
  payload: RegisterPayload
): Promise<AuthResponse> {
  const raw = await apiFetch<unknown>('/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      ...payload,
      name: payload.name.trim(),
      email: payload.email.trim(),
    }),
  });

  const auth = normalizeAuthResponse(raw);
  saveAuthSession(auth.accessToken, auth.user);
  return auth;
}
