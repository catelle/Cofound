import { Link } from 'react-router';
import { Check, Info, ArrowLeft, ArrowRight } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Progress } from '../../components/ui/progress';
import { getProfileStepProgress } from './onboardingProgress';
import { useOnboardingProfile } from './OnboardingProfileContext';

const days = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
const timeSlots = ['MORNING', 'AFTERNOON', 'EVENING'];

export default function AvailabilityStep() {
  const { profile, setProfile } = useOnboardingProfile();

  const selected = profile.availabilitySlots;

  const { stepIndex, totalSteps, progressPercent } = getProfileStepProgress('availability');

  const toggleSlot = (day: string, slot: string) => {
    const key = `${day}-${slot}`;

    setProfile((previous) => {
      if (previous.availabilitySlots.includes(key)) {
        return {
          ...previous,
          availabilitySlots: previous.availabilitySlots.filter((selection) => selection !== key),
        };
      }

      return {
        ...previous,
        availabilitySlots: [...previous.availabilitySlots, key],
      };
    });
  };

  const isSelected = (day: string, slot: string) => selected.includes(`${day}-${slot}`);

  return (
    <div className="py-12 space-y-8">
      <div className="flex items-center justify-between">
        <div className="text-sm text-gray-400">Onboarding Status</div>
        <div className="text-sm text-gray-400">{progressPercent}%</div>
      </div>

      <div className="space-y-2">
        <div className="text-blue-500 font-medium text-sm">STEP {stepIndex} OF {totalSteps}</div>
        <h1 className="text-4xl font-bold">When are you available?</h1>
        <p className="text-gray-400 text-lg">
          Select your preferred time slots to match with potential co-founders in your timezone.
        </p>
      </div>

      <Progress value={progressPercent} className="h-1" />

      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8">
        <div className="grid grid-cols-8 gap-3">
          <div></div>
          {days.map((day) => (
            <div
              key={day}
              className={`text-center font-bold text-sm py-2 ${
                day === 'WED' ? 'text-blue-500' : 'text-gray-400'
              }`}
            >
              {day}
            </div>
          ))}

          {timeSlots.map((slot) => (
            <div key={slot} className="contents">
              <div className="text-gray-400 text-sm font-medium py-4 pr-4 text-right">{slot}</div>
              {days.map((day) => {
                const slotSelected = isSelected(day, slot);
                return (
                  <button
                    key={`${day}-${slot}`}
                    onClick={() => toggleSlot(day, slot)}
                    className={`aspect-square rounded-xl transition-all ${
                      slotSelected ? 'bg-blue-600 hover:bg-blue-700' : 'bg-gray-800 hover:bg-gray-700'
                    }`}
                  >
                    {slotSelected && <Check className="w-5 h-5 mx-auto" />}
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        <div className="mt-6 bg-gradient-to-r from-blue-900/30 to-transparent border border-blue-800/50 rounded-xl p-4">
          <div className="flex gap-3">
            <Info className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
            <p className="text-sm text-gray-300">
              Tip: Most successful co-founder pairings happen when both parties have at least 10 hours of overlapping availability per week.
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between pt-8">
        <Link to="/onboarding/experience">
          <Button variant="outline" className="gap-2 bg-gray-900 border-gray-800 hover:bg-gray-800">
            <ArrowLeft className="w-4 h-4" />
            Back
          </Button>
        </Link>
        <Link to="/onboarding/profile">
          <Button className="gap-2 bg-blue-600 hover:bg-blue-700">
            Next Step
            <ArrowRight className="w-4 h-4" />
          </Button>
        </Link>
      </div>

      <div className="flex items-center justify-center gap-6 text-sm text-gray-400 pt-8">
        <a href="#" className="hover:text-white">Privacy Policy</a>
        <a href="#" className="hover:text-white">Terms of Service</a>
        <a href="#" className="hover:text-white">Help Center</a>
      </div>
    </div>
  );
}
