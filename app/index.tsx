/**
 * Index — app entry route; redirects to onboarding or the main tabs
 * depending on whether onboarding has already been completed.
 */
import { Redirect } from 'expo-router';
import { useUserStore } from '@/src/store/useUserStore';

/** Routes new users into onboarding, returning users straight to the tabs. */
export default function Index(): React.JSX.Element {
  const onboardingComplete = useUserStore((s) => s.onboardingComplete);
  return <Redirect href={onboardingComplete ? '/(tabs)/' : '/onboarding/mode'} />;
}
