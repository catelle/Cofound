import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import { useNavigate } from 'react-router';
import { Camera, LogOut, Plus, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const DEFAULT_AVATAR =
  'https://images.unsplash.com/photo-1750741268857-7e44510f867d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwcm9mZXNzaW9uYWwlMjBidXNpbmVzc21hbiUyMHN1aXQlMjBwb3J0cmFpdHxlbnwxfHx8fDE3NzIyMjA0OTV8MA&ixlib=rb-4.1.0&q=80&w=1080';

function normalizeTag(value: string) {
  return value.trim().replace(/\s+/g, ' ');
}

function appendUniqueTag(existing: string[], next: string) {
  const normalizedNext = normalizeTag(next);

  if (!normalizedNext) {
    return existing;
  }

  const hasDuplicate = existing.some(
    (item) => item.toLowerCase() === normalizedNext.toLowerCase(),
  );

  if (hasDuplicate) {
    return existing;
  }

  return [...existing, normalizedNext];
}

export default function SettingsPage() {
  const navigate = useNavigate();
  const { token, user, refreshUser, logout } = useAuth();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [name, setName] = useState('');
  const [bio, setBio] = useState('');
  const [funFact, setFunFact] = useState('');
  const [experience, setExperience] = useState('');
  const [platformGoal, setPlatformGoal] = useState<'cofounder' | 'accountability'>('cofounder');
  const [skills, setSkills] = useState<string[]>([]);
  const [interests, setInterests] = useState<string[]>([]);
  const [skillDraft, setSkillDraft] = useState('');
  const [interestDraft, setInterestDraft] = useState('');

  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [socialLinkedIn, setSocialLinkedIn] = useState('');
  const [socialTwitter, setSocialTwitter] = useState('');
  const [socialWebsite, setSocialWebsite] = useState('');

  const [profileImagePreview, setProfileImagePreview] = useState(DEFAULT_AVATAR);
  const [profileImageFile, setProfileImageFile] = useState<File | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    if (!user && token) {
      refreshUser().catch(() => {
        // Keep the page interactive even if a refresh fails.
      });
    }
  }, [user, token, refreshUser]);

  useEffect(() => {
    if (!user) {
      return;
    }

    setName(user.name || '');
    setBio(user.bio || '');
    setFunFact(user.funFact || '');
    setExperience(user.experience || '');
    setPlatformGoal(user.platformGoal === 'accountability' ? 'accountability' : 'cofounder');
    setSkills(Array.isArray(user.skills) ? user.skills : []);
    setInterests(Array.isArray(user.interests) ? user.interests : []);

    setContactEmail(user.contactInfo?.email || user.email || '');
    setContactPhone(user.contactInfo?.phone || '');
    setSocialLinkedIn(user.contactInfo?.socials?.linkedin || '');
    setSocialTwitter(user.contactInfo?.socials?.twitter || '');
    setSocialWebsite(user.contactInfo?.socials?.website || '');

    setProfileImagePreview(user.profileImageUrl || DEFAULT_AVATAR);
    setProfileImageFile(null);
  }, [user]);

  const handlePickImage = () => {
    fileInputRef.current?.click();
  };

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    // Check file size (1MB = 1048576 bytes)
    const maxSize = 1048576; // 1MB
    if (file.size > maxSize) {
      setError('Image size must be less than 1MB. Please select a smaller image.');
      event.target.value = ''; // Reset input
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) {
        return;
      }
      setProfileImagePreview(result);
      setProfileImageFile(file);
    };

    reader.readAsDataURL(file);
  };

  const addSkill = () => {
    setSkills((previous) => appendUniqueTag(previous, skillDraft).slice(0, 40));
    setSkillDraft('');
  };

  const addInterest = () => {
    setInterests((previous) => appendUniqueTag(previous, interestDraft).slice(0, 40));
    setInterestDraft('');
  };

  const handleTagInputKeyDown =
    (target: 'skill' | 'interest') => (event: KeyboardEvent<HTMLInputElement>) => {
      if (event.key !== 'Enter') {
        return;
      }

      event.preventDefault();
      if (target === 'skill') {
        addSkill();
        return;
      }
      addInterest();
    };

  const removeSkill = (skill: string) => {
    setSkills((previous) => previous.filter((item) => item !== skill));
  };

  const removeInterest = (interest: string) => {
    setInterests((previous) => previous.filter((item) => item !== interest));
  };

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setSuccessMessage('');

    const trimmedName = name.trim();
    const trimmedBio = bio.trim();
    const trimmedFunFact = funFact.trim();
    const trimmedExperience = experience.trim();
    const trimmedContactEmail = contactEmail.trim();
    const trimmedPhone = contactPhone.trim();

    if (!token) {
      setError('You are not authenticated. Please log in again.');
      return;
    }

    if (trimmedName.length < 2) {
      setError('Name must contain at least 2 characters.');
      return;
    }

    if (trimmedPhone && trimmedPhone.length < 7) {
      setError('Phone number must contain at least 7 characters.');
      return;
    }

    const contactInfoPayload: {
      email?: string;
      phone?: string;
      socials: Record<string, string>;
    } = {
      socials: {
        linkedin: socialLinkedIn.trim(),
        twitter: socialTwitter.trim(),
        website: socialWebsite.trim(),
      },
    };

    if (trimmedContactEmail) {
      contactInfoPayload.email = trimmedContactEmail;
    }

    if (trimmedPhone) {
      contactInfoPayload.phone = trimmedPhone;
    }

    setIsSaving(true);

    try {
      const { updateUserProfileToBackend } = await import('../../lib/currentUser');
      const result = await updateUserProfileToBackend({
        token,
        name: trimmedName,
        bio: trimmedBio,
        funFact: trimmedFunFact,
        experience: trimmedExperience,
        platformGoal,
        skills,
        interests,
        contactInfo: contactInfoPayload,
        profileImageFile: profileImageFile || undefined,
      });

      if (!result.ok) {
        setError(result.reason || 'Could not update your profile. Please try again.');
        return;
      }

      await refreshUser();
      setSuccessMessage('Profile updated successfully.');

      if (result.user?.profileImageUrl) {
        setProfileImagePreview(result.user.profileImageUrl);
        setProfileImageFile(null);
      }
    } catch (_error) {
      setError('Network error while saving your profile.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/auth/login', { replace: true });
  };

  if (!user) {
    return (
      <div className="p-8">
        <div className="max-w-5xl mx-auto">
          <h1 className="text-3xl font-bold mb-2">Settings</h1>
          <p className="text-gray-400">Loading your account details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img
              src={profileImagePreview}
              alt={name || 'User'}
              className="w-12 h-12 rounded-xl object-cover border border-gray-700"
            />
            <div>
            <h1 className="text-3xl font-bold mb-1">Settings</h1>
            <p className="text-gray-400">Edit your profile, contact details, and account session.</p>
            </div>
          </div>
          {/* <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-red-900/40 hover:bg-red-900/60 text-red-100 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Log Out
          </button> */}
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
          <div className="text-sm text-gray-400">Login Email</div>
          <div className="mt-1 font-medium">{user.email || '-'}</div>
          <div className="text-xs text-gray-500 mt-2">
            Account created: {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : '-'}
          </div>
        </div>

        <form onSubmit={handleSave} className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-5">
          <div className="flex flex-col md:flex-row gap-6">
            <div className="md:w-56">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleImageChange}
              />
              <div className="relative w-40 h-40">
                <img
                  src={profileImagePreview}
                  alt="Profile"
                  className="w-40 h-40 rounded-2xl object-cover border border-gray-700"
                />
                <button
                  type="button"
                  onClick={handlePickImage}
                  className="absolute -bottom-2 -right-2 w-10 h-10 rounded-full bg-blue-600 hover:bg-blue-700 flex items-center justify-center transition-colors"
                >
                  <Camera className="w-5 h-5 text-white" />
                </button>
              </div>
              <div className="text-xs text-gray-400 mt-3">Click camera icon to change profile photo (Max 1MB)</div>
            </div>

            <div className="flex-1 grid md:grid-cols-2 gap-4">
              <label className="space-y-1">
                <div className="text-sm text-gray-300">Name</div>
                <input
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                  maxLength={80}
                  required
                />
              </label>

              <label className="space-y-1">
                <div className="text-sm text-gray-300">Experience</div>
                <input
                  value={experience}
                  onChange={(event) => setExperience(event.target.value)}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                  maxLength={500}
                />
              </label>

              <label className="space-y-1">
                <div className="text-sm text-gray-300">Platform Goal</div>
                <select
                  value={platformGoal}
                  onChange={(event) =>
                    setPlatformGoal(
                      event.target.value === 'accountability' ? 'accountability' : 'cofounder',
                    )
                  }
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  <option value="cofounder">Find Co-founder</option>
                  <option value="accountability">Accountability Partner</option>
                </select>
              </label>

              <label className="space-y-1 md:col-span-2">
                <div className="text-sm text-gray-300">Bio</div>
                <textarea
                  value={bio}
                  onChange={(event) => setBio(event.target.value)}
                  className="w-full min-h-28 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                  maxLength={500}
                />
              </label>

              <label className="space-y-1 md:col-span-2">
                <div className="text-sm text-gray-300">Fun Fact</div>
                <input
                  value={funFact}
                  onChange={(event) => setFunFact(event.target.value)}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                  maxLength={280}
                  placeholder="Share one interesting thing about yourself."
                />
              </label>
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            <div className="space-y-3">
              <div className="text-sm text-gray-300">Skills</div>
              <div className="flex gap-2">
                <input
                  value={skillDraft}
                  onChange={(event) => setSkillDraft(event.target.value)}
                  onKeyDown={handleTagInputKeyDown('skill')}
                  placeholder="Type a skill and press Enter"
                  className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
                <button
                  type="button"
                  onClick={addSkill}
                  className="h-10 w-10 inline-flex items-center justify-center rounded-lg bg-gray-800 border border-gray-700 hover:bg-gray-700 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {skills.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1 px-3 py-1 bg-blue-900/40 text-blue-200 rounded-full text-sm"
                  >
                    {skill}
                    <button
                      type="button"
                      onClick={() => removeSkill(skill)}
                      className="hover:text-white"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <div className="text-sm text-gray-300">Interests</div>
              <div className="flex gap-2">
                <input
                  value={interestDraft}
                  onChange={(event) => setInterestDraft(event.target.value)}
                  onKeyDown={handleTagInputKeyDown('interest')}
                  placeholder="Type an interest and press Enter"
                  className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
                <button
                  type="button"
                  onClick={addInterest}
                  className="h-10 w-10 inline-flex items-center justify-center rounded-lg bg-gray-800 border border-gray-700 hover:bg-gray-700 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {interests.map((interest) => (
                  <span
                    key={interest}
                    className="inline-flex items-center gap-1 px-3 py-1 bg-gray-800 text-gray-200 rounded-full text-sm"
                  >
                    {interest}
                    <button
                      type="button"
                      onClick={() => removeInterest(interest)}
                      className="hover:text-white"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <label className="space-y-1">
              <div className="text-sm text-gray-300">Contact Email</div>
              <input
                type="email"
                value={contactEmail}
                onChange={(event) => setContactEmail(event.target.value)}
                placeholder="you@startup.com"
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </label>

            <label className="space-y-1">
              <div className="text-sm text-gray-300">Phone</div>
              <input
                type="tel"
                value={contactPhone}
                onChange={(event) => setContactPhone(event.target.value)}
                placeholder="+1 555 010 9988"
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </label>

            <label className="space-y-1">
              <div className="text-sm text-gray-300">LinkedIn</div>
              <input
                value={socialLinkedIn}
                onChange={(event) => setSocialLinkedIn(event.target.value)}
                placeholder="https://linkedin.com/in/..."
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </label>

            <label className="space-y-1">
              <div className="text-sm text-gray-300">Twitter/X</div>
              <input
                value={socialTwitter}
                onChange={(event) => setSocialTwitter(event.target.value)}
                placeholder="https://x.com/..."
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </label>

            <label className="space-y-1 md:col-span-2">
              <div className="text-sm text-gray-300">Website</div>
              <input
                value={socialWebsite}
                onChange={(event) => setSocialWebsite(event.target.value)}
                placeholder="https://your-project.com"
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </label>
          </div>

          {error && (
            <div className="bg-red-900/20 border border-red-500/40 rounded-lg p-3 text-sm text-red-200">
              {error}
            </div>
          )}

          {successMessage && (
            <div className="bg-green-900/20 border border-green-500/40 rounded-lg p-3 text-sm text-green-200">
              {successMessage}
            </div>
          )}

          <div className="flex items-center justify-end">
            <button
              type="submit"
              disabled={isSaving}
              className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-70 disabled:cursor-not-allowed transition-colors font-medium"
            >
              {isSaving ? 'Saving...' : 'Save Profile'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
