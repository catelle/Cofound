export const profileConfigurationStepOrder = [
  'industry',
  'skills',
  'experience',
  'availability',
  'profile',
] as const;

export type ProfileConfigurationStep = (typeof profileConfigurationStepOrder)[number];

export function getProfileStepProgress(step: ProfileConfigurationStep) {
  const totalSteps = profileConfigurationStepOrder.length;
  const stepIndex = profileConfigurationStepOrder.indexOf(step) + 1;
  const progressPercent = Math.round((stepIndex / totalSteps) * 100);

  return {
    stepIndex,
    totalSteps,
    progressPercent,
  };
}
