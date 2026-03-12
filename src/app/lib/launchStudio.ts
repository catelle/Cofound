import { API_BASE_URL, parseErrorMessage } from './api';
import { getAuthToken } from './authToken';

export type LaunchAuthor = {
  id: string;
  name: string;
  profileImageUrl?: string;
};

export type LaunchPost = {
  id: string;
  title: string;
  description: string;
  projectLink?: string;
  technologies?: string[];
  needs?: string;
  imageUrl: string;
  createdAt: string;
  createdBy: LaunchAuthor;
};

export type LaunchReview = {
  id: string;
  launchId: string;
  rating: number;
  comment: string;
  createdAt: string;
  author: LaunchAuthor;
};

export type LaunchMessage = {
  id: string;
  launchId: string;
  message: string;
  createdAt: string;
  author: LaunchAuthor;
};

export type LaunchListResponse = {
  launches: LaunchPost[];
  unreadCount: number;
  newLaunchIds: string[];
};

async function fetchWithAuth(path: string, init?: RequestInit) {
  const token = getAuthToken();

  if (!token) {
    throw new Error('Not authenticated.');
  }

  const headers = new Headers(init?.headers || {});

  if (!headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers,
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(parseErrorMessage(payload, 'Request failed.'));
  }

  return payload;
}

export async function fetchLaunches(): Promise<LaunchListResponse> {
  const payload = await fetchWithAuth('/api/launches');
  return {
    launches: Array.isArray(payload?.launches) ? payload.launches : [],
    unreadCount: Number(payload?.unreadCount || 0),
    newLaunchIds: Array.isArray(payload?.newLaunchIds) ? payload.newLaunchIds : [],
  };
}

export async function fetchLaunch(id: string): Promise<LaunchPost> {
  const payload = await fetchWithAuth(`/api/launches/${id}`);
  return payload?.launch as LaunchPost;
}

export async function createLaunch(payload: {
  title?: string;
  description: string;
  imageFile: File;
  projectLink?: string;
  technologies?: string[];
  needs?: string;
}) {
  const formData = new FormData();
  if (payload.title) formData.append('title', payload.title);
  formData.append('description', payload.description);
  if (payload.projectLink) formData.append('projectLink', payload.projectLink);
  if (payload.technologies?.length) {
    formData.append('technologies', payload.technologies.join(','));
  }
  if (payload.needs) formData.append('needs', payload.needs);
  formData.append('launchImage', payload.imageFile);

  const response = await fetchWithAuth('/api/launches', {
    method: 'POST',
    body: formData,
  });

  return {
    launch: response.launch as LaunchPost,
    emailNotification: response.emailNotification as string | undefined,
  };
}

export async function updateLaunch(
  launchId: string,
  payload: {
    title?: string;
    description?: string;
    imageFile?: File | null;
    projectLink?: string;
    technologies?: string[];
    needs?: string;
  },
) {
  const formData = new FormData();
  if (payload.title !== undefined) formData.append('title', payload.title);
  if (payload.description !== undefined) formData.append('description', payload.description);
  if (payload.projectLink !== undefined) formData.append('projectLink', payload.projectLink);
  if (payload.technologies !== undefined) {
    formData.append('technologies', payload.technologies.join(','));
  }
  if (payload.needs !== undefined) formData.append('needs', payload.needs);
  if (payload.imageFile) formData.append('launchImage', payload.imageFile);

  const response = await fetchWithAuth(`/api/launches/${launchId}`, {
    method: 'PUT',
    body: formData,
  });

  return response.launch as LaunchPost;
}

export async function fetchLaunchReviews(launchId: string): Promise<LaunchReview[]> {
  const payload = await fetchWithAuth(`/api/launches/${launchId}/reviews`);
  return Array.isArray(payload?.reviews) ? payload.reviews : [];
}

export async function createLaunchReview(launchId: string, payload: { rating: number; comment: string }) {
  const response = await fetchWithAuth(`/api/launches/${launchId}/reviews`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  return response.review as LaunchReview;
}

export async function fetchLaunchMessages(launchId: string): Promise<LaunchMessage[]> {
  const payload = await fetchWithAuth(`/api/launches/${launchId}/messages`);
  return Array.isArray(payload?.messages) ? payload.messages : [];
}

export async function createLaunchMessage(launchId: string, payload: { message: string }) {
  const response = await fetchWithAuth(`/api/launches/${launchId}/messages`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  return response.message as LaunchMessage;
}

export async function fetchLaunchUnreadCount() {
  const payload = await fetchWithAuth('/api/launches/unread-count');
  return Number(payload?.unreadCount || 0);
}

export async function markLaunchesSeen() {
  const payload = await fetchWithAuth('/api/launches/seen', {
    method: 'POST',
  });

  return payload?.lastSeenAt as string | undefined;
}

export function buildLaunchSocketUrl(launchId: string, token: string) {
  const apiUrl = new URL(API_BASE_URL);
  const protocol = apiUrl.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${protocol}//${apiUrl.host}/ws/launches?token=${encodeURIComponent(token)}&launchId=${encodeURIComponent(launchId)}`;
}
