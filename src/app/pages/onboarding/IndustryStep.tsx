import { useMemo, useState, type KeyboardEvent } from 'react';
import { Link } from 'react-router';
import {
  DollarSign,
  Brain,
  Heart,
  GraduationCap,
  ShoppingBag,
  Cloud,
  Check,
  ArrowLeft,
  ArrowRight,
  Sparkles,
  Plus,
  X,
  type LucideIcon,
} from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Progress } from '../../components/ui/progress';
import { getProfileStepProgress } from './onboardingProgress';
import { useOnboardingProfile } from './OnboardingProfileContext';

type IndustryOption = {
  title: string;
  description: string;
  icon: LucideIcon;
  isCustom?: boolean;
};

const presetIndustries: IndustryOption[] = [
  {
    title: 'FinTech',
    description: 'Financial Technology',
    icon: DollarSign,
  },
  {
    title: 'AI / ML',
    description: 'Machine Learning',
    icon: Brain,
  },
  {
    title: 'SaaS',
    description: 'Software as a Service',
    icon: Cloud,
  },
  {
    title: 'HealthTech',
    description: 'Healthcare Technology',
    icon: Heart,
  },
  {
    title: 'EdTech',
    description: 'Education Technology',
    icon: GraduationCap,
  },
  {
    title: 'E-commerce',
    description: 'Digital Commerce',
    icon: ShoppingBag,
  },
];

function normalizeText(value: string) {
  return value.trim().replace(/\s+/g, ' ');
}

export default function IndustryStep() {
  const { profile, setProfile } = useOnboardingProfile();
  const [customIndustryInput, setCustomIndustryInput] = useState('');

  const selectedIndustries = profile.industries;

  const { stepIndex, totalSteps, progressPercent } = getProfileStepProgress('industry');

  const options = useMemo(() => {
    const known = new Map(presetIndustries.map((industry) => [industry.title.toLowerCase(), industry]));

    const customOnly = selectedIndustries
      .filter((industry) => !known.has(industry.toLowerCase()))
      .map((industry) => ({
        title: industry,
        description: 'Custom selection',
        icon: Sparkles,
        isCustom: true,
      }));

    return [...presetIndustries, ...customOnly];
  }, [selectedIndustries]);

  const isSelected = (industryTitle: string) =>
    selectedIndustries.some((selected) => selected.toLowerCase() === industryTitle.toLowerCase());

  const toggleIndustry = (industryTitle: string) => {
    setProfile((previous) => {
      const alreadySelected = previous.industries.some(
        (selected) => selected.toLowerCase() === industryTitle.toLowerCase(),
      );

      if (alreadySelected) {
        return {
          ...previous,
          industries: previous.industries.filter(
            (selected) => selected.toLowerCase() !== industryTitle.toLowerCase(),
          ),
        };
      }

      if (previous.industries.length >= 3) {
        return previous;
      }

      return {
        ...previous,
        industries: [...previous.industries, industryTitle],
      };
    });
  };

  const addCustomIndustry = () => {
    const normalizedIndustry = normalizeText(customIndustryInput);

    if (!normalizedIndustry) {
      return;
    }

    setProfile((previous) => {
      const existing = previous.industries.some(
        (industry) => industry.toLowerCase() === normalizedIndustry.toLowerCase(),
      );

      if (existing || previous.industries.length >= 3) {
        return previous;
      }

      return {
        ...previous,
        industries: [...previous.industries, normalizedIndustry],
      };
    });

    setCustomIndustryInput('');
  };

  const handleCustomIndustryKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      addCustomIndustry();
    }
  };

  return (
    <div className="py-12 space-y-8">
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="text-blue-500 font-medium">STEP {stepIndex} OF {totalSteps}</span>
          <span className="text-gray-400">{progressPercent}% Complete</span>
        </div>
        <Progress value={progressPercent} className="h-1" />
      </div>

      <div className="space-y-6">
        <div>
          <h1 className="text-4xl font-bold mb-4">Which industries excite you?</h1>
          <p className="text-gray-400 text-lg">
            Pick up to 3 industries you are most passionate about or have experience in.
          </p>
        </div>

        <div className="relative flex gap-2">
          <input
            type="text"
            value={customIndustryInput}
            onChange={(event) => setCustomIndustryInput(event.target.value)}
            onKeyDown={handleCustomIndustryKeyDown}
            placeholder="Type a custom industry and press Enter"
            className="w-full bg-gray-900 border border-gray-800 rounded-xl px-4 py-4 text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
          <Button
            type="button"
            onClick={addCustomIndustry}
            className="shrink-0 gap-2 bg-gray-800 hover:bg-gray-700"
          >
            <Plus className="w-4 h-4" />
            Add
          </Button>
        </div>

        <div className="text-sm text-gray-400">
          Selected: {selectedIndustries.length}/3. Press Enter to add custom values.
        </div>

        {selectedIndustries.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {selectedIndustries.map((industryTitle) => (
              <button
                key={industryTitle}
                type="button"
                onClick={() => toggleIndustry(industryTitle)}
                className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-full font-medium hover:bg-blue-700 transition-colors"
              >
                {industryTitle}
                <X className="w-4 h-4" />
              </button>
            ))}
          </div>
        )}

        <div className="grid md:grid-cols-3 gap-4">
          {options.map((industry) => {
            const Icon = industry.icon;
            const selected = isSelected(industry.title);

            return (
              <button
                key={industry.title}
                onClick={() => toggleIndustry(industry.title)}
                className={`relative p-6 rounded-2xl border-2 transition-all text-left ${
                  selected
                    ? 'bg-blue-900/30 border-blue-600'
                    : 'bg-gray-900 border-gray-800 hover:border-gray-700'
                }`}
              >
                {selected && (
                  <div className="absolute top-4 right-4 w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center">
                    <Check className="w-4 h-4" />
                  </div>
                )}
                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${
                    selected ? 'bg-blue-600' : 'bg-gray-800'
                  }`}
                >
                  <Icon className="w-6 h-6" />
                </div>
                <div className="font-bold text-lg mb-1">{industry.title}</div>
                <div className="text-sm text-gray-400">
                  {industry.isCustom ? 'Custom selection' : industry.description}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-between pt-8">
        <Link to="/">
          <Button variant="outline" className="gap-2 bg-gray-900 border-gray-800 hover:bg-gray-800">
            <ArrowLeft className="w-4 h-4" />
            Back
          </Button>
        </Link>
        <Link to="/onboarding/skills">
          <Button className="gap-2 bg-blue-600 hover:bg-blue-700">
            Next Step
            <ArrowRight className="w-4 h-4" />
          </Button>
        </Link>
      </div>
    </div>
  );
}
