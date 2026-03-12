import { useEffect, useState } from 'react';
import { Check, Eye, ShieldAlert, User, X } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';
import { useAuth } from '../../context/AuthContext';
import { useCache } from '../../context/CacheContext';
import {
  acceptMatchRequestFromUser,
  fetchMatchState,
  fetchProfileDetailsById,
  rejectMatchRequestFromUser,
  requestProfileVerificationForUser,
  toggleContactSharingForMatch,
  type MatchState,
} from '../../lib/currentUser';
import type { BackendUser } from '../../types/currentUser';

type ProfileDetailsState = {
  visibility: 'self' | 'matched' | 'public';
  user: BackendUser | null;
};

function ProfileDetailsModal({
  details,
  onClose,
}: {
  details: ProfileDetailsState;
  onClose: () => void;
}) {
  const user = details.user;

  if (!user) {
    return null;
  }

  const socials = user.contactInfo?.socials || {};

  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center px-4">
      <div className="w-full max-w-2xl bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-4 relative">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-2 hover:bg-gray-800 rounded-lg"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-4">
          {(details.visibility === 'self' || details.visibility === 'matched') &&
          user.profileImageUrl ? (
            <img
              src={user.profileImageUrl}
              alt={user.name}
              className="w-16 h-16 rounded-xl object-cover"
            />
          ) : (
            <div className="w-16 h-16 rounded-xl bg-gray-800 border border-gray-700 flex items-center justify-center">
              <User className="w-8 h-8 text-gray-500" />
            </div>
          )}
          <div>
            <div className="text-xl font-bold">{user.name}</div>
            <div className="text-sm text-gray-400">
              {user.level || user.experience || 'Founder'}
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <div className="text-xs uppercase text-gray-500 tracking-wide">Bio</div>
          <p className="text-gray-200">{user.bio || 'No bio provided yet.'}</p>
        </div>

        <div className="space-y-2">
          <div className="text-xs uppercase text-gray-500 tracking-wide">Fun Fact</div>
          <p className="text-gray-200">{user.funFact || 'No fun fact shared yet.'}</p>
        </div>

        <div className="space-y-2">
          <div className="text-xs uppercase text-gray-500 tracking-wide">Skills</div>
          <div className="flex flex-wrap gap-2">
            {(user.skills || []).length > 0 ? (
              user.skills?.map((skill) => (
                <span
                  key={skill}
                  className="px-3 py-1 rounded-full bg-blue-900/40 text-blue-100 text-sm"
                >
                  {skill}
                </span>
              ))
            ) : (
              <span className="text-sm text-gray-400">No skills listed.</span>
            )}
          </div>
        </div>

        {details.visibility === 'matched' ? (
          <div className="bg-green-900/20 border border-green-500/30 rounded-lg p-4 space-y-2">
            <div className="font-semibold text-green-100">Contact Info (Matched)</div>
            <div className="text-sm text-gray-200">Email: {user.contactInfo?.email || '-'}</div>
            <div className="text-sm text-gray-200">Phone: {user.contactInfo?.phone || '-'}</div>
            <div className="text-sm text-gray-200">
              Socials:{' '}
              {Object.keys(socials).length > 0
                ? Object.entries(socials)
                    .map(([key, value]) => `${key}: ${value}`)
                    .join(' | ')
                : '-'}
            </div>
          </div>
        ) : (
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-3 text-sm text-gray-300">
            Contact info is hidden until mutual match acceptance.
          </div>
        )}
      </div>
    </div>
  );
}

function UserListCard({
  user,
  isMatched,
  onOpenDetails,
  rightAction,
}: {
  user: BackendUser;
  isMatched: boolean;
  onOpenDetails: () => void;
  rightAction?: React.ReactNode;
}) {
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 flex items-start justify-between gap-4">
      <button
        type="button"
        onClick={onOpenDetails}
        className="text-left flex items-center gap-3 min-w-0 hover:opacity-90 transition-opacity"
      >
        {isMatched && user.profileImageUrl ? (
          <img
            src={user.profileImageUrl}
            alt={user.name}
            className="w-12 h-12 rounded-lg object-cover shrink-0"
          />
        ) : (
          <img
            src={`https://picsum.photos/seed/${user.id}/200`}
            alt={user.name}
            className="w-12 h-12 rounded-lg object-cover shrink-0"
          />
        )}
        <div className="min-w-0">
          <div className="font-medium truncate">{user.name}</div>
          <div className="text-xs text-gray-400">{user.level || user.experience || 'Founder'}</div>
          <div className="text-xs text-gray-500 mt-1 line-clamp-2">
            {user.bio || 'No bio yet.'}
          </div>
          <div className="inline-flex items-center gap-1 text-[11px] text-cyan-300 mt-1">
            <Eye className="w-3 h-3" />
            View profile
          </div>
        </div>
      </button>
      {rightAction}
    </div>
  );
}

