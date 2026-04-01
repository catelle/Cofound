import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useOutletContext, useParams } from 'react-router';
import {
  Bell,
  CalendarDays,
  ImagePlus,
  MessageCircle,
  Rocket,
  Send,
  Star,
  ExternalLink,
  Pencil,
  X,
} from 'lucide-react';
import { Button } from '../../components/ui/button';
import { useAuth } from '../../context/AuthContext';
import { getAuthToken } from '../../lib/authToken';
import type { DashboardOutletContext } from './DashboardLayout';
import {
  buildLaunchSocketUrl,
  createLaunch,
  createLaunchMessage,
  createLaunchReview,
  fetchLaunch,
  fetchLaunches,
  fetchLaunchMessages,
  fetchLaunchReviews,
  markLaunchesSeen,
  updateLaunch,
  type LaunchMessage,
  type LaunchPost,
  type LaunchReview,
} from '../../lib/launchStudio';

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

const formatDate = (value: string) => new Date(value).toLocaleString();

const parseTechnologies = (value: string) =>
  value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 30);

const UNKNOWN_LAUNCH_AUTHOR = 'Unknown founder';

function getLaunchAuthorDisplay(
  author: LaunchPost['createdBy'] | LaunchReview['author'] | LaunchMessage['author'] | null | undefined,
  fallbackProfileImageUrl: string,
) {
  return {
    name: author?.name?.trim() || UNKNOWN_LAUNCH_AUTHOR,
    profileImageUrl: author?.profileImageUrl || fallbackProfileImageUrl,
  };
}

