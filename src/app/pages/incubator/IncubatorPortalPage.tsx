import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { LogOut } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';
import {
  addIncubatorOpportunity,
  addIncubatorProgramme,
  clearIncubatorToken,
  fetchIncubatorJoinRequests,
  fetchIncubatorMe,
  respondToIncubatorJoinRequest,
  updateIncubatorProfile,
  type IncubatorAccountProfile,
  type IncubatorJoinRequest,
} from '../../lib/incubatorAccount';

export default function IncubatorPortalPage() {
  const navigate = useNavigate();
  const [account, setAccount] = useState<IncubatorAccountProfile | null>(null);
  const [requests, setRequests] = useState<IncubatorJoinRequest[]>([]);
  const [activeAction, setActiveAction] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const [profileDraft, setProfileDraft] = useState({
    name: '',
    heroTitle: '',
    heroSubtitle: '',
    location: '',
    website: '',
    description: '',
    about: '',
    mentorship: '',
  });

  const [programmeDraft, setProgrammeDraft] = useState({
    title: '',
    summary: '',
    duration: '',
    eligibility: '',
    applyUrl: '',
    startDate: '',
  });

  const [opportunityDraft, setOpportunityDraft] = useState({
    title: '',
    type: 'resource' as 'funding' | 'pilot' | 'mentorship' | 'resource' | 'event',
    description: '',
    deadline: '',
    applyUrl: '',
  });

  const refresh = async () => {
    setIsLoading(true);
    setError('');

    try {
      const [profile, joinRequests] = await Promise.all([
        fetchIncubatorMe(),
        fetchIncubatorJoinRequests().catch(() => []),
      ]);

      if (!profile) {
        clearIncubatorToken();
        navigate('/incubator/login', { replace: true });
        return;
      }

      setAccount(profile);
      setRequests(joinRequests);
      setProfileDraft({
        name: profile.name || '',
        heroTitle: profile.heroTitle || '',
        heroSubtitle: profile.heroSubtitle || '',
        location: profile.location || '',
        website: profile.website || '',
        description: profile.description || '',
        about: profile.about || '',
        mentorship: profile.mentorship || '',
      });
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Could not load portal.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refresh().catch(() => {
      setIsLoading(false);
      setError('Could not load portal.');
    });
  }, []);

  const pendingCount = useMemo(
    () => requests.filter((request) => request.status === 'pending').length,
    [requests],
  );

  const handleLogout = () => {
    clearIncubatorToken();
    navigate('/incubator/login', { replace: true });
  };

  const handleProfileSave = async () => {
    setActiveAction('profile:save');
    setError('');
    setSuccess('');

    try {
      const updated = await updateIncubatorProfile({
        name: profileDraft.name.trim(),
        heroTitle: profileDraft.heroTitle.trim(),
        heroSubtitle: profileDraft.heroSubtitle.trim(),
        location: profileDraft.location.trim(),
        website: profileDraft.website.trim(),
        description: profileDraft.description.trim(),
        about: profileDraft.about.trim(),
        mentorship: profileDraft.mentorship.trim(),
      });
      setAccount(updated);
      setSuccess('Profile updated.');
    } catch (requestError) {
      setError(
        requestError instanceof Error ? requestError.message : 'Could not update profile.',
      );
    } finally {
      setActiveAction('');
    }
  };

  const handleAddProgramme = async () => {
    setActiveAction('programme:add');
    setError('');
    setSuccess('');

    try {
      const updated = await addIncubatorProgramme({
        title: programmeDraft.title.trim(),
        summary: programmeDraft.summary.trim(),
        duration: programmeDraft.duration.trim(),
        eligibility: programmeDraft.eligibility.trim(),
        applyUrl: programmeDraft.applyUrl.trim(),
        startDate: programmeDraft.startDate.trim(),
        status: 'open',
      });
      setAccount(updated);
      setProgrammeDraft({
        title: '',
        summary: '',
        duration: '',
        eligibility: '',
        applyUrl: '',
        startDate: '',
      });
      setSuccess('Programme published.');
    } catch (requestError) {
      setError(
        requestError instanceof Error ? requestError.message : 'Could not publish programme.',
      );
    } finally {
      setActiveAction('');
    }
  };

  const handleAddOpportunity = async () => {
    setActiveAction('opportunity:add');
    setError('');
    setSuccess('');

    try {
      const updated = await addIncubatorOpportunity({
        title: opportunityDraft.title.trim(),
        type: opportunityDraft.type,
        description: opportunityDraft.description.trim(),
        deadline: opportunityDraft.deadline.trim(),
        applyUrl: opportunityDraft.applyUrl.trim(),
        status: 'open',
      });
      setAccount(updated);
      setOpportunityDraft({
        title: '',
        type: 'resource',
        description: '',
        deadline: '',
        applyUrl: '',
      });
      setSuccess('Opportunity published.');
    } catch (requestError) {
      setError(
        requestError instanceof Error ? requestError.message : 'Could not publish opportunity.',
      );
    } finally {
      setActiveAction('');
    }
  };

  const handleRespondRequest = async (
    requestId: string,
    status: 'accepted' | 'rejected',
  ) => {
    setActiveAction(`request:${requestId}:${status}`);
    setError('');
    setSuccess('');

    try {
      await respondToIncubatorJoinRequest(requestId, status);
      setRequests((previous) =>
        previous.map((request) =>
          request.requestId === requestId
            ? { ...request, status, reviewedAt: new Date().toISOString() }
            : request,
        ),
      );
      setSuccess(`Request ${status}.`);
    } catch (requestError) {
      setError(
        requestError instanceof Error ? requestError.message : 'Could not respond to request.',
      );
    } finally {
      setActiveAction('');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-950 text-white p-8">
        <div className="max-w-6xl mx-auto text-gray-400">Loading incubator portal...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950 text-white p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-1">Incubator Portal</h1>
            <p className="text-gray-400">
              {account?.name || 'Incubator'} | Pending join requests: {pendingCount}
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-red-900/40 hover:bg-red-900/60 text-red-100 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Log Out
          </button>
        </div>

        {error && (
          <div className="bg-red-900/20 border border-red-500/40 rounded-lg p-3 text-sm text-red-200">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-green-900/20 border border-green-500/40 rounded-lg p-3 text-sm text-green-200">
            {success}
          </div>
        )}

        <Tabs defaultValue="overview" className="space-y-4">
          <TabsList className="bg-gray-900 border border-gray-800 w-full h-auto p-1 grid grid-cols-5">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="profile">Profile</TabsTrigger>
            <TabsTrigger value="programmes">Programmes</TabsTrigger>
            <TabsTrigger value="opportunities">Opportunities</TabsTrigger>
            <TabsTrigger value="requests">Requests</TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-3">
              <div className="text-lg font-semibold">Dashboard Summary</div>
              <div className="text-sm text-gray-300">
                Programmes: {account?.programmes.length || 0} | Opportunities:{' '}
                {account?.opportunities.length || 0} | Requests: {requests.length}
              </div>
              <div className="text-sm text-gray-400">
                Catalog ID: {account?.catalogId || '-'} | Contact: {account?.email || '-'}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="profile">
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-4">
              <h2 className="text-xl font-semibold">Public Profile</h2>
              <div className="grid md:grid-cols-2 gap-4">
                <input
                  value={profileDraft.name}
                  onChange={(event) =>
                    setProfileDraft((previous) => ({ ...previous, name: event.target.value }))
                  }
                  placeholder="Incubator name"
                  className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2"
                />
                <input
                  value={profileDraft.location}
                  onChange={(event) =>
                    setProfileDraft((previous) => ({ ...previous, location: event.target.value }))
                  }
                  placeholder="Location"
                  className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2"
                />
                <input
                  value={profileDraft.website}
                  onChange={(event) =>
                    setProfileDraft((previous) => ({ ...previous, website: event.target.value }))
                  }
                  placeholder="Website"
                  className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 md:col-span-2"
                />
                <input
                  value={profileDraft.heroTitle}
                  onChange={(event) =>
                    setProfileDraft((previous) => ({ ...previous, heroTitle: event.target.value }))
                  }
                  placeholder="Hero title"
                  className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 md:col-span-2"
                />
                <input
                  value={profileDraft.heroSubtitle}
                  onChange={(event) =>
                    setProfileDraft((previous) => ({
                      ...previous,
                      heroSubtitle: event.target.value,
                    }))
                  }
                  placeholder="Hero subtitle"
                  className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 md:col-span-2"
                />
                <textarea
                  value={profileDraft.description}
                  onChange={(event) =>
                    setProfileDraft((previous) => ({
                      ...previous,
                      description: event.target.value,
                    }))
                  }
                  placeholder="Short description"
                  className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 min-h-24 md:col-span-2"
                />
                <textarea
                  value={profileDraft.about}
                  onChange={(event) =>
                    setProfileDraft((previous) => ({ ...previous, about: event.target.value }))
                  }
                  placeholder="About section"
                  className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 min-h-32 md:col-span-2"
                />
                <textarea
                  value={profileDraft.mentorship}
                  onChange={(event) =>
                    setProfileDraft((previous) => ({
                      ...previous,
                      mentorship: event.target.value,
                    }))
                  }
                  placeholder="Mentorship section"
                  className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 min-h-24 md:col-span-2"
                />
              </div>
              <div className="flex justify-end">
                <Button
                  onClick={handleProfileSave}
                  disabled={Boolean(activeAction)}
                  className="bg-emerald-600 hover:bg-emerald-700"
                >
                  {activeAction === 'profile:save' ? 'Saving...' : 'Save Profile'}
                </Button>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="programmes">
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-4">
              <h2 className="text-xl font-semibold">Programmes</h2>
              <div className="grid md:grid-cols-2 gap-3">
                <input
                  value={programmeDraft.title}
                  onChange={(event) =>
                    setProgrammeDraft((previous) => ({ ...previous, title: event.target.value }))
                  }
                  placeholder="Programme title"
                  className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2"
                />
                <input
                  value={programmeDraft.duration}
                  onChange={(event) =>
                    setProgrammeDraft((previous) => ({ ...previous, duration: event.target.value }))
                  }
                  placeholder="Duration"
                  className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2"
                />
                <input
                  value={programmeDraft.startDate}
                  onChange={(event) =>
                    setProgrammeDraft((previous) => ({ ...previous, startDate: event.target.value }))
                  }
                  placeholder="Start date"
                  className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2"
                />
                <input
                  value={programmeDraft.applyUrl}
                  onChange={(event) =>
                    setProgrammeDraft((previous) => ({ ...previous, applyUrl: event.target.value }))
                  }
                  placeholder="Apply URL"
                  className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2"
                />
                <textarea
                  value={programmeDraft.summary}
                  onChange={(event) =>
                    setProgrammeDraft((previous) => ({ ...previous, summary: event.target.value }))
                  }
                  placeholder="Summary"
                  className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 min-h-20 md:col-span-2"
                />
                <textarea
                  value={programmeDraft.eligibility}
                  onChange={(event) =>
                    setProgrammeDraft((previous) => ({
                      ...previous,
                      eligibility: event.target.value,
                    }))
                  }
                  placeholder="Eligibility"
                  className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 min-h-20 md:col-span-2"
                />
              </div>
              <div className="flex justify-end">
                <Button
                  onClick={handleAddProgramme}
                  disabled={Boolean(activeAction) || !programmeDraft.title.trim()}
                  className="bg-emerald-600 hover:bg-emerald-700"
                >
                  {activeAction === 'programme:add' ? 'Publishing...' : 'Publish Programme'}
                </Button>
              </div>
              <div className="space-y-2">
                {(account?.programmes || []).map((programme) => (
                  <div key={programme.id} className="bg-gray-800 border border-gray-700 rounded-lg p-3">
                    <div className="font-medium">{programme.title}</div>
                    <div className="text-xs text-gray-400">
                      {programme.status} | {programme.duration || '-'}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="opportunities">
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-4">
              <h2 className="text-xl font-semibold">Opportunities</h2>
              <div className="grid md:grid-cols-2 gap-3">
                <input
                  value={opportunityDraft.title}
                  onChange={(event) =>
                    setOpportunityDraft((previous) => ({ ...previous, title: event.target.value }))
                  }
                  placeholder="Opportunity title"
                  className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2"
                />
                <select
                  value={opportunityDraft.type}
                  onChange={(event) =>
                    setOpportunityDraft((previous) => ({
                      ...previous,
                      type: event.target.value as
                        | 'funding'
                        | 'pilot'
                        | 'mentorship'
                        | 'resource'
                        | 'event',
                    }))
                  }
                  className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2"
                >
                  <option value="resource">Resource</option>
                  <option value="funding">Funding</option>
                  <option value="pilot">Pilot</option>
                  <option value="mentorship">Mentorship</option>
                  <option value="event">Event</option>
                </select>
                <input
                  value={opportunityDraft.deadline}
                  onChange={(event) =>
                    setOpportunityDraft((previous) => ({
                      ...previous,
                      deadline: event.target.value,
                    }))
                  }
                  placeholder="Deadline"
                  className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2"
                />
                <input
                  value={opportunityDraft.applyUrl}
                  onChange={(event) =>
                    setOpportunityDraft((previous) => ({
                      ...previous,
                      applyUrl: event.target.value,
                    }))
                  }
                  placeholder="Apply URL"
                  className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2"
                />
                <textarea
                  value={opportunityDraft.description}
                  onChange={(event) =>
                    setOpportunityDraft((previous) => ({
                      ...previous,
                      description: event.target.value,
                    }))
                  }
                  placeholder="Description"
                  className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 min-h-20 md:col-span-2"
                />
              </div>
              <div className="flex justify-end">
                <Button
                  onClick={handleAddOpportunity}
                  disabled={Boolean(activeAction) || !opportunityDraft.title.trim()}
                  className="bg-emerald-600 hover:bg-emerald-700"
                >
                  {activeAction === 'opportunity:add' ? 'Publishing...' : 'Publish Opportunity'}
                </Button>
              </div>
              <div className="space-y-2">
                {(account?.opportunities || []).map((opportunity) => (
                  <div key={opportunity.id} className="bg-gray-800 border border-gray-700 rounded-lg p-3">
                    <div className="font-medium">{opportunity.title}</div>
                    <div className="text-xs text-gray-400">
                      {opportunity.type} | {opportunity.status}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="requests">
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-4">
              <h2 className="text-xl font-semibold">Incoming Team Requests</h2>
              {requests.length === 0 ? (
                <div className="text-sm text-gray-500">No team requests yet.</div>
              ) : (
                <div className="space-y-3">
                  {requests.map((request) => (
                    <div key={request.requestId} className="bg-gray-800 border border-gray-700 rounded-xl p-4 space-y-3">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <div className="font-medium">{request.teamName}</div>
                          <div className="text-xs text-gray-400">
                            Action: {request.action} | Members: {request.memberIds.length}
                          </div>
                        </div>
                        <span className="text-xs px-2 py-1 rounded-full bg-gray-700 text-gray-200">
                          {request.status}
                        </span>
                      </div>
                      <div className="text-sm text-gray-300">{request.note || 'No note provided.'}</div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          className="bg-emerald-600 hover:bg-emerald-700"
                          disabled={Boolean(activeAction) || request.status !== 'pending'}
                          onClick={() => handleRespondRequest(request.requestId, 'accepted')}
                        >
                          {activeAction === `request:${request.requestId}:accepted`
                            ? 'Processing...'
                            : 'Accept'}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="border-gray-600 hover:bg-gray-700"
                          disabled={Boolean(activeAction) || request.status !== 'pending'}
                          onClick={() => handleRespondRequest(request.requestId, 'rejected')}
                        >
                          {activeAction === `request:${request.requestId}:rejected`
                            ? 'Processing...'
                            : 'Reject'}
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