export default function MatchesPage() {
  const { user } = useAuth();
  const { getCachedMatchState, setCachedMatchState } = useCache();
  const isAccountabilityMode = user?.platformGoal === 'accountability';

  const [state, setState] = useState<MatchState>({
    sentRequests: [],
    receivedRequests: [],
    matches: [],
    verificationDisclaimer: '',
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeAction, setActiveAction] = useState('');
  const [details, setDetails] = useState<ProfileDetailsState | null>(null);

  const loadMatchState = async () => {
    const cached = getCachedMatchState();
    if (cached) {
      setState(cached);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const payload = await fetchMatchState();
      setState(payload);
      setCachedMatchState(payload);
    } catch (requestError) {
      setError(
        requestError instanceof Error ? requestError.message : 'Could not load match data.',
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadMatchState().catch(() => {
      setIsLoading(false);
      setError('Could not load match data.');
    });
  }, []);

  const handleOpenDetails = async (userId: string) => {
    setActiveAction(`details:${userId}`);
    setError('');

    try {
      const payload = await fetchProfileDetailsById(userId);
      setDetails(payload);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'Could not load user profile details.',
      );
    } finally {
      setActiveAction('');
    }
  };

  const handleAccept = async (userId: string) => {
    setActiveAction(`accept:${userId}`);
    setError('');
    try {
      await acceptMatchRequestFromUser(userId);
      await loadMatchState();
    } catch (requestError) {
      setError(
        requestError instanceof Error ? requestError.message : 'Could not accept request.',
      );
    } finally {
      setActiveAction('');
    }
  };

  const handleReject = async (userId: string) => {
    setActiveAction(`reject:${userId}`);
    setError('');
    try {
      await rejectMatchRequestFromUser(userId);
      await loadMatchState();
    } catch (requestError) {
      setError(
        requestError instanceof Error ? requestError.message : 'Could not reject request.',
      );
    } finally {
      setActiveAction('');
    }
  };

  const handleVerification = async (userId: string) => {
    setActiveAction(`verify:${userId}`);
    setError('');
    try {
      await requestProfileVerificationForUser(userId);
      await loadMatchState();
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'Could not request profile verification.',
      );
    } finally {
      setActiveAction('');
    }
  };

  const handleToggleContactSharing = async (userId: string) => {
    setActiveAction(`toggle:${userId}`);
    setError('');
    try {
      await toggleContactSharingForMatch(userId);
      await loadMatchState();
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'Could not toggle contact sharing.',
      );
    } finally {
      setActiveAction('');
    }
  };

  return (
    <div className="p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">
            {isAccountabilityMode ? 'Accountability Matches' : 'Matches'}
          </h1>
          <p className="text-gray-400">
            {isAccountabilityMode
              ? 'Use tabs to manage accountability requests and accepted partners.'
              : 'Use tabs to manage sent requests, received requests, and mutual matches.'}
          </p>
        </div>

        {error && (
          <div className="bg-red-900/20 border border-red-500/40 rounded-lg p-3 text-sm text-red-200">
            {error}
          </div>
        )}

        <div className="bg-yellow-900/20 border border-yellow-500/30 rounded-lg p-3 text-sm text-yellow-100 flex items-start gap-2">
          <ShieldAlert className="w-4 h-4 mt-0.5 shrink-0" />
          <span>
            {state.verificationDisclaimer ||
              'If profile verification is ignored and you get scammed, the platform is not responsible.'}
          </span>
        </div>

        {isLoading ? (
          <div className="text-gray-400">Loading match activity...</div>
        ) : (
          <Tabs defaultValue="received" className="space-y-4">
            <TabsList className="bg-gray-900 border border-gray-800 w-full h-auto p-1 grid grid-cols-3">
              <TabsTrigger value="sent">Sent ({state.sentRequests.length})</TabsTrigger>
              <TabsTrigger value="received">Received ({state.receivedRequests.length})</TabsTrigger>
              <TabsTrigger value="mutual">
                {isAccountabilityMode ? 'Accepted' : 'Mutual'} ({state.matches.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="sent">
              <div className="space-y-3">
                {state.sentRequests.length === 0 ? (
                  <div className="text-sm text-gray-500">No pending outgoing requests.</div>
                ) : (
                  state.sentRequests.map((candidate) => (
                    <UserListCard
                      key={candidate.id}
                      user={candidate}
                      isMatched={false}
                      onOpenDetails={() => handleOpenDetails(String(candidate.id))}
                      rightAction={
                        <span className="text-xs px-2 py-1 rounded-full bg-gray-700 text-gray-200">
                          Pending
                        </span>
                      }
                    />
                  ))
                )}
              </div>
            </TabsContent>

            <TabsContent value="received">
              <div className="space-y-3">
                {state.receivedRequests.length === 0 ? (
                  <div className="text-sm text-gray-500">No incoming requests.</div>
                ) : (
                  state.receivedRequests.map((candidate) => (
                    <UserListCard
                      key={candidate.id}
                      user={candidate}
                      isMatched={false}
                      onOpenDetails={() => handleOpenDetails(String(candidate.id))}
                      rightAction={
                        <div className="flex items-center gap-2 shrink-0">
                          <Button
                            size="sm"
                            className="bg-green-600 hover:bg-green-700"
                            disabled={Boolean(activeAction)}
                            onClick={() => handleAccept(String(candidate.id))}
                          >
                            <Check className="w-4 h-4 mr-1" />
                            {activeAction === `accept:${candidate.id}` ? 'Accepting...' : 'Accept'}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="border-gray-700 hover:bg-gray-800"
                            disabled={Boolean(activeAction)}
                            onClick={() => handleReject(String(candidate.id))}
                          >
                            {activeAction === `reject:${candidate.id}` ? 'Rejecting...' : 'Reject'}
                          </Button>
                        </div>
                      }
                    />
                  ))
                )}
              </div>
            </TabsContent>

            <TabsContent value="mutual">
              <div className="space-y-3">
                {state.matches.length === 0 ? (
                  <div className="text-sm text-gray-500">
                    {isAccountabilityMode
                      ? 'No accepted accountability partners yet.'
                      : 'No mutual matches yet.'}
                  </div>
                ) : (
                  state.matches.map((candidate) => (
                    <div key={candidate.id} className="space-y-2">
                      <UserListCard
                        user={candidate}
                        isMatched
                        onOpenDetails={() => handleOpenDetails(String(candidate.id))}
                        rightAction={
                          <Button
                            size="sm"
                            variant="outline"
                            className="border-gray-700 hover:bg-gray-800 shrink-0"
                            disabled={Boolean(activeAction)}
                            onClick={() => handleVerification(String(candidate.id))}
                          >
                            {activeAction === `verify:${candidate.id}`
                              ? 'Submitting...'
                              : 'Request Verification'}
                          </Button>
                        }
                      />
                      <div className="flex items-center gap-2">
                        <label className="flex items-center gap-2 cursor-pointer flex-1">
                          <input
                            type="checkbox"
                            checked={candidate.myContactSharingEnabled || false}
                            onChange={() => handleToggleContactSharing(String(candidate.id))}
                            disabled={Boolean(activeAction)}
                            className="w-4 h-4 rounded border-gray-600 bg-gray-700 text-blue-600 focus:ring-2 focus:ring-blue-600"
                          />
                          <span className="text-sm text-gray-300">
                            Share my contact info with this match
                          </span>
                        </label>
                      </div>
                      {candidate.contactSharingEnabled ? (
                        <div className="bg-green-900/20 border border-green-500/30 rounded-lg p-3 text-xs text-green-200">
                          <div className="font-semibold mb-1">Contact Info (Mutual Sharing Enabled)</div>
                          Email: {candidate.contactInfo?.email || '-'} | Phone:{' '}
                          {candidate.contactInfo?.phone || '-'}
                        </div>
                      ) : candidate.myContactSharingEnabled && !candidate.theirContactSharingEnabled ? (
                        <div className="bg-yellow-900/20 border border-yellow-500/30 rounded-lg p-3 text-xs text-yellow-200">
                          You've enabled contact sharing, but this user hasn't enabled it yet. Contact info remains hidden.
                        </div>
                      ) : !candidate.myContactSharingEnabled && candidate.theirContactSharingEnabled ? (
                        <div className="bg-blue-900/20 border border-blue-500/30 rounded-lg p-3 text-xs text-blue-200">
                          This user has enabled contact sharing. Enable yours to see each other's contact info.
                        </div>
                      ) : (
                        <div className="bg-gray-800 border border-gray-700 rounded-lg p-3 text-xs text-gray-300">
                          Neither user has enabled contact sharing. Enable it above to share contact info.
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </TabsContent>
          </Tabs>
        )}
      </div>

      {details && <ProfileDetailsModal details={details} onClose={() => setDetails(null)} />}
    </div>
  );
}
