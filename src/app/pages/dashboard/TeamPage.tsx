import { useEffect, useMemo, useState } from 'react';
import { Lock, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router';
import { Button } from '../../components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';
import { useCache } from '../../context/CacheContext';
import {
  addMemberToMyTeam,
  addTeamObjective,
  createTeamFromMatches,
  fetchIncubatorsForTeam,
  fetchMyTeamState,
  lockMyTeam,
  requestIncubatorForTeam,
  submitDailyReport,
  submitDailyReportFeedback,
  toggleTeamObjectiveStatus,
  type IncubatorView,
  type TeamState,
} from '../../lib/currentUser';

type IncubatorRequestsById = Record<string, { action: 'meet' | 'join' | 'subscribe'; note: string }>;

export default function TeamPage() {
  const [state, setState] = useState<TeamState>({
    team: null,
    matchedCandidates: [],
    canCreateTeam: true,
    incubatorAccess: false,
  });
  const [incubators, setIncubators] = useState<IncubatorView[]>([]);
  const [selectedMemberIds, setSelectedMemberIds] = useState<string[]>([]);
  const [teamName, setTeamName] = useState('');
  const [objectiveTitle, setObjectiveTitle] = useState('');
  const [reportDate, setReportDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [reportGoalAttempt, setReportGoalAttempt] = useState('');
  const [reportStatus, setReportStatus] = useState<'completed' | 'failed' | 'partial'>('partial');
  const [reportWhy, setReportWhy] = useState('');
  const [reportAdvice, setReportAdvice] = useState('');
  const [feedbackDraftByReportId, setFeedbackDraftByReportId] = useState<Record<string, string>>(
    {},
  );
  const [incubatorActions, setIncubatorActions] = useState<IncubatorRequestsById>({});
  const [isLoading, setIsLoading] = useState(true);
  const [activeAction, setActiveAction] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [activeWorkspaceTab, setActiveWorkspaceTab] = useState<'team' | 'incubator'>('team');

  const hasTeam = Boolean(state.team);

  const refresh = async () => {
    setIsLoading(true);
    setError('');
    try {
      const payload = await fetchMyTeamState();
      setState(payload);

      if (payload.team) {
        setTeamName(payload.team.name || '');
      } else if (!teamName) {
        setTeamName('My Founding Team');
      }

      if (payload.incubatorAccess) {
        const incubatorPayload = await fetchIncubatorsForTeam();
        setIncubators(incubatorPayload.incubators);
      } else {
        setIncubators([]);
      }
    } catch (requestError) {
      setError(
        requestError instanceof Error ? requestError.message : 'Could not load team information.',
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refresh().catch(() => {
      setIsLoading(false);
      setError('Could not load team information.');
    });
  }, []);

  const createDisabled = useMemo(
    () => selectedMemberIds.length === 0 || teamName.trim().length < 2 || Boolean(activeAction),
    [selectedMemberIds.length, teamName, activeAction],
  );

  const memberNameById = useMemo(() => {
    const entries = state.team?.members?.map((member) => [String(member.id), member.name]) || [];
    return new Map(entries);
  }, [state.team?.members]);

  const toggleSelectedMember = (memberId: string) => {
    setSelectedMemberIds((previous) =>
      previous.includes(memberId)
        ? previous.filter((id) => id !== memberId)
        : [...previous, memberId].slice(0, 4),
    );
  };

  const handleCreateTeam = async () => {
    setActiveAction('create');
    setError('');
    setSuccess('');

    try {
      await createTeamFromMatches(teamName.trim(), selectedMemberIds);
      setSelectedMemberIds([]);
      setSuccess('Team created successfully.');
      await refresh();
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Could not create team.');
    } finally {
      setActiveAction('');
    }
  };

  const handleAddMember = async (userId: string) => {
    setActiveAction(`add:${userId}`);
    setError('');
    setSuccess('');

    try {
      await addMemberToMyTeam(userId);
      setSuccess('Member added to team.');
      await refresh();
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Could not add member.');
    } finally {
      setActiveAction('');
    }
  };

  const handleLock = async () => {
    setActiveAction('lock');
    setError('');
    setSuccess('');

    try {
      await lockMyTeam();
      setSuccess('Team locked. Incubator services are now available.');
      await refresh();
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Could not lock team.');
    } finally {
      setActiveAction('');
    }
  };

  const handleIncubatorRequest = async (
    incubatorId: string,
    action: 'meet' | 'join' | 'subscribe',
  ) => {
    setActiveAction(`incubator:${incubatorId}:${action}`);
    setError('');
    setSuccess('');

    try {
      const note = incubatorActions[incubatorId]?.note || '';
      await requestIncubatorForTeam(incubatorId, action, note);
      setSuccess('Incubator request submitted.');
      await refresh();
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'Could not submit incubator request.',
      );
    } finally {
      setActiveAction('');
    }
  };

  const handleAddObjective = async () => {
    const title = objectiveTitle.trim();

    if (!title) {
      setError('Objective title is required.');
      return;
    }

    setActiveAction('objective:add');
    setError('');
    setSuccess('');

    try {
      await addTeamObjective(title);
      setObjectiveTitle('');
      setSuccess('Objective added.');
      await refresh();
    } catch (requestError) {
      setError(
        requestError instanceof Error ? requestError.message : 'Could not add objective.',
      );
    } finally {
      setActiveAction('');
    }
  };

  const handleToggleObjective = async (objectiveId: string) => {
    setActiveAction(`objective:toggle:${objectiveId}`);
    setError('');
    setSuccess('');

    try {
      await toggleTeamObjectiveStatus(objectiveId);
      await refresh();
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'Could not update objective status.',
      );
    } finally {
      setActiveAction('');
    }
  };

  const handleSubmitReport = async () => {
    if (!reportGoalAttempt.trim()) {
      setError('Daily report goal attempt is required.');
      return;
    }

    setActiveAction('report:add');
    setError('');
    setSuccess('');

    try {
      await submitDailyReport({
        date: reportDate,
        goalAttempt: reportGoalAttempt.trim(),
        status: reportStatus,
        why: reportWhy.trim(),
        advice: reportAdvice.trim(),
      });
      setReportGoalAttempt('');
      setReportWhy('');
      setReportAdvice('');
      setReportStatus('partial');
      setSuccess('Daily report submitted.');
      await refresh();
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'Could not submit daily report.',
      );
    } finally {
      setActiveAction('');
    }
  };

  const handleSubmitFeedback = async (reportId: string) => {
    const message = (feedbackDraftByReportId[reportId] || '').trim();

    if (!message) {
      setError('Feedback message is required.');
      return;
    }

    setActiveAction(`report:feedback:${reportId}`);
    setError('');
    setSuccess('');

    try {
      await submitDailyReportFeedback(reportId, message);
      setFeedbackDraftByReportId((previous) => ({
        ...previous,
        [reportId]: '',
      }));
      setSuccess('Feedback submitted.');
      await refresh();
    } catch (requestError) {
      setError(
        requestError instanceof Error ? requestError.message : 'Could not submit feedback.',
      );
    } finally {
      setActiveAction('');
    }
  };

  return (
    <div className="p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">Team</h1>
          <p className="text-gray-400">
            Build and lock your team. Locked teams (max 5 members) can access incubator services.
          </p>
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

        {isLoading ? (
          <div className="text-gray-400">Loading team workspace...</div>
        ) : (
          <>
            {!hasTeam ? (
              <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-5">
                <div>
                  <h2 className="text-xl font-semibold mb-1">Create a Team</h2>
                  <p className="text-sm text-gray-400">
                    Select matched users to form a team. Creator + selected members must be 5 or fewer.
                  </p>
                </div>

                <div className="space-y-2">
                  <label className="text-sm text-gray-300">Team Name</label>
                  <input
                    value={teamName}
                    onChange={(event) => setTeamName(event.target.value)}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                    placeholder="My Founding Team"
                  />
                </div>

                <div className="space-y-3">
                  <div className="text-sm text-gray-300">Matched Users</div>
                  {state.matchedCandidates.length === 0 ? (
                    <div className="text-sm text-gray-500">
                      No available matched users for team creation yet.
                    </div>
                  ) : (
                    <div className="grid md:grid-cols-2 gap-3">
                      {state.matchedCandidates.map((candidate) => {
                        const isSelected = selectedMemberIds.includes(String(candidate.id));
                        return (
                          <button
                            type="button"
                            key={candidate.id}
                            onClick={() => toggleSelectedMember(String(candidate.id))}
                            className={`text-left p-3 rounded-lg border transition-colors ${
                              isSelected
                                ? 'bg-blue-900/30 border-blue-600'
                                : 'bg-gray-800 border-gray-700 hover:border-gray-500'
                            }`}
                          >
                            <div className="font-medium">{candidate.name}</div>
                            <div className="text-xs text-gray-400">
                              {candidate.level || candidate.experience || 'Founder'}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="flex justify-end">
                  <Button
                    disabled={createDisabled}
                    onClick={handleCreateTeam}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    {activeAction === 'create' ? 'Creating...' : 'Create Team'}
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <Tabs
                  value={activeWorkspaceTab}
                  onValueChange={(value) =>
                    setActiveWorkspaceTab(value === 'incubator' ? 'incubator' : 'team')
                  }
                  className="space-y-4"
                >
                  <TabsList className="bg-gray-900 border border-gray-800 w-full h-auto p-1 grid grid-cols-2 max-w-sm">
                    <TabsTrigger value="team">Team</TabsTrigger>
                    <TabsTrigger value="incubator">Incubator</TabsTrigger>
                  </TabsList>

                  <TabsContent value="team" className="space-y-6">
                <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <div>
                      <h2 className="text-xl font-semibold">{state.team?.name}</h2>
                      <div className="text-sm text-gray-400">
                        Members: {state.team?.memberCount}/5
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {state.team?.isLocked ? (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-green-900/30 text-green-200 text-sm">
                          <Lock className="w-4 h-4" />
                          Locked
                        </span>
                      ) : (
                        <Button
                          variant="outline"
                          className="border-gray-700 hover:bg-gray-800"
                          disabled={Boolean(activeAction)}
                          onClick={handleLock}
                        >
                          {activeAction === 'lock' ? 'Locking...' : 'Lock Team'}
                        </Button>
                      )}
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-3">
                    {state.team?.members.map((member) => (
                      <div
                        key={member.id}
                        className="bg-gray-800 border border-gray-700 rounded-lg p-3 flex items-center gap-3"
                      >
                        <img
                          src={member.profileImageUrl || `https://picsum.photos/seed/${member.id}/200`}
                          alt={member.name}
                          className="w-10 h-10 rounded-lg object-cover"
                        />
                        <div>
                          <div className="font-medium">{member.name}</div>
                          <div className="text-xs text-gray-400">
                            {member.level || member.experience || 'Founder'}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {!state.team?.isLocked && (
                  <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-3">
                    <h3 className="font-semibold text-lg">Add Matched Members</h3>
                    {state.matchedCandidates.length === 0 ? (
                      <div className="text-sm text-gray-500">
                        No additional matched users available to add.
                      </div>
                    ) : (
                      <div className="grid md:grid-cols-2 gap-3">
                        {state.matchedCandidates.map((candidate) => (
                          <div
                            key={candidate.id}
                            className="bg-gray-800 border border-gray-700 rounded-lg p-3 flex items-center justify-between gap-3"
                          >
                            <div>
                              <div className="font-medium">{candidate.name}</div>
                              <div className="text-xs text-gray-400">
                                {candidate.level || candidate.experience || 'Founder'}
                              </div>
                            </div>
                            <Button
                              size="sm"
                              className="bg-blue-600 hover:bg-blue-700"
                              disabled={Boolean(activeAction)}
                              onClick={() => handleAddMember(String(candidate.id))}
                            >
                              {activeAction === `add:${candidate.id}` ? 'Adding...' : 'Add'}
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-4">
                  <h3 className="font-semibold text-lg">Objective Tracker</h3>
                  <div className="flex gap-2">
                    <input
                      value={objectiveTitle}
                      onChange={(event) => setObjectiveTitle(event.target.value)}
                      placeholder="Add a shared team objective"
                      className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                    <Button
                      onClick={handleAddObjective}
                      disabled={Boolean(activeAction)}
                      className="bg-blue-600 hover:bg-blue-700"
                    >
                      {activeAction === 'objective:add' ? 'Adding...' : 'Add'}
                    </Button>
                  </div>

                  <div className="space-y-2">
                    {state.team?.objectives.length ? (
                      state.team.objectives.map((objective) => (
                        <div
                          key={objective.id}
                          className="bg-gray-800 border border-gray-700 rounded-lg p-3 flex items-center justify-between gap-3"
                        >
                          <div>
                            <div className="font-medium">{objective.title}</div>
                            <div className="text-xs text-gray-400">
                              Status: {objective.status} | By{' '}
                              {memberNameById.get(objective.createdBy) || 'Team member'}
                            </div>
                          </div>
                          <Button
                            size="sm"
                            variant="outline"
                            className="border-gray-600 hover:bg-gray-700"
                            disabled={Boolean(activeAction)}
                            onClick={() => handleToggleObjective(objective.id)}
                          >
                            {activeAction === `objective:toggle:${objective.id}`
                              ? 'Updating...'
                              : objective.status === 'completed'
                              ? 'Reopen'
                              : 'Complete'}
                          </Button>
                        </div>
                      ))
                    ) : (
                      <div className="text-sm text-gray-500">No objectives set yet.</div>
                    )}
                  </div>
                </div>

                {state.team?.objectives.length ? (
                  <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 space-y-4">
                    <h3 className="font-semibold text-lg">Daily Reports</h3>

                    <div className="grid lg:grid-cols-2 gap-3">
                    <input
                      type="date"
                      value={reportDate}
                      onChange={(event) => setReportDate(event.target.value)}
                      className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                    <select
                      value={reportStatus}
                      onChange={(event) =>
                        setReportStatus(
                          event.target.value === 'completed'
                            ? 'completed'
                            : event.target.value === 'failed'
                            ? 'failed'
                            : 'partial',
                        )
                      }
                      className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                    >
                      <option value="completed">Completed</option>
                      <option value="partial">Partial</option>
                      <option value="failed">Failed</option>
                    </select>
                    <input
                      value={reportGoalAttempt}
                      onChange={(event) => setReportGoalAttempt(event.target.value)}
                      placeholder="Goal attempt"
                      className="lg:col-span-2 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                    <textarea
                      value={reportWhy}
                      onChange={(event) => setReportWhy(event.target.value)}
                      placeholder="If failed/partial, why?"
                      className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 min-h-24 text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                    <textarea
                      value={reportAdvice}
                      onChange={(event) => setReportAdvice(event.target.value)}
                      placeholder="Optional advice for teammates"
                      className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 min-h-20 text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                    </div>

                    <div className="flex justify-end">
                      <Button
                        onClick={handleSubmitReport}
                        disabled={Boolean(activeAction)}
                        className="bg-blue-600 hover:bg-blue-700"
                      >
                        {activeAction === 'report:add' ? 'Submitting...' : 'Submit Daily Report'}
                      </Button>
                    </div>

                    <div className="space-y-2">
                      {state.team?.dailyReports.length ? (
                        state.team.dailyReports
                          .slice()
                          .reverse()
                          .map((report) => (
                            <div
                              key={report.id}
                              className="bg-gray-800 border border-gray-700 rounded-lg p-3 space-y-2"
                            >
                              <div className="flex items-center justify-between gap-3">
                                <div className="font-medium text-sm">
                                  {memberNameById.get(report.userId) || 'Team member'} · {report.date}
                                </div>
                                <span className="text-[11px] px-2 py-0.5 rounded-full bg-gray-700 text-gray-200">
                                  {report.status}
                                </span>
                              </div>
                              <div className="text-sm text-gray-200">Goal: {report.goalAttempt}</div>
                              {report.why ? <div className="text-xs text-gray-400">Why: {report.why}</div> : null}
                              {report.advice ? <div className="text-xs text-gray-400">Advice: {report.advice}</div> : null}

                              <div className="space-y-1.5">
                                <div className="text-[11px] uppercase text-gray-500">Feedback</div>
                                {report.feedbacks.length ? (
                                  report.feedbacks.map((feedback) => (
                                    <div key={feedback.id} className="text-xs text-gray-300 bg-gray-900 border border-gray-700 rounded px-2.5 py-1.5">
                                      <span className="text-gray-400">
                                        {memberNameById.get(feedback.fromUserId) || 'Member'}:
                                      </span>{' '}
                                      {feedback.message}
                                    </div>
                                  ))
                                ) : (
                                  <div className="text-xs text-gray-500">No feedback yet.</div>
                                )}
                              </div>

                              <div className="flex gap-2">
                                <input
                                  value={feedbackDraftByReportId[report.id] || ''}
                                  onChange={(event) =>
                                    setFeedbackDraftByReportId((previous) => ({
                                      ...previous,
                                      [report.id]: event.target.value,
                                    }))
                                  }
                                  placeholder="Feedback"
                                  className="flex-1 bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                                />
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="border-gray-600 hover:bg-gray-700"
                                  disabled={Boolean(activeAction)}
                                  onClick={() => handleSubmitFeedback(report.id)}
                                >
                                  {activeAction === `report:feedback:${report.id}` ? 'Sending...' : 'Send'}
                                </Button>
                              </div>
                            </div>
                          ))
                      ) : (
                        <div className="text-sm text-gray-500">No daily reports submitted yet.</div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="bg-gray-900 border border-gray-800 rounded-2xl p-4 text-sm text-gray-400">
                    Add at least one objective to unlock Daily Reports.
                  </div>
                )}
                  </TabsContent>

                  <TabsContent value="incubator" className="space-y-6">
                <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-4">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-blue-400" />
                    <h3 className="font-semibold text-lg">Incubator Services</h3>
                  </div>

                  {!state.team?.isLocked ? (
                    <div className="text-sm text-gray-400">
                      Lock your team first to unlock incubator services.
                    </div>
                  ) : incubators.length === 0 ? (
                    <div className="text-sm text-gray-400">No incubators currently available.</div>
                  ) : (
                    <div className="grid lg:grid-cols-2 gap-4">
                      {incubators.map((incubator) => (
                        <div
                          key={incubator.id}
                          className="bg-gray-800 border border-gray-700 rounded-xl p-4 space-y-3"
                        >
                          <div className="flex items-center gap-3">
                            {incubator.logoUrl ? (
                              <img
                                src={incubator.logoUrl}
                                alt={incubator.name}
                                className="w-12 h-12 rounded-lg object-cover border border-gray-600"
                              />
                            ) : (
                              <div className="w-12 h-12 rounded-lg border border-gray-600 bg-gray-900" />
                            )}
                            <div>
                              <div className="font-medium">{incubator.name}</div>
                              <div className="text-xs text-gray-400">{incubator.location}</div>
                            </div>
                          </div>
                          <p className="text-sm text-gray-300">{incubator.description}</p>
                          <div className="text-xs text-gray-400">
                            Focus: {incubator.focus.join(', ')}
                          </div>
                          <Link to={`/dashboard/incubators/${incubator.id}`}>
                            <Button
                              size="sm"
                              variant="outline"
                              className="border-gray-600 hover:bg-gray-700 w-full"
                            >
                              View Incubator Details
                            </Button>
                          </Link>
                          <input
                            value={incubatorActions[incubator.id]?.note || ''}
                            onChange={(event) =>
                              setIncubatorActions((previous) => ({
                                ...previous,
                                [incubator.id]: {
                                  action: previous[incubator.id]?.action || 'meet',
                                  note: event.target.value,
                                },
                              }))
                            }
                            placeholder="Optional note"
                            className="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                          />
                          <div className="flex flex-wrap gap-2">
                            {(['meet', 'join', 'subscribe'] as const).map((action) => (
                              <Button
                                key={action}
                                size="sm"
                                variant="outline"
                                className="border-gray-600 hover:bg-gray-700"
                                disabled={Boolean(activeAction)}
                                onClick={() => handleIncubatorRequest(incubator.id, action)}
                              >
                                {activeAction === `incubator:${incubator.id}:${action}`
                                  ? 'Submitting...'
                                  : action}
                              </Button>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                  </TabsContent>
                </Tabs>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
