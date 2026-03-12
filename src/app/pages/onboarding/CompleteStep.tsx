import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Check, Zap, Rocket, ArrowLeft } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Progress } from '../../components/ui/progress';
import { useOnboardingProfile } from './OnboardingProfileContext';
import { syncOnboardingProfileToBackend } from '../../lib/currentUser';

function ArrowRight({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
    </svg>
  );
}

function Info({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}

export default function CompleteStep() {
  const navigate = useNavigate();
  const { profile } = useOnboardingProfile();
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncError, setSyncError] = useState('');

  const previewImage =
    profile.profileImageDataUrl ||
    'https://images.unsplash.com/photo-1750741268857-7e44510f867d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwcm9mZXNzaW9uYWwlMjBidXNpbmVzc21hbiUyMHN1aXQlMjBwb3J0cmFpdHxlbnwxfHx8fDE3NzIyMjA0OTV8MA&ixlib=rb-4.1.0&q=80&w=1080';

  const primaryIndustry = profile.industries[0] || 'Builder';

  const handleGoToDashboard = async () => {
    setIsSyncing(true);
    setSyncError('');

    const result = await syncOnboardingProfileToBackend(profile);

    if (!result.ok) {
      setSyncError(result.reason || 'Profile sync failed.');
      setIsSyncing(false);
      return;
    }

    navigate('/dashboard');
  };

  return (
    <div className="py-12 space-y-8">
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <div className="text-blue-500 font-medium">ONBOARDING COMPLETE</div>
          <div className="text-gray-400">100%</div>
        </div>
        <Progress value={100} className="h-1" />
      </div>

      <div className="flex items-center justify-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-900/30 border border-green-600 rounded-full text-green-400">
          <Check className="w-4 h-4" />
          Profile configuration saved
        </div>
      </div>

      <div className="text-center space-y-6 py-8">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-full">
          <Check className="w-8 h-8" />
        </div>

        <div>
          <h1 className="text-5xl font-bold mb-4">
            You're all set, <span className="text-blue-500">Founder!</span>
          </h1>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto">
            Your profile preview now reflects the information you entered across all onboarding steps.
          </p>
        </div>

        <div className="max-w-2xl mx-auto bg-gray-900 border border-gray-800 rounded-2xl p-8 space-y-6">
          <div className="flex items-start gap-4">
            <div className="relative">
              <img src={previewImage} alt="Profile preview" className="w-24 h-24 rounded-2xl object-cover" />
              <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center border-4 border-gray-900">
                <Rocket className="w-4 h-4" />
              </div>
            </div>
            <div className="flex-1 text-left">
              <div className="text-blue-500 text-sm font-medium mb-1">ACTIVE MEMBER</div>
              <div className="text-2xl font-bold mb-1">Founder Profile</div>
              <div className="text-gray-400">
                {profile.experienceLevel} | {primaryIndustry}
              </div>
            </div>
          </div>

          <div className="text-left space-y-2">
            <div className="text-sm text-gray-400 uppercase tracking-wide">Bio</div>
            <p className="text-gray-200">
              {profile.bio || 'No bio added yet.'}
            </p>
          </div>

          <div className="text-left space-y-2">
            <div className="text-sm text-gray-400 uppercase tracking-wide">Fun Fact</div>
            <p className="text-gray-200">
              {profile.funFact || 'No fun fact added yet.'}
            </p>
          </div>

          <div className="text-left">
            <div className="text-sm text-gray-400 uppercase tracking-wide mb-2">Skills</div>
            <div className="flex flex-wrap gap-2">
              {profile.skills.length > 0 ? (
                profile.skills.map((skill) => (
                  <span
                    key={skill}
                    className="px-3 py-1 bg-blue-900/50 text-blue-400 rounded-full text-sm font-medium"
                  >
                    {skill}
                  </span>
                ))
              ) : (
                <span className="text-gray-500 text-sm">No skills selected.</span>
              )}
            </div>
          </div>

          <div className="text-left">
            <div className="text-sm text-gray-400 uppercase tracking-wide mb-2">Industries</div>
            <div className="flex flex-wrap gap-2">
              {profile.industries.length > 0 ? (
                profile.industries.map((industry) => (
                  <span
                    key={industry}
                    className="px-3 py-1 bg-gray-800 text-gray-200 rounded-full text-sm font-medium"
                  >
                    {industry}
                  </span>
                ))
              ) : (
                <span className="text-gray-500 text-sm">No industries selected.</span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3 text-sm text-left">
            <Zap className="w-5 h-5 text-blue-500" />
            <div className="flex-1">
              <div className="font-bold">Availability slots selected: {profile.availabilitySlots.length}</div>
              <div className="text-gray-400 italic">Updated just now</div>
            </div>
          </div>
        </div>

        {syncError && (
          <div className="max-w-2xl mx-auto bg-red-900/20 border border-red-500/30 rounded-lg p-4 text-sm text-red-200 text-left">
            {syncError}
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
          <Link to="/onboarding/profile" className="flex-1 max-w-xs">
            <Button size="lg" variant="outline" className="w-full bg-gray-900 border-gray-800 hover:bg-gray-800 gap-2">
              <ArrowLeft className="w-5 h-5" />
              Back to Profile
            </Button>
          </Link>
          <Button
            size="lg"
            className="w-full max-w-xs bg-blue-600 hover:bg-blue-700 gap-2"
            disabled={isSyncing}
            onClick={handleGoToDashboard}
          >
            {isSyncing ? 'Saving...' : 'Save to DB & Open Dashboard'}
            <ArrowRight className="w-5 h-5" />
          </Button>
          <Link to="/dashboard" className="flex-1 max-w-xs">
            <Button size="lg" variant="outline" className="w-full bg-gray-900 border-gray-800 hover:bg-gray-800">
              Skip Save (Local Only)
            </Button>
          </Link>
        </div>

        <div className="text-center pt-4">
          <Link to="/onboarding/industry" className="text-sm text-blue-500 hover:text-blue-400">
            Start over from beginning
          </Link>
        </div>

        <div className="flex items-center justify-center gap-2 text-sm text-gray-400 pt-8">
          <Info className="w-4 h-4" />
          <span>You can change your profile anytime in onboarding or account settings.</span>
        </div>
      </div>
    </div>
  );
}
