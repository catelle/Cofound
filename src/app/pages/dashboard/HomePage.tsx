import { useEffect, useMemo, useState } from 'react';
import { useOutletContext, useNavigate, useSearchParams } from 'react-router';
import {
  CalendarDays,
  Eye,
  Send,
  Sparkles,
  UserRoundX,
  Users,
  Search,
} from 'lucide-react';
import { Button } from '../../components/ui/button';
import type { DashboardOutletContext } from './DashboardLayout';
import { useAuth } from '../../context/AuthContext';
import { useCache } from '../../context/CacheContext';
import {
  calculateMatchScoreForUser,
  fetchBrowseUsersFromBackend,
  fetchProfileDetailsById,
  fetchUpcomingMasterclasses,
  sendMatchRequestToUser,
  type BrowseUserView,
  type MasterclassSession,
} from '../../lib/currentUser';
import type { BackendUser } from '../../types/currentUser';

type ProfileDetailsState = {
  visibility: 'self' | 'matched' | 'public';
  user: BackendUser | null;
};

const PLACEHOLDER_IMAGES = [
  'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=400',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400',
  'https://images.unsplash.com/photo-1599566150163-29194dcaad36?w=400',
  'https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=400',
];

const MIN_SCORE_TO_REQUEST = 55;

export default function HomePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { currentUser } = useOutletContext<DashboardOutletContext>();
  const { getCachedBrowseUsers, setCachedBrowseUsers, getCachedMasterclasses, setCachedMasterclasses } = useCache();
  const [searchParams] = useSearchParams();
  const [profiles, setProfiles] = useState<BrowseUserView[]>([]);
  const [masterclasses, setMasterclasses] = useState<MasterclassSession[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [scoreByUserId, setScoreByUserId] = useState<Record<string, number>>({});
  const [sentRequestByUserId, setSentRequestByUserId] = useState<Record<string, true>>({});
  const [activeUserId, setActiveUserId] = useState('');
  const [activeTab, setActiveTab] = useState<'profiles' | 'masterclasses'>('profiles');
  const [searchQuery, setSearchQuery] = useState(() => searchParams.get('q') || '');

  useEffect(() => {
    setSearchQuery(searchParams.get('q') || '');
  }, [searchParams]);

  const filteredProfiles = useMemo(() => {
    if (!searchQuery.trim()) return profiles;
    const query = searchQuery.toLowerCase();
    return profiles.filter(p => 
      p.name.toLowerCase().includes(query) ||
      p.bio.toLowerCase().includes(query) ||
      p.skills.some(s => s.toLowerCase().includes(query)) ||
      p.interests.some(i => i.toLowerCase().includes(query)) ||
      (p.experience && p.experience.toLowerCase().includes(query)) ||
      (p.level && p.level.toLowerCase().includes(query))
    );
  }, [profiles, searchQuery]);

  const firstName = useMemo(
    () => currentUser.name.split(' ')[0] || currentUser.name,
    [currentUser.name],
  );
  const isAccountabilityMode = user?.platformGoal === 'accountability';

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      const cachedUsers = getCachedBrowseUsers();
      const cachedSessions = getCachedMasterclasses();

      if (cachedUsers && cachedSessions) {
        setProfiles(cachedUsers);
        setMasterclasses(cachedSessions);
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setError('');

      const [usersResult, sessionsResult] = await Promise.allSettled([
        cachedUsers ? Promise.resolve(cachedUsers) : fetchBrowseUsersFromBackend(),
        cachedSessions ? Promise.resolve(cachedSessions) : fetchUpcomingMasterclasses().catch(() => []),
      ]);

      if (cancelled) {
        return;
      }

      if (usersResult.status === 'fulfilled') {
        setProfiles(usersResult.value);
        setCachedBrowseUsers(usersResult.value);
      } else {
        const reason =
          usersResult.reason instanceof Error
            ? usersResult.reason.message
            : 'Could not load profile suggestions from backend.';
        setError(reason);
        setProfiles([]);
      }

      if (sessionsResult.status === 'fulfilled') {
        const sessions = Array.isArray(sessionsResult.value) ? sessionsResult.value : [];
        setMasterclasses(sessions);
        setCachedMasterclasses(sessions);
      } else {
        setMasterclasses([]);
      }
      setIsLoading(false);
    };

    load().catch(() => {
      if (!cancelled) {
        setError('Could not load dashboard content.');
        setIsLoading(false);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [getCachedBrowseUsers, setCachedBrowseUsers, getCachedMasterclasses, setCachedMasterclasses]);

  const handleCalculateScore = async (userId: string) => {
    setActiveUserId(`score:${userId}`);
    setError('');

    console.log('Calculating score for user:', userId);
    console.log('User ID length:', userId.length);
    console.log('User ID format:', /^[a-fA-F0-9]{24}$/.test(userId) ? 'Valid MongoDB ObjectId' : 'Invalid format');
    
    try {
      const result = await calculateMatchScoreForUser(userId);
      console.log('Score result:', result);
      setScoreByUserId((previous) => ({
        ...previous,
        [userId]: result.score,
      }));
    } catch (requestError) {
      console.error('Score calculation error:', requestError);
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'Could not calculate match score.',
      );
    } finally {
      setActiveUserId('');
    }
  };

  const handleSendRequest = async (userId: string) => {
    const score = scoreByUserId[userId];

    if (sentRequestByUserId[userId]) {
      return;
    }

    if (score === undefined) {
      setError(`Calculate the match score first. Minimum required is ${MIN_SCORE_TO_REQUEST}%.`);
      return;
    }

    if (score < MIN_SCORE_TO_REQUEST) {
      setError(
        `Match request blocked. Minimum compatibility is ${MIN_SCORE_TO_REQUEST}%, current score is ${score}%.`,
      );
      return;
    }

    setActiveUserId(`request:${userId}`);
    setError('');

    try {
      await sendMatchRequestToUser(userId);
      setSentRequestByUserId((previous) => ({
        ...previous,
        [userId]: true,
      }));
    } catch (requestError) {
      setError(
        requestError instanceof Error ? requestError.message : 'Could not send match request.',
      );
    } finally {
      setActiveUserId('');
    }
  };

const handleViewDetails = (userId: string) => {
    navigate(`/dashboard/profile/${userId}`);
  };

  return (
    <div className="p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-4 md:space-y-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold mb-2">Welcome back, {firstName}</h1>
          <p className="text-sm md:text-base text-gray-400">
            {isAccountabilityMode
              ? 'Accountability mode is active. You only see users who also want accountability teaming.'
              : 'Browse founders by profile details first. Contact info is unlocked only after mutual match acceptance.'}
          </p>
        </div>

        {error && (
          <div className="bg-red-900/20 border border-red-500/40 rounded-lg p-3 text-sm text-red-200">
            {error}
          </div>
        )}

        {isLoading ? (
          <div className="text-gray-400">Loading dashboard content...</div>
        ) : (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
              <div className="flex gap-2 bg-gray-900 border border-gray-800 rounded-lg p-1 overflow-x-auto">
                <button
                  onClick={() => setActiveTab('profiles')}
                  className={`px-3 md:px-4 py-2 rounded-md text-xs md:text-sm font-medium transition-colors whitespace-nowrap ${
                    activeTab === 'profiles'
                      ? 'bg-blue-600 text-white'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  <Users className="w-3 md:w-4 h-3 md:h-4 inline mr-1 md:mr-2" />
                  Profiles ({profiles.length})
                </button>
                <button
                  onClick={() => setActiveTab('masterclasses')}
                  className={`px-3 md:px-4 py-2 rounded-md text-xs md:text-sm font-medium transition-colors whitespace-nowrap ${
                    activeTab === 'masterclasses'
                      ? 'bg-blue-600 text-white'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  <CalendarDays className="w-3 md:w-4 h-3 md:h-4 inline mr-1 md:mr-2" />
                  Masterclasses ({masterclasses.length})
                </button>
              </div>
              
              {activeTab === 'profiles' && (
                <div className="flex-1 max-w-full sm:max-w-md relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3 md:w-4 h-3 md:h-4 text-gray-500" />
                  <input
                    type="text"
                    placeholder="Search by name, skills, interests, experience..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 md:pl-10 pr-4 py-2 bg-gray-900 border border-gray-800 rounded-lg text-xs md:text-sm focus:outline-none focus:border-blue-600"
                  />
                </div>
              )}
            </div>

            {activeTab === 'profiles' ? (
              filteredProfiles.length === 0 ? (
              <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8 text-center">
                <UserRoundX className="w-12 h-12 mx-auto mb-3 text-gray-500" />
                <div className="text-lg font-semibold mb-1">No profiles available right now</div>
                <div className="text-sm text-gray-400">
                  {searchQuery ? `No profiles match "${searchQuery}"` : 'You may have already sent requests to all currently visible candidates.'}
                </div>
              </div>
            ) : (
              <div className="grid lg:grid-cols-2 xl:grid-cols-3 gap-4">
                {filteredProfiles.map((profile) => (
                  <div
                    key={profile.id}
                    className="bg-gray-900 border border-gray-800 rounded-2xl p-4 space-y-3.5"
                  >
                    <button
                      type="button"
                      onClick={() => handleViewDetails(profile.id)}
                      className="w-full text-left rounded-xl border border-gray-800 bg-gray-950/40 hover:border-gray-700 transition-colors p-3 space-y-3"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={profile.profileImageUrl || `https://picsum.photos/seed/${profile.id}/200`}
                          alt="Profile"
                          className="w-14 h-14 rounded-xl object-cover border border-gray-700"
                        />
                        <div>
                          <div className="font-semibold">{profile.name}</div>
                          <div className="text-xs text-gray-400">
                            {profile.level || profile.experience || 'Founder'}
                          </div>
                          <div className="text-[11px] text-blue-300 mt-0.5">
                            {profile.platformGoal === 'accountability'
                              ? 'Accountability'
                              : 'Co-founder'}
                          </div>
                        </div>
                      </div>

                      <p className="text-sm text-gray-300 line-clamp-2">{profile.bio || 'No bio added yet.'}</p>

                      <div className="text-xs text-gray-400">
                        Fun fact: {profile.funFact || 'Not shared yet.'}
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {profile.skills.length > 0 ? (
                          profile.skills.slice(0, 4).map((skill) => (
                            <span
                              key={`${profile.id}-${skill}`}
                              className="px-3 py-1 rounded-full bg-blue-900/30 text-blue-100 text-xs"
                            >
                              {skill}
                            </span>
                          ))
                        ) : (
                          <span className="text-xs text-gray-500">No skills listed</span>
                        )}
                      </div>

                      <div className="inline-flex items-center gap-1 text-xs text-cyan-300">
                        <Eye className="w-3.5 h-3.5" />
                        Click to view full profile
                      </div>
                    </button>

                    {scoreByUserId[profile.id] !== undefined && (
                      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-900/30 text-green-200 text-sm">
                        <Sparkles className="w-4 h-4" />
                        Match score: {scoreByUserId[profile.id]}%
                      </div>
                    )}

                      <div className="grid gap-2 grid-cols-2">
                      <Button
                        variant="outline"
                        className="bg-gray-950 border-gray-700 hover:bg-gray-500 text-gray-100 text-xs h-9"
                        onClick={() => handleCalculateScore(profile.id)}
                        disabled={Boolean(activeUserId) || Boolean(sentRequestByUserId[profile.id])}
                      >
                        <Sparkles className="w-4 h-4 mr-1" />
                        {activeUserId === `score:${profile.id}` ? 'Calculating...' : 'Calculate Match'}
                      </Button>

                      {sentRequestByUserId[profile.id] ? (
                        <Button
                          className="h-10 bg-gray-700 text-gray-200 cursor-not-allowed"
                          disabled
                        >
                          Request Sent
                        </Button>
                      ) : (
                        <Button
                          className={`h-10 ${
                            isAccountabilityMode
                              ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                              : 'bg-blue-600 hover:bg-blue-500 text-white'
                          }`}
                          onClick={() => handleSendRequest(profile.id)}
                          disabled={
                            Boolean(activeUserId) ||
                            scoreByUserId[profile.id] === undefined ||
                            Number(scoreByUserId[profile.id]) < MIN_SCORE_TO_REQUEST
                          }
                        >
                          <Send className="w-4 h-4 mr-2" />
                          {activeUserId === `request:${profile.id}`
                            ? 'Sending...'
                            : scoreByUserId[profile.id] === undefined
                            ? 'Need Score'
                            : Number(scoreByUserId[profile.id]) < MIN_SCORE_TO_REQUEST
                            ? 'Need 55%+'
                            : isAccountabilityMode
                            ? 'Request Team'
                            : 'Send Request'}
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )

            ) : (
              <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-4">
                <div className="flex items-center gap-2">
                  <CalendarDays className="w-5 h-5 text-blue-400" />
                  <h2 className="text-xl font-bold">Upcoming Sessions</h2>
                </div>

                {masterclasses.length > 0 ? (
                  <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {masterclasses.map((session) => (
                    <div
                      key={session.id}
                      className="bg-gray-800 border border-gray-700 rounded-xl p-4 space-y-2"
                    >
                      <div className="text-sm text-blue-300">{session.topic}</div>
                      <div className="font-semibold">{session.title}</div>
                      <div className="text-xs text-gray-400">
                        Host: {session.hostName}
                      </div>
                      <div className="text-xs text-gray-400">
                        {new Date(session.startsAt).toLocaleString()}
                      </div>
                      <div className="text-xs text-gray-400">
                        Duration: {session.durationMinutes} mins | Seats: {session.seatsRemaining}/
                        {session.seatsTotal}
                      </div>
                      <Button size="sm" className="w-full bg-blue-600 hover:bg-blue-700">
                        Register
                      </Button>
                    </div>
                  ))}
                  </div>
                ) : (
                  <div className="text-sm text-gray-500">No upcoming masterclasses currently.</div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

    </div>
  );
}
