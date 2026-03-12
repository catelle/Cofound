import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';
import type { BrowseUserView, MasterclassSession, MatchState, TeamState, IncubatorView } from '../lib/currentUser';

type CacheData = {
  browseUsers: { data: BrowseUserView[]; timestamp: number } | null;
  masterclasses: { data: MasterclassSession[]; timestamp: number } | null;
  matchState: { data: MatchState; timestamp: number } | null;
  teamState: { data: TeamState; timestamp: number } | null;
  incubators: { data: IncubatorView[]; timestamp: number } | null;
};

type CacheContextValue = {
  getCachedBrowseUsers: () => BrowseUserView[] | null;
  setCachedBrowseUsers: (data: BrowseUserView[]) => void;
  getCachedMasterclasses: () => MasterclassSession[] | null;
  setCachedMasterclasses: (data: MasterclassSession[]) => void;
  getCachedMatchState: () => MatchState | null;
  setCachedMatchState: (data: MatchState) => void;
  getCachedTeamState: () => TeamState | null;
  setCachedTeamState: (data: TeamState) => void;
  getCachedIncubators: () => IncubatorView[] | null;
  setCachedIncubators: (data: IncubatorView[]) => void;
  clearCache: () => void;
};

const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

const CacheContext = createContext<CacheContextValue | null>(null);

export function CacheProvider({ children }: { children: ReactNode }) {
  const [cache, setCache] = useState<CacheData>({
    browseUsers: null,
    masterclasses: null,
    matchState: null,
    teamState: null,
    incubators: null,
  });

  const getCachedBrowseUsers = useCallback(() => {
    if (!cache.browseUsers) return null;
    if (Date.now() - cache.browseUsers.timestamp > CACHE_TTL) return null;
    return cache.browseUsers.data;
  }, [cache.browseUsers]);

  const setCachedBrowseUsers = useCallback((data: BrowseUserView[]) => {
    setCache((prev) => ({
      ...prev,
      browseUsers: { data, timestamp: Date.now() },
    }));
  }, []);

  const getCachedMasterclasses = useCallback(() => {
    if (!cache.masterclasses) return null;
    if (Date.now() - cache.masterclasses.timestamp > CACHE_TTL) return null;
    return cache.masterclasses.data;
  }, [cache.masterclasses]);

  const setCachedMasterclasses = useCallback((data: MasterclassSession[]) => {
    setCache((prev) => ({
      ...prev,
      masterclasses: { data, timestamp: Date.now() },
    }));
  }, []);

  const getCachedMatchState = useCallback(() => {
    if (!cache.matchState) return null;
    if (Date.now() - cache.matchState.timestamp > CACHE_TTL) return null;
    return cache.matchState.data;
  }, [cache.matchState]);

  const setCachedMatchState = useCallback((data: MatchState) => {
    setCache((prev) => ({
      ...prev,
      matchState: { data, timestamp: Date.now() },
    }));
  }, []);

  const getCachedTeamState = useCallback(() => {
    if (!cache.teamState) return null;
    if (Date.now() - cache.teamState.timestamp > CACHE_TTL) return null;
    return cache.teamState.data;
  }, [cache.teamState]);

  const setCachedTeamState = useCallback((data: TeamState) => {
    setCache((prev) => ({
      ...prev,
      teamState: { data, timestamp: Date.now() },
    }));
  }, []);

  const getCachedIncubators = useCallback(() => {
    if (!cache.incubators) return null;
    if (Date.now() - cache.incubators.timestamp > CACHE_TTL) return null;
    return cache.incubators.data;
  }, [cache.incubators]);

  const setCachedIncubators = useCallback((data: IncubatorView[]) => {
    setCache((prev) => ({
      ...prev,
      incubators: { data, timestamp: Date.now() },
    }));
  }, []);

  const clearCache = useCallback(() => {
    setCache({
      browseUsers: null,
      masterclasses: null,
      matchState: null,
      teamState: null,
      incubators: null,
    });
  }, []);

  return (
    <CacheContext.Provider
      value={{
        getCachedBrowseUsers,
        setCachedBrowseUsers,
        getCachedMasterclasses,
        setCachedMasterclasses,
        getCachedMatchState,
        setCachedMatchState,
        getCachedTeamState,
        setCachedTeamState,
        getCachedIncubators,
        setCachedIncubators,
        clearCache,
      }}
    >
      {children}
    </CacheContext.Provider>
  );
}

export function useCache() {
  const context = useContext(CacheContext);
  if (!context) {
    throw new Error('useCache must be used within CacheProvider');
  }
  return context;
}
