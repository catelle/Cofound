import { useMemo, useState, type KeyboardEvent } from 'react';
import { Link } from 'react-router';
import {
  Search,
  Code,
  Palette,
  TrendingUp,
  Package,
  ArrowLeft,
  ArrowRight,
  X,
  Info,
  Plus,
} from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Progress } from '../../components/ui/progress';
import { getProfileStepProgress } from './onboardingProgress';
import { useOnboardingProfile } from './OnboardingProfileContext';

const categories = [
  {
    name: 'Development',
    icon: Code,
    skills: ['Python', 'JavaScript', 'AWS', 'Rust'],
  },
  {
    name: 'Design',
    icon: Palette,
    skills: ['Figma', 'Motion', 'Branding'],
  },
  {
    name: 'Marketing',
    icon: TrendingUp,
    skills: ['SEO', 'Content', 'Growth'],
  },
  {
    name: 'Product',
    icon: Package,
    skills: ['Agile', 'Strategy', 'User Research'],
  },
];

function normalizeText(value: string) {
  return value.trim().replace(/\s+/g, ' ');
}

export default function SkillsStep() {
  const { profile, setProfile } = useOnboardingProfile();
  const [searchQuery, setSearchQuery] = useState('');

  const selectedSkills = profile.skills;

  const { stepIndex, totalSteps, progressPercent } = getProfileStepProgress('skills');

  const normalizedQuery = normalizeText(searchQuery);

  const allPresetSkills = useMemo(() => categories.flatMap((category) => category.skills), []);

  const matchingPresetSkill = useMemo(
    () => allPresetSkills.find((skill) => skill.toLowerCase() === normalizedQuery.toLowerCase()),
    [allPresetSkills, normalizedQuery],
  );

  const hasSelectedSkill = (skill: string) =>
    selectedSkills.some((selected) => selected.toLowerCase() === skill.toLowerCase());

  const toggleSkill = (skill: string) => {
    setProfile((previous) => {
      const hasSkill = previous.skills.some(
        (selected) => selected.toLowerCase() === skill.toLowerCase(),
      );

      if (hasSkill) {
        return {
          ...previous,
          skills: previous.skills.filter(
            (selected) => selected.toLowerCase() !== skill.toLowerCase(),
          ),
        };
      }

      return {
        ...previous,
        skills: [...previous.skills, skill],
      };
    });
  };

  const addCustomSkill = () => {
    if (!normalizedQuery) {
      return;
    }

    const skillToAdd = matchingPresetSkill || normalizedQuery;

    setProfile((previous) => {
      const alreadySelected = previous.skills.some(
        (selected) => selected.toLowerCase() === skillToAdd.toLowerCase(),
      );

      if (alreadySelected) {
        return previous;
      }

      return {
        ...previous,
        skills: [...previous.skills, skillToAdd],
      };
    });

    setSearchQuery('');
  };

  const handleSearchKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      addCustomSkill();
    }
  };

  const filteredCategories = categories
    .map((category) => ({
      ...category,
      skills: category.skills.filter((skill) =>
        normalizedQuery ? skill.toLowerCase().includes(normalizedQuery.toLowerCase()) : true,
      ),
    }))
    .filter((category) => category.skills.length > 0);

  const canAddCustomSkill =
    normalizedQuery.length > 0 && !matchingPresetSkill && !hasSelectedSkill(normalizedQuery);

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
          <h1 className="text-4xl font-bold mb-4">What are your core strengths?</h1>
          <p className="text-gray-400 text-lg">
            Select the skills you bring to the table. This helps us find matches with complementary abilities.
          </p>
        </div>

        <div className="relative flex gap-2">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
          <input
            type="text"
            placeholder="Search or add skills (e.g. Python, UX Design, Growth)"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            onKeyDown={handleSearchKeyDown}
            className="w-full bg-gray-900 border border-gray-800 rounded-xl pl-12 pr-4 py-4 text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
          <Button
            type="button"
            onClick={addCustomSkill}
            className="shrink-0 gap-2 bg-gray-800 hover:bg-gray-700"
          >
            <Plus className="w-4 h-4" />
            Add
          </Button>
        </div>

        {canAddCustomSkill && (
          <div className="text-sm text-blue-400">
            Press Enter to add "{normalizedQuery}" as a custom skill.
          </div>
        )}

        {selectedSkills.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {selectedSkills.map((skill) => (
              <button
                key={skill}
                onClick={() => toggleSkill(skill)}
                className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-full font-medium hover:bg-blue-700 transition-colors"
              >
                {skill}
                <X className="w-4 h-4" />
              </button>
            ))}
          </div>
        )}

        <div className="border-l-4 border-blue-600 pl-4">
          <h2 className="text-xl font-bold mb-6">Popular Categories</h2>

          <div className="space-y-6">
            {filteredCategories.map((category) => (
              <div key={category.name} className="bg-gray-900 border border-gray-800 rounded-xl p-6">
                <div className="flex items-center gap-3 mb-4">
                  <category.icon className="w-6 h-6 text-blue-500" />
                  <h3 className="text-lg font-bold">{category.name}</h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {category.skills.map((skill) => (
                    <button
                      key={skill}
                      onClick={() => toggleSkill(skill)}
                      className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                        hasSelectedSkill(skill)
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                      }`}
                    >
                      {skill}
                    </button>
                  ))}
                </div>
              </div>
            ))}

            {filteredCategories.length === 0 && (
              <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 text-gray-400">
                No preset skills found for "{normalizedQuery}". Add it as a custom skill with Enter.
              </div>
            )}
          </div>
        </div>

        <div className="bg-gradient-to-r from-blue-900/30 to-purple-900/30 border border-blue-800/50 rounded-xl p-6">
          <div className="flex gap-4">
            <div className="shrink-0">
              <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                <Info className="w-5 h-5" />
              </div>
            </div>
            <div>
              <h3 className="font-bold mb-2">Pro Tip</h3>
              <p className="text-gray-300">
                Selecting diverse skills from different categories can make you a more attractive "T-shaped" co-founder to potential partners.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between pt-8">
        <Link to="/onboarding/industry">
          <Button variant="outline" className="gap-2 bg-gray-900 border-gray-800 hover:bg-gray-800">
            <ArrowLeft className="w-4 h-4" />
            Back
          </Button>
        </Link>
        <Link to="/onboarding/experience">
          <Button className="gap-2 bg-blue-600 hover:bg-blue-700">
            Next Step
            <ArrowRight className="w-4 h-4" />
          </Button>
        </Link>
      </div>
    </div>
  );
}
