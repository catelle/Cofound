import {
  ONBOARDING_STORAGE_KEY,
  type OnboardingProfileState,
} from '../pages/onboarding/OnboardingProfileContext';
import type { BackendUser } from '../types/currentUser';
import { API_BASE_URL, parseErrorMessage } from './api';
import { getAuthToken } from './authToken';

function getUniqueAvatar(userId?: string): string {
  const seed = userId || Math.random().toString();
  return `https://picsum.photos/seed/${seed}/200`;
}

export type CurrentUserView = {
  name: string;
  headline: string;
  profileImageUrl: string;
  source: 'backend' | 'onboarding' | 'fallback';
};

export type BrowseUserView = {
  id: string;
  name: string;
  bio: string;
  funFact: string;
  skills: string[];
  experience: string;
  level: string;
  interests: string[];
  platformGoal: 'cofounder' | 'accountability';
  profileImageUrl: string;
};

export type MatchScoreResult = {
  score: number;
  breakdown: {
    skills: number;
    interests: number;
    bio: number;
    level: number;
  };
};

export type MatchState = {
  sentRequests: BackendUser[];
  receivedRequests: BackendUser[];
  matches: BackendUser[];
  verificationDisclaimer: string;
};

export type TeamView = {
  id: string;
  name: string;
  creatorId: string;
  memberIds: string[];
  memberCount: number;
  isLocked: boolean;
  lockedAt: string | null;
  members: BackendUser[];
  incubatorRequests: Array<{
    requestId?: string;
    incubatorId: string;
    action: 'meet' | 'join' | 'subscribe';
    requestedBy: string;
    note?: string;
    requestedAt?: string;
    status?: 'pending' | 'accepted' | 'rejected';
  }>;
  objectives: Array<{
    id: string;
    title: string;
    status: 'open' | 'completed';
    createdBy: string;
    createdAt: string | null;
  }>;
  dailyReports: Array<{
    id: string;
    userId: string;
    date: string;
    goalAttempt: string;
    status: 'completed' | 'failed' | 'partial';
    why: string;
    advice: string;
    feedbacks: Array<{
      id: string;
      fromUserId: string;
      message: string;
      createdAt: string | null;
    }>;
    createdAt: string | null;
  }>;
};

export type TeamState = {
  team: TeamView | null;
  matchedCandidates: BackendUser[];
  canCreateTeam: boolean;
  incubatorAccess: boolean;
};

export type IncubatorView = {
  id: string;
  name: string;
  focus: string[];
  location: string;
  website: string;
  description: string;
  logoUrl?: string;
};

export type IncubatorDetailsView = IncubatorView & {
  heroTitle: string;
  heroSubtitle: string;
  about: string;
  valueProps: string[];
  facilities: string[];
  mentorship: string;
  outcomes: string[];
  faq: Array<{
    question: string;
    answer: string;
  }>;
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

export type VerificationRequestView = {
  id: string;
  requesterId: string;
  targetUserId: string;
  requesterName: string;
  targetUserName: string;
  reason: string;
  status: string;
  createdAt: string;
};

export type MasterclassSession = {
  id: string;
  title: string;
  hostName: string;
  hostBio: string;
  startsAt: string;
  durationMinutes: number;
  seatsTotal: number;
  seatsRemaining: number;
  mode: string;
  topic: string;
};

function safeParse<T>(value: string): T | null {
  try {
    return JSON.parse(value) as T;
  } catch {
    return null;
  }
}

function normalizeString(value: unknown) {
  if (typeof value === 'string') {
    return value.trim();
  }

  if (value === null || value === undefined) {
    return '';
  }

  return String(value).trim();
}

function normalizeStringArray(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value
      .map((item) => normalizeString(item))
      .filter(Boolean);
  }

  if (typeof value === 'string') {
    const trimmed = value.trim();

    if (!trimmed) {
      return [];
    }

    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          return parsed
            .map((item) => normalizeString(item))
            .filter(Boolean);
        }
      } catch {
        // fall through to comma parsing
      }
    }

    return trimmed
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
  }

  return [];
}

