export type CurrentUserView = {
  name: string;
  headline: string;
  profileImageUrl: string;
  source: 'backend' | 'onboarding' | 'fallback';
};

export type ContactInfo = {
  email?: string;
  phone?: string;
  socials?: Record<string, string>;
};

export type BackendUser = {
  id: string;
  name: string;
  email?: string;
  bio?: string;
  funFact?: string;
  skills?: string[];
  experience?: string;
  level?: string;
  interests?: string[];
  platformGoal?: 'cofounder' | 'accountability';
  profileImageUrl?: string;
  contactInfo?: ContactInfo;
  matches?: string[];
  matchRequestsSent?: string[];
  matchRequestsReceived?: string[];
  teamId?: string;
  contactSharingEnabled?: boolean;
  myContactSharingEnabled?: boolean;
  theirContactSharingEnabled?: boolean;
  role?: 'user' | 'admin';
  requirePasswordChange?: boolean;
  createdAt?: string;
};
