/** OnboardingLayout — stack navigator for the onboarding flow (mode select → ready); no headers shown. */

import { Stack } from 'expo-router';

/** Wraps onboarding screens (mode, ready) in a headerless stack. */
export default function OnboardingLayout(): React.JSX.Element {
  return <Stack screenOptions={{ headerShown: false }} />;
}