function normalizeUser(user: BackendUser): BackendUser {
  const normalizedExperience = normalizeString(user.experience || user.level);

  return {
    ...user,
    id: String(user.id || ''),
    name: normalizeString(user.name) || 'Founder',
    bio: normalizeString(user.bio),
    funFact: normalizeString(user.funFact),
    experience: normalizedExperience,
    level: normalizedExperience,
    skills: normalizeStringArray(user.skills),
    interests: normalizeStringArray(user.interests),
    platformGoal:
      user.platformGoal === 'accountability' ? 'accountability' : 'cofounder',
    profileImageUrl: normalizeString(user.profileImageUrl),
  };
}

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
    if (response.status === 401 && typeof window !== 'undefined') {
      ['authToken', 'token', 'accessToken', 'jwt', 'jwtToken'].forEach((key) =>
        window.localStorage.removeItem(key),
      );

      if (!window.location.pathname.startsWith('/auth/')) {
        window.location.assign('/auth/login');
      }
    }

    throw new Error(parseErrorMessage(payload, 'Request failed.'));
  }

  return payload;
}

export function readOnboardingProfileSnapshot(): OnboardingProfileState | null {
  if (typeof window === 'undefined') {
    return null;
  }

  const raw = window.localStorage.getItem(ONBOARDING_STORAGE_KEY);
  if (!raw) {
    return null;
  }

  return safeParse<OnboardingProfileState>(raw);
}

export function buildCurrentUserFromOnboarding(
  onboarding: OnboardingProfileState | null,
): CurrentUserView {
  if (!onboarding) {
    return {
      name: 'Founder',
      headline: 'Tech Founder',
      profileImageUrl: getUniqueAvatar(),
      source: 'fallback',
    };
  }

  const headlineParts = [onboarding.experienceLevel, onboarding.industries[0]].filter(Boolean);

  return {
    name: 'Founder',
    headline: headlineParts.length ? headlineParts.join(' | ') : 'Tech Founder',
    profileImageUrl: onboarding.profileImageDataUrl || getUniqueAvatar(),
    source: 'onboarding',
  };
}

export function buildCurrentUserFromBackend(user: BackendUser): CurrentUserView {
  const headlineParts = [user.experience, user.interests?.[0] || user.skills?.[0]].filter(Boolean);

  return {
    name: user.name || 'Founder',
    headline: headlineParts.length ? headlineParts.join(' | ') : 'Tech Founder',
    profileImageUrl: user.profileImageUrl || getUniqueAvatar(user.id),
    source: 'backend',
  };
}

export async function fetchCurrentUserFromBackend(): Promise<CurrentUserView | null> {
  try {
    const payload = await fetchWithAuth('/api/users/me');
    if (!payload?.user) {
      return null;
    }
    const user = normalizeUser(payload.user as BackendUser);
    
    if (typeof window !== 'undefined') {
      const existingOnboarding = readOnboardingProfileSnapshot();
      const updatedOnboarding: OnboardingProfileState = {
        industries: user.interests || existingOnboarding?.industries || [],
        skills: user.skills || existingOnboarding?.skills || [],
        experienceLevel: user.experience || existingOnboarding?.experienceLevel || '',
        availabilitySlots: existingOnboarding?.availabilitySlots || [],
        bio: user.bio || existingOnboarding?.bio || '',
        funFact: user.funFact || existingOnboarding?.funFact || '',
        profileImageDataUrl: user.profileImageUrl || existingOnboarding?.profileImageDataUrl || '',
      };
      window.localStorage.setItem(ONBOARDING_STORAGE_KEY, JSON.stringify(updatedOnboarding));
    }
    
    return buildCurrentUserFromBackend(user);
  } catch {
    return null;
  }
}

export async function fetchBrowseUsersFromBackend(): Promise<BrowseUserView[]> {
  const payload = await fetchWithAuth('/api/users/browse');
  const users = Array.isArray(payload?.users) ? payload.users : [];

  return users.map((user: BackendUser) => {
    const normalized = normalizeUser(user);
    return {
      id: normalized.id,
      name: normalized.name || 'Unknown Founder',
      bio: normalized.bio || '',
      funFact: normalized.funFact || '',
      skills: normalized.skills || [],
      experience: normalized.experience || '',
      level: normalized.level || normalized.experience || '',
      interests: normalized.interests || [],
      platformGoal: normalized.platformGoal || 'cofounder',
      profileImageUrl: normalized.profileImageUrl || getUniqueAvatar(normalized.id),
    };
  });
}

