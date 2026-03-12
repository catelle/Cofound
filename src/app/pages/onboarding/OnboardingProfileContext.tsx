import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export const ONBOARDING_STORAGE_KEY = 'cofound:onboarding:profile:v1';

export type OnboardingProfileState = {
  industries: string[];
  skills: string[];
  experienceLevel: string;
  availabilitySlots: string[];
  bio: string;
  funFact: string;
  profileImageDataUrl: string;
};

const DEFAULT_PROFILE_STATE: OnboardingProfileState = {
  industries: ['FinTech'],
  skills: ['React', 'UI Design'],
  experienceLevel: 'Mid-Level / Professional',
  availabilitySlots: [
    'WED-MORNING',
    'WED-AFTERNOON',
    'WED-EVENING',
    'THU-AFTERNOON',
    'THU-EVENING',
    'MON-AFTERNOON',
    'TUE-EVENING',
    'FRI-EVENING',
  ],
  bio: '',
  funFact: '',
  profileImageDataUrl: '',
};

type OnboardingProfileContextValue = {
  profile: OnboardingProfileState;
  setProfile: (updater: OnboardingProfileState | ((prev: OnboardingProfileState) => OnboardingProfileState)) => void;
  resetProfile: () => void;
};

const OnboardingProfileContext = createContext<OnboardingProfileContextValue | null>(null);

function loadProfileState(): OnboardingProfileState {
  if (typeof window === 'undefined') {
    return DEFAULT_PROFILE_STATE;
  }

  const raw = window.localStorage.getItem(ONBOARDING_STORAGE_KEY);
  if (!raw) {
    return DEFAULT_PROFILE_STATE;
  }

  try {
    const parsed = JSON.parse(raw) as Partial<OnboardingProfileState>;
    return {
      ...DEFAULT_PROFILE_STATE,
      ...parsed,
      industries: Array.isArray(parsed.industries)
        ? parsed.industries.filter((value): value is string => typeof value === 'string')
        : DEFAULT_PROFILE_STATE.industries,
      skills: Array.isArray(parsed.skills)
        ? parsed.skills.filter((value): value is string => typeof value === 'string')
        : DEFAULT_PROFILE_STATE.skills,
      availabilitySlots: Array.isArray(parsed.availabilitySlots)
        ? parsed.availabilitySlots.filter((value): value is string => typeof value === 'string')
        : DEFAULT_PROFILE_STATE.availabilitySlots,
      bio: typeof parsed.bio === 'string' ? parsed.bio : '',
      funFact: typeof parsed.funFact === 'string' ? parsed.funFact : '',
      profileImageDataUrl:
        typeof parsed.profileImageDataUrl === 'string' ? parsed.profileImageDataUrl : '',
      experienceLevel:
        typeof parsed.experienceLevel === 'string' && parsed.experienceLevel.trim()
          ? parsed.experienceLevel
          : DEFAULT_PROFILE_STATE.experienceLevel,
    };
  } catch {
    return DEFAULT_PROFILE_STATE;
  }
}

export function OnboardingProfileProvider({ children }: { children: ReactNode }) {
  const [profile, setProfileState] = useState<OnboardingProfileState>(() => loadProfileState());

  useEffect(() => {
    window.localStorage.setItem(ONBOARDING_STORAGE_KEY, JSON.stringify(profile));
  }, [profile]);

  const value = useMemo<OnboardingProfileContextValue>(
    () => ({
      profile,
      setProfile: (updater) => {
        setProfileState((previous) =>
          typeof updater === 'function'
            ? (updater as (prev: OnboardingProfileState) => OnboardingProfileState)(previous)
            : updater,
        );
      },
      resetProfile: () => {
        setProfileState(DEFAULT_PROFILE_STATE);
        window.localStorage.removeItem(ONBOARDING_STORAGE_KEY);
      },
    }),
    [profile],
  );

  return (
    <OnboardingProfileContext.Provider value={value}>
      {children}
    </OnboardingProfileContext.Provider>
  );
}

export function useOnboardingProfile() {
  const context = useContext(OnboardingProfileContext);

  if (!context) {
    throw new Error('useOnboardingProfile must be used within OnboardingProfileProvider.');
  }

  return context;
}
