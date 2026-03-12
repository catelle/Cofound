import { useMemo, useState, type KeyboardEvent } from 'react';
import { Link } from 'react-router';
import {
  GraduationCap,
  Briefcase,
  BarChart,
  Zap,
  ArrowLeft,
  ArrowRight,
  Sparkles,
  Plus,
  type LucideIcon,
} from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Progress } from '../../components/ui/progress';
import { getProfileStepProgress } from './onboardingProgress';
import { useOnboardingProfile } from './OnboardingProfileContext';

type ExperienceLevel = {
  title: string;
  description: string;
  icon: LucideIcon;
  isCustom?: boolean;
};

const presetExperienceLevels: ExperienceLevel[] = [
  {
    title: 'Early / Student',
    description: 'Just starting out',
    icon: GraduationCap,
  },
  {
    title: 'Mid-Level / Professional',
    description: 'A few years of experience',
    icon: Briefcase,
  },
  {
    title: 'Senior / Executive',
    description: 'Lead or management experience',
    icon: BarChart,
  },
  {
    title: 'Serial Entrepreneur',
    description: 'Multiple startups built',
    icon: Zap,
  },
];

function normalizeText(value: string) {
  return value.trim().replace(/\s+/g, ' ');
}

export default function ExperienceStep() {
  const { profile, setProfile } = useOnboardingProfile();
  const [customLevelInput, setCustomLevelInput] = useState('');

  const selectedLevel = profile.experienceLevel;

  const { stepIndex, totalSteps, progressPercent } = getProfileStepProgress('experience');

  const levels = useMemo(() => {
    const existsInPreset = presetExperienceLevels.some(
      (level) => level.title.toLowerCase() === selectedLevel.toLowerCase(),
    );

    if (existsInPreset) {
      return presetExperienceLevels;
    }

    return [
      ...presetExperienceLevels,
      {
        title: selectedLevel,
        description: 'Custom level',
        icon: Sparkles,
        isCustom: true,
      },
    ];
  }, [selectedLevel]);

  const setExperienceLevel = (value: string) => {
    setProfile((previous) => ({
      ...previous,
      experienceLevel: value,
    }));
  };

  const addCustomLevel = () => {
    const normalizedLevel = normalizeText(customLevelInput);

    if (!normalizedLevel) {
      return;
    }

    setExperienceLevel(normalizedLevel);
    setCustomLevelInput('');
  };

  const handleCustomLevelKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      addCustomLevel();
    }
  };

  return (
    <div className="py-12 space-y-8">
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <div>
            <div className="text-blue-500 font-medium mb-1">STEP {stepIndex} OF {totalSteps}</div>
            <div className="text-xl">{progressPercent}% complete</div>
          </div>
          <div className="text-4xl font-bold">{progressPercent}%</div>
        </div>
        <Progress value={progressPercent} className="h-1" />
      </div>

      <div className="space-y-6">
        <div>
          <h1 className="text-4xl font-bold mb-4">What's your experience level?</h1>
          <p className="text-gray-400 text-lg">
            This helps us match you with partners at a similar stage in their journey.
          </p>
        </div>

        <div className="relative flex gap-2">
          <input
            type="text"
            value={customLevelInput}
            onChange={(event) => setCustomLevelInput(event.target.value)}
            onKeyDown={handleCustomLevelKeyDown}
            placeholder="Type a custom level and press Enter"
            className="w-full bg-gray-900 border border-gray-800 rounded-xl px-4 py-4 text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
          <Button
            type="button"
            onClick={addCustomLevel}
            className="shrink-0 gap-2 bg-gray-800 hover:bg-gray-700"
          >
            <Plus className="w-4 h-4" />
            Add
          </Button>
        </div>

        <div className="space-y-4">
          {levels.map((level) => {
            const Icon = level.icon;
            const isSelected = selectedLevel.toLowerCase() === level.title.toLowerCase();

            return (
              <button
                key={level.title}
                onClick={() => setExperienceLevel(level.title)}
                className={`w-full flex items-center gap-4 p-6 rounded-xl border-2 transition-all ${
                  isSelected
                    ? 'bg-blue-900/30 border-blue-600'
                    : 'bg-gray-900 border-gray-800 hover:border-gray-700'
                }`}
              >
                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                    isSelected ? 'bg-blue-600' : 'bg-gray-800'
                  }`}
                >
                  <Icon className="w-6 h-6" />
                </div>
                <div className="flex-1 text-left">
                  <div className="font-bold text-lg">{level.title}</div>
                  <div className="text-gray-400">
                    {level.isCustom ? 'Custom level' : level.description}
                  </div>
                </div>
                <div
                  className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                    isSelected ? 'border-blue-600' : 'border-gray-700'
                  }`}
                >
                  {isSelected && <div className="w-3 h-3 bg-blue-600 rounded-full" />}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-between pt-8">
        <Link to="/onboarding/skills">
          <Button variant="outline" className="gap-2 bg-gray-900 border-gray-800 hover:bg-gray-800">
            <ArrowLeft className="w-4 h-4" />
            Back
          </Button>
        </Link>
        <Link to="/onboarding/availability">
          <Button className="gap-2 bg-blue-600 hover:bg-blue-700">
            Next Step
            <ArrowRight className="w-4 h-4" />
          </Button>
        </Link>
      </div>

      <div className="text-center text-sm text-gray-400 pt-8">
        © 2026 CoFound Platform. Professional Networking for Builders.
      </div>
    </div>
  );
}
