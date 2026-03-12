import { API_BASE_URL, parseErrorMessage } from './api';

export const INCUBATOR_TOKEN_STORAGE_KEY = 'incubatorToken';

export type IncubatorAccountProfile = {
  id: string;
  catalogId: string;
  name: string;
  email: string;
  logoUrl: string;
  heroTitle: string;
  heroSubtitle: string;
  location: string;
  website: string;
  description: string;
  about: string;
  focus: string[];
  valueProps: string[];
  facilities: string[];
  mentorship: string;
  outcomes: string[];
  faq: Array<{ question: string; answer: string }>;
  programmes: Array<{
    id: string;
    title: string;
    summary: string;
    duration: string;
    eligibility: string;
    status: string;
    applyUrl: string;
    startDate: string;
  }>;
  opportunities: Array<{
    id: string;
    title: string;
    type: string;
    description: string;
    deadline: string;
    applyUrl: string;
    status: string;
  }>;
};

export type IncubatorJoinRequest = {
  requestId: string;
  teamId: string;
  teamName: string;
  memberIds: string[];
  action: 'meet' | 'join' | 'subscribe';
  note: string;
  requestedBy: string;
  requestedAt: string | null;
  status: 'pending' | 'accepted' | 'rejected';
  reviewedAt?: string | null;
  reviewedBy?: string;
};

export type IncubatorCatalogItem = {
  id: string;
  name: string;
  focus: string[];
  location: string;
  website: string;
  description: string;
};

function getStoredToken() {
  if (typeof window === 'undefined') {
    return '';
  }
  return window.localStorage.getItem(INCUBATOR_TOKEN_STORAGE_KEY) || '';
}

export function clearIncubatorToken() {
  if (typeof window === 'undefined') {
    return;
  }
  window.localStorage.removeItem(INCUBATOR_TOKEN_STORAGE_KEY);
}

function storeIncubatorToken(token: string) {
  if (typeof window === 'undefined') {
    return;
  }
  window.localStorage.setItem(INCUBATOR_TOKEN_STORAGE_KEY, token);
}

async function fetchWithIncubatorAuth(path: string, init?: RequestInit) {
  const token = getStoredToken();

  if (!token) {
    throw new Error('Incubator authentication required.');
  }

  const headers = new Headers(init?.headers || {});
  headers.set('Authorization', `Bearer ${token}`);

  if (init?.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers,
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    if (response.status === 401) {
      clearIncubatorToken();
    }
    throw new Error(parseErrorMessage(payload, 'Request failed.'));
  }

  return payload;
}

export async function incubatorRegister(payload: {
  catalogId: string;
  name: string;
  email: string;
  password: string;
  location?: string;
  website?: string;
  description?: string;
  focus?: string[];
}): Promise<{ ok: boolean; message?: string }> {
  const response = await fetch(`${API_BASE_URL}/api/incubator-auth/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    return {
      ok: false,
      message: parseErrorMessage(data, 'Incubator registration failed.'),
    };
  }

  if (typeof data?.token === 'string' && data.token) {
    storeIncubatorToken(data.token);
  }

  return { ok: true };
}

export async function fetchPublicIncubatorCatalog(): Promise<IncubatorCatalogItem[]> {
  const response = await fetch(`${API_BASE_URL}/api/incubators`);
  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(parseErrorMessage(payload, 'Could not load incubator catalog.'));
  }

  return Array.isArray(payload?.incubators) ? payload.incubators : [];
}

export async function incubatorLogin(
  email: string,
  password: string,
): Promise<{ ok: boolean; message?: string }> {
  const response = await fetch(`${API_BASE_URL}/api/incubator-auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      email,
      password,
    }),
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    return {
      ok: false,
      message: parseErrorMessage(data, 'Incubator login failed.'),
    };
  }

  if (typeof data?.token === 'string' && data.token) {
    storeIncubatorToken(data.token);
  }

  return { ok: true };
}

export async function fetchIncubatorMe(): Promise<IncubatorAccountProfile | null> {
  try {
    const payload = await fetchWithIncubatorAuth('/api/incubator-auth/me');
    return (payload?.incubator as IncubatorAccountProfile) || null;
  } catch {
    return null;
  }
}

export async function updateIncubatorProfile(
  updates: Partial<IncubatorAccountProfile>,
): Promise<IncubatorAccountProfile> {
  const payload = await fetchWithIncubatorAuth('/api/incubator-auth/profile', {
    method: 'PUT',
    body: JSON.stringify(updates),
  });
  return payload?.incubator as IncubatorAccountProfile;
}

export async function addIncubatorProgramme(payload: {
  title: string;
  summary?: string;
  duration?: string;
  eligibility?: string;
  status?: 'draft' | 'open' | 'closed';
  applyUrl?: string;
  startDate?: string;
}): Promise<IncubatorAccountProfile> {
  const response = await fetchWithIncubatorAuth('/api/incubator-auth/programmes', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return response?.incubator as IncubatorAccountProfile;
}

export async function addIncubatorOpportunity(payload: {
  title: string;
  type?: 'funding' | 'pilot' | 'mentorship' | 'resource' | 'event';
  description?: string;
  deadline?: string;
  applyUrl?: string;
  status?: 'draft' | 'open' | 'closed';
}): Promise<IncubatorAccountProfile> {
  const response = await fetchWithIncubatorAuth('/api/incubator-auth/opportunities', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return response?.incubator as IncubatorAccountProfile;
}

export async function fetchIncubatorJoinRequests(): Promise<IncubatorJoinRequest[]> {
  const payload = await fetchWithIncubatorAuth('/api/incubator-auth/requests');
  return Array.isArray(payload?.requests) ? payload.requests : [];
}

export async function respondToIncubatorJoinRequest(
  requestId: string,
  status: 'accepted' | 'rejected',
): Promise<void> {
  await fetchWithIncubatorAuth(`/api/incubator-auth/requests/${requestId}/respond`, {
    method: 'POST',
    body: JSON.stringify({ status }),
  });
}