export async function fetchProfileDetailsById(userId: string): Promise<{
  visibility: 'self' | 'matched' | 'public';
  user: BackendUser | null;
}> {
  const payload = await fetchWithAuth(`/api/users/${userId}`);

  return {
    visibility: (payload?.visibility as 'self' | 'matched' | 'public') || 'public',
    user: payload?.user ? normalizeUser(payload.user as BackendUser) : null,
  };
}

export async function calculateMatchScoreForUser(userId: string): Promise<MatchScoreResult> {
  const payload = await fetchWithAuth(`/api/match/score/${userId}`);

  return {
    score: Number(payload?.score || 0),
    breakdown: {
      skills: Number(payload?.breakdown?.skills || 0),
      interests: Number(payload?.breakdown?.interests || 0),
      bio: Number(payload?.breakdown?.bio || 0),
      level: Number(payload?.breakdown?.level || 0),
    },
  };
}

export async function sendMatchRequestToUser(userId: string): Promise<void> {
  await fetchWithAuth(`/api/match/request/${userId}`, {
    method: 'POST',
  });
}

export async function acceptMatchRequestFromUser(userId: string): Promise<void> {
  await fetchWithAuth(`/api/match/accept/${userId}`, {
    method: 'POST',
  });
}

export async function rejectMatchRequestFromUser(userId: string): Promise<void> {
  await fetchWithAuth(`/api/match/reject/${userId}`, {
    method: 'POST',
  });
}

export async function fetchMatchState(): Promise<MatchState> {
  const payload = await fetchWithAuth('/api/match/state');

  return {
    sentRequests: Array.isArray(payload?.sentRequests)
      ? payload.sentRequests.map((user: BackendUser) => normalizeUser(user))
      : [],
    receivedRequests: Array.isArray(payload?.receivedRequests)
      ? payload.receivedRequests.map((user: BackendUser) => normalizeUser(user))
      : [],
    matches: Array.isArray(payload?.matches)
      ? payload.matches.map((user: BackendUser) => normalizeUser(user))
      : [],
    verificationDisclaimer:
      typeof payload?.verificationDisclaimer === 'string'
        ? payload.verificationDisclaimer
        : '',
  };
}

function normalizeTeam(team: unknown): TeamView | null {
  if (!team || typeof team !== 'object') {
    return null;
  }

  const typed = team as Partial<TeamView>;

  return {
    id: String(typed.id || ''),
    name: String(typed.name || ''),
    creatorId: String(typed.creatorId || ''),
    memberIds: Array.isArray(typed.memberIds) ? typed.memberIds.map((id) => String(id)) : [],
    memberCount: Number(typed.memberCount || 0),
    isLocked: Boolean(typed.isLocked),
    lockedAt: typed.lockedAt || null,
    members: Array.isArray(typed.members)
      ? typed.members.map((member) => normalizeUser(member as BackendUser))
      : [],
    incubatorRequests: Array.isArray(typed.incubatorRequests) ? typed.incubatorRequests : [],
    objectives: Array.isArray(typed.objectives) ? typed.objectives : [],
    dailyReports: Array.isArray(typed.dailyReports) ? typed.dailyReports : [],
  };
}

export async function fetchMyTeamState(): Promise<TeamState> {
  const payload = await fetchWithAuth('/api/team/my');

  return {
    team: normalizeTeam(payload?.team),
    matchedCandidates: Array.isArray(payload?.matchedCandidates)
      ? payload.matchedCandidates.map((user: BackendUser) => normalizeUser(user))
      : [],
    canCreateTeam: Boolean(payload?.canCreateTeam),
    incubatorAccess: Boolean(payload?.incubatorAccess),
  };
}

export async function createTeamFromMatches(name: string, memberIds: string[]): Promise<void> {
  await fetchWithAuth('/api/team/create', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      name,
      memberIds,
    }),
  });
}

export async function addMemberToMyTeam(userId: string): Promise<void> {
  await fetchWithAuth(`/api/team/add-member/${userId}`, {
    method: 'POST',
  });
}

export async function lockMyTeam(): Promise<void> {
  await fetchWithAuth('/api/team/lock', {
    method: 'POST',
  });
}

export async function fetchIncubatorsForTeam(): Promise<{
  incubators: IncubatorView[];
  existingRequests: TeamView['incubatorRequests'];
}> {
  const payload = await fetchWithAuth('/api/team/incubators');

  return {
    incubators: Array.isArray(payload?.incubators) ? payload.incubators : [],
    existingRequests: Array.isArray(payload?.existingRequests) ? payload.existingRequests : [],
  };
}

