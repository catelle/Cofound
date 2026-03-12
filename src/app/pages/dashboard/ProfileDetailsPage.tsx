import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { ArrowLeft, User, Sparkles } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { calculateMatchScoreForUser, fetchProfileDetailsById } from '../../lib/currentUser';
import { useAuth } from '../../context/AuthContext';
import type { BackendUser } from '../../types/currentUser';

const PLACEHOLDER_IMAGES = [
  'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=400',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400',
  'https://images.unsplash.com/photo-1599566150163-29194dcaad36?w=400',
  'https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=400',
];

export default function ProfileDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user: currentUser } = useAuth();
  const [user, setUser] = useState<BackendUser | null>(null);
  const [visibility, setVisibility] = useState<'self' | 'matched' | 'public'>('public');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [matchScore, setMatchScore] = useState<number | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);

  useEffect(() => {
    if (!id) return;

    const load = async () => {
      setIsLoading(true);
      setError('');
      try {
        const result = await fetchProfileDetailsById(id);
        setUser(result.user);
        setVisibility(result.visibility);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load profile');
      } finally {
        setIsLoading(false);
      }
    };

    load();
  }, [id]);

  const handleCalculateScore = async () => {
    if (!id || visibility === 'self') return;
    setIsCalculating(true);
    setError('');
    try {
      const result = await calculateMatchScoreForUser(id);
      setMatchScore(result.score);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to calculate match score');
    } finally {
      setIsCalculating(false);
    }
  };

  if (isLoading) {
    return (
      <div className="p-8">
        <div className="max-w-4xl mx-auto">
          <Button variant="ghost" onClick={() => navigate(-1)} className="mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <div className="text-gray-400">Loading profile...</div>
        </div>
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="p-8">
        <div className="max-w-4xl mx-auto">
          <Button variant="ghost" onClick={() => navigate(-1)} className="mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <div className="bg-red-900/20 border border-red-500/40 rounded-lg p-4 text-red-200">
            {error || 'Profile not found'}
          </div>
        </div>
      </div>
    );
  }

  const socials = user.contactInfo?.socials || {};
  const canSeeContact = visibility === 'matched' && user.allowContactSharing && currentUser?.allowContactSharing;
  const canSeeRealImage = visibility === 'self' || canSeeContact;
  const avatarImage = `https://picsum.photos/seed/${user.id}/200`;

  return (
    <div className="p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <Button variant="ghost" onClick={() => navigate(-1)} className="mb-4">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>

        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 md:p-8 space-y-6">
          <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
            {canSeeRealImage && user.profileImageUrl ? (
              <img
                src={user.profileImageUrl}
                alt={user.name}
                className="w-24 h-24 rounded-2xl object-cover border-2 border-gray-700"
              />
            ) : (
              <img
                src={avatarImage}
                alt="Profile"
                className="w-24 h-24 rounded-2xl object-cover border-2 border-gray-700"
              />
            )}
            <div className="flex-1">
              <h1 className="text-3xl font-bold mb-2">{user.name}</h1>
              <div className="text-gray-400 mb-1">
                {user.level || user.experience || 'Founder'}
              </div>
              <div className="text-sm text-blue-300">
                {user.platformGoal === 'accountability' ? 'Accountability' : 'Co-founder'}
              </div>
            </div>
          </div>

          {matchScore !== null && (
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-green-900/30 text-green-200">
              <Sparkles className="w-5 h-5" />
              Match score: {matchScore}%
            </div>
          )}

          {visibility !== 'self' && (
            <Button
              onClick={handleCalculateScore}
              disabled={isCalculating}
              className="bg-blue-600 hover:bg-blue-700"
            >
              <Sparkles className="w-4 h-4 mr-2" />
              {isCalculating ? 'Calculating...' : 'Calculate Match Score'}
            </Button>
          )}

          <div className="space-y-4">
            <div>
              <div className="text-xs uppercase text-gray-500 tracking-wide mb-2">Bio</div>
              <p className="text-gray-200">{user.bio || 'No bio provided yet.'}</p>
            </div>

            <div>
              <div className="text-xs uppercase text-gray-500 tracking-wide mb-2">Fun Fact</div>
              <p className="text-gray-200">{user.funFact || 'No fun fact shared yet.'}</p>
            </div>

            <div>
              <div className="text-xs uppercase text-gray-500 tracking-wide mb-2">Skills</div>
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

            <div>
              <div className="text-xs uppercase text-gray-500 tracking-wide mb-2">Interests</div>
              <div className="flex flex-wrap gap-2">
                {(user.interests || []).length > 0 ? (
                  user.interests?.map((interest) => (
                    <span
                      key={interest}
                      className="px-3 py-1 rounded-full bg-purple-900/40 text-purple-100 text-sm"
                    >
                      {interest}
                    </span>
                  ))
                ) : (
                  <span className="text-sm text-gray-400">No interests listed.</span>
                )}
              </div>
            </div>
          </div>

          {canSeeContact ? (
            <div className="bg-green-900/20 border border-green-500/30 rounded-lg p-4 space-y-2">
              <div className="font-semibold text-green-100">Contact Info (Visible)</div>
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
          ) : visibility === 'matched' && !user.allowContactSharing ? (
            <div className="bg-yellow-900/20 border border-yellow-500/30 rounded-lg p-4 text-sm text-yellow-200">
              This user has not enabled contact sharing yet. Contact info and real profile picture remain hidden.
            </div>
          ) : visibility === 'matched' && !currentUser?.allowContactSharing ? (
            <div className="bg-yellow-900/20 border border-yellow-500/30 rounded-lg p-4 text-sm text-yellow-200">
              You have not enabled contact sharing in your settings. Enable it to see contact details.
            </div>
          ) : (
            <div className="bg-gray-800 border border-gray-700 rounded-lg p-4 text-sm text-gray-300">
              Contact info and real profile picture are hidden until mutual match acceptance and both users allow contact sharing.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
