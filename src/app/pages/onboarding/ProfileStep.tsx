import { useRef, type ChangeEvent } from 'react';
import { Link } from 'react-router';
import { Camera, Info, ArrowLeft, ArrowRight } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Progress } from '../../components/ui/progress';
import { Textarea } from '../../components/ui/textarea';
import { getProfileStepProgress } from './onboardingProgress';
import { useOnboardingProfile } from './OnboardingProfileContext';

export default function ProfileStep() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const { profile, setProfile } = useOnboardingProfile();

  const { stepIndex, totalSteps, progressPercent } = getProfileStepProgress('profile');

  const bio = profile.bio;
  const funFact = profile.funFact;
  const profileImageDataUrl = profile.profileImageDataUrl;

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
      alert('Image size must be less than 1MB. Please select a smaller image.');
      event.target.value = ''; // Reset input
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      setProfile((previous) => ({
        ...previous,
        profileImageDataUrl: result,
      }));
    };

    reader.readAsDataURL(file);
  };

  return (
    <div className="py-12 space-y-8">
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <div>
            <div className="text-blue-500 font-medium mb-1">STEP {stepIndex} OF {totalSteps}</div>
            <div className="text-xl font-bold">Tell us about yourself</div>
          </div>
          <span className="text-gray-400">{progressPercent}% Complete</span>
        </div>
        <Progress value={progressPercent} className="h-1" />
      </div>

      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8 space-y-8">
        <div className="flex flex-col items-center">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleImageChange}
          />

          <div className="relative group">
            <div className="w-40 h-40 rounded-full border-4 border-dashed border-gray-700 overflow-hidden flex items-center justify-center bg-gray-800">
              {profileImageDataUrl ? (
                <img
                  src={profileImageDataUrl}
                  alt="Selected profile"
                  className="w-full h-full object-cover"
                />
              ) : (
                <Camera className="w-16 h-16 text-gray-600" />
              )}
            </div>
            <button
              type="button"
              onClick={handlePickImage}
              className="absolute bottom-0 right-0 w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center hover:bg-blue-700 transition-colors"
            >
              <div className="text-white text-2xl font-light">+</div>
            </button>
          </div>
          <div className="text-center mt-4">
            <div className="font-bold text-lg mb-1">Upload Photo</div>
            <div className="text-sm text-gray-400">Max 1MB • Founders with photos get 3x more interest</div>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="font-bold">Short Bio</label>
            <span className="text-sm text-gray-400">{bio.length} / 250</span>
          </div>
          <Textarea
            value={bio}
            onChange={(event) =>
              setProfile((previous) => ({
                ...previous,
                bio: event.target.value.slice(0, 250),
              }))
            }
            placeholder="Share your journey, skills, and what drives you..."
            className="min-h-32 bg-gray-800 border-gray-700 text-white placeholder:text-gray-500 resize-none"
            maxLength={250}
          />
          <div className="flex items-start gap-2 text-sm text-gray-400">
            <Info className="w-4 h-4 mt-0.5 shrink-0 text-blue-500" />
            <span>Tip: Founders love to see your passion and current projects.</span>
          </div>
        </div>

        <div className="space-y-3">
          <label className="font-bold">One fun fact or favorite project</label>
          <input
            type="text"
            value={funFact}
            onChange={(event) =>
              setProfile((previous) => ({
                ...previous,
                funFact: event.target.value,
              }))
            }
            placeholder="I built a custom drone from scratch..."
            className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>
      </div>

      <div className="text-center text-sm text-gray-400">
        Your profile will be private until you choose to publish it.
      </div>

      <div className="flex items-center justify-between pt-8">
        <Link to="/onboarding/availability">
          <Button variant="outline" className="gap-2 bg-gray-900 border-gray-800 hover:bg-gray-800">
            <ArrowLeft className="w-4 h-4" />
            Back
          </Button>
        </Link>
        <Link to="/onboarding/complete">
          <Button className="gap-2 bg-blue-600 hover:bg-blue-700">
            Next Step
            <ArrowRight className="w-4 h-4" />
          </Button>
        </Link>
      </div>
    </div>
  );
}