export async function fetchPublicIncubators(): Promise<IncubatorView[]> {
  const payload = await fetchWithAuth('/api/incubators');
  return Array.isArray(payload?.incubators) ? payload.incubators : [];
}

export async function fetchPublicIncubatorDetailsById(
  incubatorId: string,
): Promise<IncubatorDetailsView | null> {
  const payload = await fetchWithAuth(`/api/incubators/${incubatorId}`);
  if (!payload?.incubator) {
    return null;
  }

  const incubator = payload.incubator as Partial<IncubatorDetailsView>;
  return {
    id: String(incubator.id || ''),
    name: String(incubator.name || ''),
    focus: Array.isArray(incubator.focus) ? incubator.focus : [],
    location: String(incubator.location || ''),
    website: String(incubator.website || ''),
    description: String(incubator.description || ''),
    logoUrl: String(incubator.logoUrl || ''),
    heroTitle: String(incubator.heroTitle || ''),
    heroSubtitle: String(incubator.heroSubtitle || ''),
    about: String(incubator.about || ''),
    valueProps: Array.isArray(incubator.valueProps) ? incubator.valueProps : [],
    facilities: Array.isArray(incubator.facilities) ? incubator.facilities : [],
    mentorship: String(incubator.mentorship || ''),
    outcomes: Array.isArray(incubator.outcomes) ? incubator.outcomes : [],
    faq: Array.isArray(incubator.faq) ? incubator.faq : [],
    programmes: Array.isArray(incubator.programmes) ? incubator.programmes : [],
    opportunities: Array.isArray(incubator.opportunities) ? incubator.opportunities : [],
  };
}

export async function requestIncubatorForTeam(
  incubatorId: string,
  action: 'meet' | 'join' | 'subscribe',
  note = '',
): Promise<void> {
  await fetchWithAuth(`/api/team/incubators/${incubatorId}/request`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      action,
      note,
    }),
  });
}

export async function addTeamObjective(title: string): Promise<void> {
  await fetchWithAuth('/api/team/objectives', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ title }),
  });
}

export async function toggleTeamObjectiveStatus(objectiveId: string): Promise<void> {
  await fetchWithAuth(`/api/team/objectives/${objectiveId}/toggle`, {
    method: 'POST',
  });
}

export async function submitDailyReport(payload: {
  date: string;
  goalAttempt: string;
  status: 'completed' | 'failed' | 'partial';
  why?: string;
  advice?: string;
}): Promise<void> {
  await fetchWithAuth('/api/team/reports', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });
}

export async function submitDailyReportFeedback(
  reportId: string,
  message: string,
): Promise<void> {
  await fetchWithAuth(`/api/team/reports/${reportId}/feedback`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ message }),
  });
}