export default function LaunchStudioPage() {
  const { user } = useAuth();
  const { currentUser } = useOutletContext<DashboardOutletContext>();
  const navigate = useNavigate();
  const { id } = useParams();

  const [launches, setLaunches] = useState<LaunchPost[]>([]);
  const [newLaunchIds, setNewLaunchIds] = useState<string[]>([]);
  const [lastEmailStatus, setLastEmailStatus] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [projectLink, setProjectLink] = useState('');
  const [technologiesInput, setTechnologiesInput] = useState('');
  const [needs, setNeeds] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState('');
  const [existingImageUrl, setExistingImageUrl] = useState('');
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create');
  const [editingLaunchId, setEditingLaunchId] = useState<string | null>(null);

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewError, setReviewError] = useState('');

  const [messageBody, setMessageBody] = useState('');
  const [messageError, setMessageError] = useState('');

  const [activeLaunch, setActiveLaunch] = useState<LaunchPost | null>(null);
  const [reviews, setReviews] = useState<LaunchReview[]>([]);
  const [messages, setMessages] = useState<LaunchMessage[]>([]);
  const socketRef = useRef<WebSocket | null>(null);
  const [socketStatus, setSocketStatus] = useState<'idle' | 'connected' | 'disconnected'>('idle');

  const newLaunchIdSet = useMemo(() => new Set(newLaunchIds), [newLaunchIds]);
  const activeLaunchAuthor = activeLaunch
    ? getLaunchAuthorDisplay(activeLaunch.createdBy, currentUser.profileImageUrl)
    : null;

  useEffect(() => {
    let cancelled = false;

    const loadLaunches = async () => {
      setIsLoading(true);
      setLoadError('');

      try {
        const payload = await fetchLaunches();
        if (cancelled) return;
        setLaunches(payload.launches || []);
        setNewLaunchIds(payload.newLaunchIds || []);
        markLaunchesSeen().catch(() => undefined);
      } catch (error) {
        if (!cancelled) {
          setLoadError(error instanceof Error ? error.message : 'Failed to load launches.');
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    loadLaunches().catch(() => undefined);

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!id) {
      setActiveLaunch(null);
      return;
    }

    const fromList = launches.find((launch) => launch.id === id) || null;
    if (fromList) {
      setActiveLaunch(fromList);
      return;
    }

    let cancelled = false;
    fetchLaunch(id)
      .then((launch) => {
        if (!cancelled) {
          setActiveLaunch(launch);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setActiveLaunch(null);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [id, launches]);

  useEffect(() => {
    if (!activeLaunch) {
      setReviews([]);
      setMessages([]);
      setReviewError('');
      setMessageError('');
      return;
    }

    let cancelled = false;

    const loadDetails = async () => {
      try {
        const [reviewList, messageList] = await Promise.all([
          fetchLaunchReviews(activeLaunch.id),
          fetchLaunchMessages(activeLaunch.id),
        ]);

        if (!cancelled) {
          setReviews(reviewList);
          setMessages(messageList);
        }
      } catch (error) {
        if (!cancelled) {
          setReviewError(error instanceof Error ? error.message : 'Failed to load launch details.');
        }
      }
    };

    loadDetails().catch(() => undefined);

    return () => {
      cancelled = true;
    };
  }, [activeLaunch]);

  useEffect(() => {
    if (!activeLaunch?.id) {
      return undefined;
    }

    const token = getAuthToken();
    if (!token) {
      return undefined;
    }

    const socket = new WebSocket(buildLaunchSocketUrl(activeLaunch.id, token));
    socketRef.current = socket;
    setSocketStatus('idle');

    socket.addEventListener('open', () => {
      setSocketStatus('connected');
    });

    socket.addEventListener('close', () => {
      setSocketStatus('disconnected');
    });

    socket.addEventListener('message', (event) => {
      try {
        const payload = JSON.parse(event.data);
        if (payload?.type !== 'message') return;
        const incoming = payload.payload as LaunchMessage;
        setMessages((prev) => {
          if (prev.some((item) => item.id === incoming.id)) {
            return prev;
          }
          return [...prev, incoming].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
        });
      } catch {
        // ignore malformed messages
      }
    });

    return () => {
      socket.close();
      socketRef.current = null;
      setSocketStatus('idle');
    };
  }, [activeLaunch?.id]);

  useEffect(() => {
    if (!imageFile) {
      setImagePreviewUrl('');
      return undefined;
    }

    const previewUrl = URL.createObjectURL(imageFile);
    setImagePreviewUrl(previewUrl);

    return () => {
      URL.revokeObjectURL(previewUrl);
    };
  }, [imageFile]);

  const resetForm = () => {
    setFormMode('create');
    setEditingLaunchId(null);
    setTitle('');
    setDescription('');
    setProjectLink('');
    setTechnologiesInput('');
    setNeeds('');
    setImageFile(null);
    setExistingImageUrl('');
    setFormError('');
  };

  const beginEdit = (launch: LaunchPost) => {
    setFormMode('edit');
    setEditingLaunchId(launch.id);
    setTitle(launch.title || '');
    setDescription(launch.description || '');
    setProjectLink(launch.projectLink || '');
    setTechnologiesInput((launch.technologies || []).join(', '));
    setNeeds(launch.needs || '');
    setImageFile(null);
    setExistingImageUrl(launch.imageUrl || '');
    setFormError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    setFormError('');

    if (!file) {
      setImageFile(null);
      return;
    }

    if (!file.type.startsWith('image/')) {
      setFormError('Please upload a valid image file.');
      setImageFile(null);
      return;
    }

    if (file.size > MAX_IMAGE_BYTES) {
      setFormError('Image must be 5MB or smaller.');
      setImageFile(null);
      return;
    }

    setImageFile(file);
  };

  const handleSubmitLaunch = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError('');

    const trimmedTitle = title.trim() || 'Untitled launch';
    const trimmedDescription = description.trim();
    const trimmedProjectLink = projectLink.trim();
    const trimmedNeeds = needs.trim();
    const technologies = parseTechnologies(technologiesInput);

    if (!trimmedDescription || trimmedDescription.length < 10) {
      setFormError('Add a description of at least 10 characters.');
      return;
    }

    if (formMode === 'create' && !imageFile) {
      setFormError('Upload a launch image before submitting.');
      return;
    }

    setIsSubmitting(true);

    try {
      if (formMode === 'edit' && editingLaunchId) {
        const updated = await updateLaunch(editingLaunchId, {
          title: trimmedTitle,
          description: trimmedDescription,
          projectLink: trimmedProjectLink || undefined,
          technologies,
          needs: trimmedNeeds || undefined,
          imageFile,
        });

        setLaunches((prev) => prev.map((launch) => (launch.id === updated.id ? updated : launch)));
        if (activeLaunch?.id === updated.id) {
          setActiveLaunch(updated);
        }
        resetForm();
      } else {
        if (!imageFile) {
          throw new Error('Image file missing.');
        }

        const response = await createLaunch({
          title: trimmedTitle,
          description: trimmedDescription,
          projectLink: trimmedProjectLink || undefined,
          technologies,
          needs: trimmedNeeds || undefined,
          imageFile,
        });

        setLaunches((prev) => [response.launch, ...prev]);
        setNewLaunchIds((prev) => prev.filter((launchId) => launchId !== response.launch.id));
        setLastEmailStatus(response.emailNotification || 'sent');
        resetForm();
        navigate(`/dashboard/launches/${response.launch.id}`);
      }
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Failed to submit launch.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenLaunch = (launchId: string) => {
    navigate(`/dashboard/launches/${launchId}`);
  };

  const handleMarkAllRead = () => {
    markLaunchesSeen().catch(() => undefined);
    setNewLaunchIds([]);
  };

  const handleSubmitReview = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!activeLaunch) return;

    const comment = reviewComment.trim();
    if (!comment) {
      return;
    }

    setReviewError('');

    try {
      const review = await createLaunchReview(activeLaunch.id, {
        rating: reviewRating,
        comment,
      });
      setReviews((prev) => [review, ...prev]);
      setReviewComment('');
      setReviewRating(5);
    } catch (error) {
      setReviewError(error instanceof Error ? error.message : 'Failed to submit review.');
    }
  };

  const handleSubmitMessage = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!activeLaunch) return;

    const content = messageBody.trim();
    if (!content) {
      return;
    }

    setMessageError('');

    const socket = socketRef.current;
    if (socket && socket.readyState === WebSocket.OPEN) {
      socket.send(
        JSON.stringify({
          type: 'message',
          message: content,
        }),
      );
      setMessageBody('');
      return;
    }

    try {
      const message = await createLaunchMessage(activeLaunch.id, { message: content });
      setMessages((prev) => [...prev, message]);
      setMessageBody('');
    } catch (error) {
      setMessageError(error instanceof Error ? error.message : 'Failed to send message.');
    }
  };

  const isNewLaunch = (launch: LaunchPost) => newLaunchIdSet.has(launch.id);
  const isOwner = activeLaunch?.createdBy?.id && user?.id === activeLaunch.createdBy.id;

  return (
    <div className="p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold">Launch Studio</h1>
            <p className="text-sm md:text-base text-gray-400">
              Share a new project launch, gather reviews, and discuss with founders.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center gap-2 rounded-lg border border-gray-800 bg-gray-900 px-3 py-2 text-xs text-gray-300">
              <Bell className="h-4 w-4 text-blue-400" />
              {newLaunchIds.length > 0
                ? `${newLaunchIds.length} new launch${newLaunchIds.length > 1 ? 'es' : ''}`
                : 'All caught up'}
            </div>
            <Button
              variant="outline"
              className="border-gray-700 bg-gray-950 text-gray-200 hover:bg-gray-800"
              onClick={handleMarkAllRead}
              disabled={newLaunchIds.length === 0}
            >
              Mark all read
            </Button>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <form
            onSubmit={handleSubmitLaunch}
            className="bg-gray-900 border border-gray-800 rounded-2xl p-5 space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Rocket className="w-5 h-5 text-blue-400" />
                <h2 className="text-lg font-semibold">
                  {formMode === 'edit' ? 'Edit Launch' : 'Create a Project Launch'}
                </h2>
              </div>
              {formMode === 'edit' ? (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="border-gray-700"
                  onClick={resetForm}
                >
                  <X className="w-4 h-4" />
                  Cancel
                </Button>
              ) : null}
            </div>

            <div className="space-y-2">
              <label className="text-xs uppercase text-gray-400">Launch title</label>
              <input
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                className="w-full bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-sm"
                placeholder="Name your product or idea"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs uppercase text-gray-400">Project link</label>
              <input
                type="url"
                value={projectLink}
                onChange={(event) => setProjectLink(event.target.value)}
                className="w-full bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-sm"
                placeholder="https://yourproject.com"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs uppercase text-gray-400">Technologies (comma separated)</label>
              <input
                value={technologiesInput}
                onChange={(event) => setTechnologiesInput(event.target.value)}
                className="w-full bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-sm"
                placeholder="React, Node.js, Supabase"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs uppercase text-gray-400">Needs</label>
              <textarea
                value={needs}
                onChange={(event) => setNeeds(event.target.value)}
                className="w-full min-h-[90px] bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-sm"
                placeholder="What skills, feedback, or support do you need?"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs uppercase text-gray-400">Launch image</label>
              <div className="relative">
                <ImagePlus className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="w-full bg-gray-950 border border-gray-800 rounded-lg pl-9 pr-3 py-2 text-sm file:mr-3 file:rounded-md file:border-0 file:bg-gray-800 file:px-3 file:py-1 file:text-xs file:text-gray-200"
                  required={formMode === 'create'}
                />
              </div>
              {imagePreviewUrl ? (
                <img
                  src={imagePreviewUrl}
                  alt="Launch preview"
                  className="w-full h-40 rounded-lg object-cover border border-gray-800"
                />
              ) : existingImageUrl ? (
                <img
                  src={existingImageUrl}
                  alt="Launch"
                  className="w-full h-40 rounded-lg object-cover border border-gray-800"
                />
              ) : null}
              <div className="text-[11px] text-gray-500">PNG/JPG up to 5MB.</div>
            </div>

            <div className="space-y-2">
              <label className="text-xs uppercase text-gray-400">Description</label>
              <textarea
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                className="w-full min-h-[120px] bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-sm"
                placeholder="Explain what you are launching and what feedback you want."
                required
              />
            </div>

            {formError ? <div className="text-xs text-red-300">{formError}</div> : null}

            <Button className="w-full bg-blue-600 hover:bg-blue-500" disabled={isSubmitting}>
              <Rocket className="w-4 h-4" />
              {isSubmitting
                ? formMode === 'edit'
                  ? 'Saving...'
                  : 'Launching...'
                : formMode === 'edit'
                ? 'Save changes'
                : 'Launch to Studio'}
            </Button>
          </form>

          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 space-y-4">
            <div className="flex items-center gap-2">
              <CalendarDays className="w-5 h-5 text-purple-300" />
              <h2 className="text-lg font-semibold">Launch Notifications</h2>
            </div>
            <p className="text-sm text-gray-400">
              Every new launch posts a studio notification and sends EmailJS alerts to founders with
              public contact emails.
            </p>
            <div className="rounded-lg border border-gray-800 bg-gray-950 p-3 text-xs text-gray-300">
              <div className="flex items-center justify-between">
                <span className="font-semibold">Last email status</span>
                <span className="text-gray-500">{lastEmailStatus || 'No launch sent yet'}</span>
              </div>
              <div className="text-gray-500">Configure `EMAILJS_LAUNCH_TEMPLATE_ID` to customize messaging.</div>
            </div>
          </div>
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Rocket className="w-5 h-5 text-blue-400" />
            <h2 className="text-lg font-semibold">Recent Launches</h2>
          </div>

          {isLoading ? (
            <div className="text-sm text-gray-500">Loading launches...</div>
          ) : loadError ? (
            <div className="text-sm text-red-300">{loadError}</div>
          ) : launches.length === 0 ? (
            <div className="text-sm text-gray-500">No launches yet. Be the first to share.</div>
          ) : (
            <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
              {launches.map((launch) => {
                const launchAuthor = getLaunchAuthorDisplay(
                  launch.createdBy,
                  currentUser.profileImageUrl,
                );

                return (
                  <button
                    type="button"
                    key={launch.id}
                    onClick={() => handleOpenLaunch(launch.id)}
                    className="text-left bg-gray-950 border border-gray-800 rounded-xl p-4 space-y-3 hover:border-gray-700 transition"
                  >
                    <div className="relative">
                      <img
                        src={launch.imageUrl}
                        alt={launch.title}
                        className="w-full h-40 rounded-lg object-cover border border-gray-800"
                      />
                      {isNewLaunch(launch) ? (
                        <span className="absolute top-2 right-2 bg-blue-600 text-white text-[10px] font-semibold px-2 py-1 rounded-full">
                          New
                        </span>
                      ) : null}
                    </div>
                    <div>
                      <div className="font-semibold">{launch.title}</div>
                      <div className="text-xs text-gray-400 line-clamp-2">{launch.description}</div>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-400">
                      <img
                        src={launchAuthor.profileImageUrl}
                        alt={launchAuthor.name}
                        className="w-6 h-6 rounded-full object-cover border border-gray-700"
                      />
                      <span>{launchAuthor.name}</span>
                      <span className="text-gray-600">•</span>
                      <span>{formatDate(launch.createdAt)}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {activeLaunch ? (
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <div className="text-sm text-blue-300">Launch detail</div>
                <h2 className="text-xl md:text-2xl font-semibold">{activeLaunch.title}</h2>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {isOwner ? (
                  <Button
                    variant="outline"
                    className="border-gray-700 bg-gray-950 text-gray-200 hover:bg-gray-800"
                    onClick={() => beginEdit(activeLaunch)}
                  >
                    <Pencil className="w-4 h-4" />
                    Edit launch
                  </Button>
                ) : null}
                <Button
                  variant="outline"
                  className="border-gray-700 bg-gray-950 text-gray-200 hover:bg-gray-800"
                  onClick={() => navigate('/dashboard/launches')}
                >
                  Back to launches
                </Button>
              </div>
            </div>

            <div className="grid lg:grid-cols-[1.6fr_1fr] gap-6">
              <div className="space-y-4">
                <img
                  src={activeLaunch.imageUrl}
                  alt={activeLaunch.title}
                  className="w-full max-h-[360px] object-cover rounded-xl border border-gray-800"
                />
                <p className="text-sm text-gray-300">{activeLaunch.description}</p>

                {activeLaunch.projectLink ? (
                  <Button
                    size="sm"
                    variant="outline"
                    className="border-gray-700 bg-gray-950 text-gray-200 hover:bg-gray-800"
                    onClick={() => window.open(activeLaunch.projectLink, '_blank')}
                  >
                    <ExternalLink className="w-4 h-4" />
                    Visit project
                  </Button>
                ) : null}

                {activeLaunch.technologies && activeLaunch.technologies.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {activeLaunch.technologies.map((tech) => (
                      <span
                        key={`${activeLaunch.id}-${tech}`}
                        className="px-3 py-1 rounded-full bg-blue-900/30 text-blue-100 text-xs"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                ) : null}

                {activeLaunch.needs ? (
                  <div className="rounded-lg border border-gray-800 bg-gray-950 p-3 text-xs text-gray-300">
                    <div className="text-gray-400 uppercase text-[10px] mb-1">Needs</div>
                    <p>{activeLaunch.needs}</p>
                  </div>
                ) : null}

                <div className="flex items-center gap-3 text-sm text-gray-400">
                  <img
                    src={activeLaunchAuthor?.profileImageUrl || currentUser.profileImageUrl}
                    alt={activeLaunchAuthor?.name || UNKNOWN_LAUNCH_AUTHOR}
                    className="w-9 h-9 rounded-full object-cover border border-gray-700"
                  />
                  <div>
                    <div className="font-medium text-gray-200">
                      {activeLaunchAuthor?.name || UNKNOWN_LAUNCH_AUTHOR}
                    </div>
                    <div className="text-xs text-gray-500">{formatDate(activeLaunch.createdAt)}</div>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="bg-gray-950 border border-gray-800 rounded-xl p-4 space-y-3">
                  <div className="flex items-center gap-2">
                    <Star className="w-4 h-4 text-yellow-300" />
                    <h3 className="font-semibold">Launch Reviews</h3>
                  </div>

                  <form onSubmit={handleSubmitReview} className="space-y-3">
                    <div className="flex items-center gap-2 text-xs text-gray-400">
                      <label>Rating</label>
                      <select
                        value={reviewRating}
                        onChange={(event) => setReviewRating(Number(event.target.value))}
                        className="bg-gray-900 border border-gray-700 rounded-md px-2 py-1 text-xs"
                      >
                        {[5, 4, 3, 2, 1].map((rating) => (
                          <option key={rating} value={rating}>
                            {rating} stars
                          </option>
                        ))}
                      </select>
                    </div>
                    <textarea
                      value={reviewComment}
                      onChange={(event) => setReviewComment(event.target.value)}
                      className="w-full min-h-[70px] bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-xs"
                      placeholder="Share feedback about this launch"
                    />
                    {reviewError ? <div className="text-xs text-red-300">{reviewError}</div> : null}
                    <Button size="sm" className="bg-emerald-600 hover:bg-emerald-500">
                      Submit review
                    </Button>
                  </form>

                  <div className="space-y-3">
                    {reviews.length === 0 ? (
                      <div className="text-xs text-gray-500">No reviews yet.</div>
                    ) : (
                      reviews.map((review) => {
                        const reviewAuthor = getLaunchAuthorDisplay(
                          review.author,
                          currentUser.profileImageUrl,
                        );

                        return (
                          <div
                            key={review.id}
                            className="text-xs text-gray-300 border-t border-gray-800 pt-3"
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-semibold">{reviewAuthor.name}</span>
                              <span className="text-gray-500">{formatDate(review.createdAt)}</span>
                            </div>
                            <div className="flex items-center gap-1 text-yellow-300">
                              {Array.from({ length: review.rating }).map((_, index) => (
                                <Star
                                  key={`${review.id}-star-${index}`}
                                  className="w-3 h-3 fill-yellow-300"
                                />
                              ))}
                            </div>
                            <p className="mt-1 text-gray-400">{review.comment}</p>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                <div className="bg-gray-950 border border-gray-800 rounded-xl p-4 space-y-3">
                  <div className="flex items-center gap-2">
                    <MessageCircle className="w-4 h-4 text-cyan-300" />
                    <h3 className="font-semibold">Discussion</h3>
                    <span className="text-[10px] text-gray-500">{socketStatus}</span>
                  </div>

                  <form onSubmit={handleSubmitMessage} className="flex gap-2">
                    <input
                      value={messageBody}
                      onChange={(event) => setMessageBody(event.target.value)}
                      className="flex-1 bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-xs"
                      placeholder="Add to the launch discussion"
                    />
                    <Button size="sm" className="bg-blue-600 hover:bg-blue-500">
                      <Send className="w-4 h-4" />
                    </Button>
                  </form>

                  {messageError ? <div className="text-xs text-red-300">{messageError}</div> : null}

                  <div className="space-y-3">
                    {messages.length === 0 ? (
                      <div className="text-xs text-gray-500">No messages yet.</div>
                    ) : (
                      messages.map((message) => {
                        const messageAuthor = getLaunchAuthorDisplay(
                          message.author,
                          currentUser.profileImageUrl,
                        );

                        return (
                          <div
                            key={message.id}
                            className="text-xs text-gray-300 border-t border-gray-800 pt-3"
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-semibold">{messageAuthor.name}</span>
                              <span className="text-gray-500">{formatDate(message.createdAt)}</span>
                            </div>
                            <p className="mt-1 text-gray-400">{message.message}</p>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
