import { Redirect } from 'expo-router';
import { useUserStore } from '@/src/store/useUserStore';

export default function Index(): React.JSX.Element {
  const onboardingComplete = useUserStore((s) => s.onboardingComplete);
  return <Redirect href={onboardingComplete ? '/(tabs)/' : '/onboarding/mode'} />;
}