export async function requestProfileVerificationForUser(
  userId: string,
  reason = '',
): Promise<void> {
  await fetchWithAuth(`/api/verification/request/${userId}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      reason,
    }),
  });
}

export async function fetchMyVerificationRequests(): Promise<VerificationRequestView[]> {
  const payload = await fetchWithAuth('/api/verification/mine');
  return Array.isArray(payload?.requests) ? payload.requests : [];
}

export async function fetchUpcomingMasterclasses(): Promise<MasterclassSession[]> {
  const payload = await fetchWithAuth('/api/masterclass/upcoming');
  return Array.isArray(payload?.sessions) ? payload.sessions : [];
}

export async function toggleContactSharingForMatch(matchUserId: string): Promise<{
  success: boolean;
  contactSharingEnabled: boolean;
}> {
  const payload = await fetchWithAuth(`/api/match/contact-sharing/${matchUserId}`, {
    method: 'POST',
  });

  return {
    success: Boolean(payload?.success),
    contactSharingEnabled: Boolean(payload?.contactSharingEnabled),
  };
}

function dataUrlToBlob(dataUrl: string): Blob | null {
  const [meta, encoded] = dataUrl.split(',');

  if (!meta || !encoded) {
    return null;
  }

  const mimeMatch = meta.match(/data:(.*?);base64/);
  const mimeType = mimeMatch?.[1] || 'image/png';
  const binary = atob(encoded);
  const array = new Uint8Array(binary.length);

  for (let index = 0; index < binary.length; index += 1) {
    array[index] = binary.charCodeAt(index);
  }

  return new Blob([array], { type: mimeType });
}

export async function syncOnboardingProfileToBackend(
  profile: OnboardingProfileState,
): Promise<{ ok: boolean; reason?: string; user?: BackendUser | null }> {
  const result = await updateUserProfileToBackend({
    bio: profile.bio || '',
    funFact: profile.funFact || '',
    skills: profile.skills || [],
    experience: profile.experienceLevel || '',
    interests: profile.industries || [],
    profileImageDataUrl: profile.profileImageDataUrl || undefined,
  });

  if (result.ok && result.user && typeof window !== 'undefined') {
    const updatedOnboarding: OnboardingProfileState = {
      ...profile,
      bio: result.user.bio || profile.bio,
      funFact: result.user.funFact || profile.funFact,
      skills: result.user.skills || profile.skills,
      experienceLevel: result.user.experience || profile.experienceLevel,
      industries: result.user.interests || profile.industries,
      profileImageDataUrl: result.user.profileImageUrl || profile.profileImageDataUrl,
    };
    window.localStorage.setItem(ONBOARDING_STORAGE_KEY, JSON.stringify(updatedOnboarding));
  }

  return result;
}

export type UserProfileUpdateInput = {
  token?: string;
  name?: string;
  bio?: string;
  funFact?: string;
  experience?: string;
  platformGoal?: 'cofounder' | 'accountability';
  skills?: string[];
  interests?: string[];
  contactInfo?: {
    email?: string;
    phone?: string;
    socials?: Record<string, string>;
  };
  profileImageFile?: File | Blob | null;
  profileImageDataUrl?: string;
};

export async function updateUserProfileToBackend(
  input: UserProfileUpdateInput,
): Promise<{ ok: boolean; reason?: string; user?: BackendUser | null }> {
  const token = input.token || getAuthToken();

  if (!token) {
    return {
      ok: false,
      reason:
        'No auth token found in localStorage. Add one (authToken/token/accessToken) to sync with backend.',
    };
  }

  const form = new FormData();

  if (input.name !== undefined) {
    form.append('name', input.name);
  }
  if (input.bio !== undefined) {
    form.append('bio', input.bio);
  }
  if (input.funFact !== undefined) {
    form.append('funFact', input.funFact);
  }
  if (input.experience !== undefined) {
    form.append('experience', input.experience);
  }
  if (input.platformGoal !== undefined) {
    form.append('platformGoal', input.platformGoal);
  }
  if (input.skills !== undefined) {
    form.append('skills', JSON.stringify(input.skills));
  }
  if (input.interests !== undefined) {
    form.append('interests', JSON.stringify(input.interests));
  }
  if (input.contactInfo !== undefined) {
    form.append('contactInfo', JSON.stringify(input.contactInfo));
  }

  if (input.profileImageFile) {
    form.append('profileImage', input.profileImageFile, 'profile-image.png');
  } else if (input.profileImageDataUrl) {
    const imageBlob = dataUrlToBlob(input.profileImageDataUrl);
    if (imageBlob) {
      form.append('profileImage', imageBlob, 'profile-image.png');
    }
  }

  const response = await fetch(`${API_BASE_URL}/api/users/profile`, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: form,
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    return {
      ok: false,
      reason: parseErrorMessage(payload, 'Failed to save profile to backend.'),
    };
  }

  const user = payload?.user ? normalizeUser(payload.user as BackendUser) : null;

  if (user && typeof window !== 'undefined') {
    const existingOnboarding = readOnboardingProfileSnapshot();
    const updatedOnboarding: OnboardingProfileState = {
      industries: user.interests || existingOnboarding?.industries || [],
      skills: user.skills || existingOnboarding?.skills || [],
      experienceLevel: user.experience || existingOnboarding?.experienceLevel || '',
      availabilitySlots: existingOnboarding?.availabilitySlots || [],
      bio: user.bio || existingOnboarding?.bio || '',
      funFact: user.funFact || existingOnboarding?.funFact || '',
      profileImageDataUrl: user.profileImageUrl || existingOnboarding?.profileImageDataUrl || '',
    };
    window.localStorage.setItem(ONBOARDING_STORAGE_KEY, JSON.stringify(updatedOnboarding));
  }

  return {
    ok: true,
    user,
  };
}
