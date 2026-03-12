import { type FormEvent, useEffect, useMemo, useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router';
import {
  Home,
  Users,
  MessageSquare,
  ShieldCheck,
  Settings,
  Building2,
  Rocket,
  Search,
  Bell,
  LogOut,
  Shield,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import type { CurrentUserView } from '../../types/currentUser';
import { API_BASE_URL } from '../../lib/api';
import { getAuthToken } from '../../lib/authToken';
import { fetchLaunchUnreadCount } from '../../lib/launchStudio';
import {
  buildCurrentUserFromBackend,
  buildCurrentUserFromOnboarding,
  readOnboardingProfileSnapshot,
} from '../../lib/currentUser';

export type DashboardOutletContext = {
  currentUser: CurrentUserView;
};

export default function DashboardLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, token, logout } = useAuth();
  const [globalSearch, setGlobalSearch] = useState('');
  const [unreadCount, setUnreadCount] = useState(0);
  const [launchUnreadCount, setLaunchUnreadCount] = useState(0);

  const onboardingFallbackUser = useMemo(
    () => buildCurrentUserFromOnboarding(readOnboardingProfileSnapshot()),
    [],
  );

  const currentUser = useMemo(() => {
    if (user) {
      return buildCurrentUserFromBackend(user);
    }

    if (token) {
      return {
        name: 'Account',
        headline: 'Session sync required',
        profileImageUrl: onboardingFallbackUser.profileImageUrl,
        source: 'fallback' as const,
      };
    }

    return onboardingFallbackUser;
  }, [user, token, onboardingFallbackUser]);

  useEffect(() => {
    const computeUnreadCount = async () => {
      const authToken = getAuthToken();
      if (!authToken || !user?.id) {
        setUnreadCount(0);
        return;
      }

      try {
        const matchesResponse = await fetch(`${API_BASE_URL}/api/match/state`, {
          headers: { Authorization: `Bearer ${authToken}` },
        });
        const matchesPayload = await matchesResponse.json();
        const matches = Array.isArray(matchesPayload?.matches) ? matchesPayload.matches : [];
        const seenKey = `cofound_last_seen_by_match:${String(user.id)}`;
        const seenMap = JSON.parse(localStorage.getItem(seenKey) || '{}') as Record<string, string>;

        const unreadByMatch = await Promise.all(
          matches.map(async (match: { id?: string }) => {
            if (!match?.id) return 0;
            const messagesResponse = await fetch(`${API_BASE_URL}/api/messages/${match.id}`, {
              headers: { Authorization: `Bearer ${authToken}` },
            });
            const messagesPayload = await messagesResponse.json();
            const messages = Array.isArray(messagesPayload?.messages) ? messagesPayload.messages : [];
            const lastSeen = seenMap[match.id] || '';

            return messages.filter(
              (message: { senderId?: string; createdAt?: string }) =>
                String(message.senderId) !== String(user.id) &&
                typeof message.createdAt === 'string' &&
                message.createdAt > lastSeen,
            ).length;
          }),
        );

        setUnreadCount(unreadByMatch.reduce((sum, count) => sum + count, 0));
      } catch {
        setUnreadCount(0);
      }
    };

    computeUnreadCount().catch(() => setUnreadCount(0));
    const interval = window.setInterval(() => {
      computeUnreadCount().catch(() => undefined);
    }, 20000);

    return () => window.clearInterval(interval);
  }, [user?.id]);

  useEffect(() => {
    if (!user?.id) {
      setLaunchUnreadCount(0);
      return;
    }

    const updateUnread = async () => {
      try {
        const count = await fetchLaunchUnreadCount();
        setLaunchUnreadCount(count);
      } catch {
        setLaunchUnreadCount(0);
      }
    };

    updateUnread().catch(() => undefined);
    const interval = window.setInterval(() => {
      updateUnread().catch(() => undefined);
    }, 10000);
    return () => {
      window.clearInterval(interval);
    };
  }, [user?.id, location.pathname]);

  const navItems = [
    { path: '/dashboard', icon: Home, label: 'Home' },
    { path: '/dashboard/matches', icon: Users, label: 'Matches' },
    { path: '/dashboard/messages', icon: MessageSquare, label: 'Messages', badge: unreadCount },
    { path: '/dashboard/launches', icon: Rocket, label: 'Launch Studio' },
    { path: '/dashboard/team', icon: ShieldCheck, label: 'Team' },
    { path: '/dashboard/incubators', icon: Building2, label: 'Incubators' },
    { path: '/dashboard/settings', icon: Settings, label: 'Settings' },
  ];

  const adminNavItems = user?.role === 'admin' ? [
    { path: '/admin', icon: Shield, label: 'Admin Panel' },
  ] : [];

  const isActive = (path: string) => {
    if (path === '/dashboard') {
      return location.pathname === path;
    }
    return location.pathname.startsWith(path);
  };

  const handleLogout = () => {
    logout();
    navigate('/auth/login', { replace: true });
  };

  const handleGlobalSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const query = globalSearch.trim();
    navigate(`/dashboard${query ? `?q=${encodeURIComponent(query)}` : ''}`);
  };

  return (
    <div className="h-screen bg-gray-950 text-white flex flex-col md:flex-row overflow-hidden">
      <aside className="w-full md:w-64 bg-gray-900 border-b md:border-r md:border-b-0 border-gray-800 flex flex-col md:h-screen md:sticky md:top-0">
        <div className="p-4 md:p-6">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
              <Rocket className="w-6 h-6" />
            </div>
            <div>
              <div className="font-bold text-lg">CoFound</div>
              <div className="text-xs text-gray-400">Build together</div>
            </div>
          </Link>
        </div>

        <nav className="flex-1 px-2 md:px-3 overflow-x-auto md:overflow-x-visible">
          <div className="flex md:flex-col gap-1">
          {[...navItems, ...adminNavItems].map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);

            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-3 md:px-4 py-2 md:py-3 rounded-xl whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                }`}
              >
                <Icon className="w-4 md:w-5 h-4 md:h-5" />
                <span className="font-medium text-sm md:text-base">{item.label}</span>
                {item.badge ? (
                  <span className="ml-auto min-w-5 h-5 px-1 rounded-full bg-red-500 text-white text-[10px] font-semibold inline-flex items-center justify-center">
                    {item.badge > 99 ? '99+' : item.badge}
                  </span>
                ) : null}
              </Link>
            );
          })}
          </div>
        </nav>

        <div className="p-2 md:p-3 space-y-2 hidden md:block">
          <div className="bg-gray-800 rounded-xl p-4 space-y-2">
            <div className="text-xs font-medium text-gray-400 uppercase">Quick Actions</div>
            <Link to="/onboarding/industry">
              <button className="w-full bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg font-medium transition-colors">
                Find a Match
              </button>
            </Link>
            {/* <button className="w-full bg-gray-700 hover:bg-gray-600 text-white px-4 py-2.5 rounded-lg font-medium transition-colors">
              Set a Goal
            </button> */}
            <button
              onClick={handleLogout}
              className="w-full bg-red-900/40 pt-6 hover:bg-red-900/60 text-red-100 px-4 py-2.5 rounded-lg font-medium transition-colors inline-flex items-center justify-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              Log Out
            </button>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-h-0">
        <header className="bg-gray-900 border-b border-gray-800 px-4 md:px-8 py-3 md:py-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 md:gap-0 sticky top-0 z-20">
          <div className="flex-1 max-w-full md:max-w-xl">
            <form className="relative" onSubmit={handleGlobalSearchSubmit}>
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 md:w-5 h-4 md:h-5 text-gray-500" />
              <input
                type="text"
                placeholder="Search people, skills..."
                value={globalSearch}
                onChange={(event) => setGlobalSearch(event.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg pl-9 md:pl-10 pr-4 py-2 text-sm md:text-base text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </form>
          </div>
          <div className="flex items-center gap-3 md:gap-4 md:ml-4">
            <button className="p-2 hover:bg-gray-800 rounded-lg transition-colors relative">
              <Bell className="w-4 md:w-5 h-4 md:h-5" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-blue-600 rounded-full"></span>
            </button>
            <Link to="/dashboard/settings">
              <div className="flex items-center gap-2 md:gap-3 hover:bg-gray-800 rounded-lg p-2 transition-colors cursor-pointer">
                <img
                  src={currentUser.profileImageUrl}
                  alt={currentUser.name}
                  className="w-7 md:w-8 h-7 md:h-8 rounded-full object-cover"
                />
                <div className="text-left hidden sm:block">
                  <div className="text-xs md:text-sm font-medium">{currentUser.name}</div>
                  <div className="text-[10px] md:text-xs text-gray-400">{currentUser.headline}</div>
                </div>
              </div>
            </Link>
          </div>
        </header>

        <main className="flex-1 overflow-auto">
          <Outlet context={{ currentUser }} />
        </main>
      </div>
    </div>
  );
}
