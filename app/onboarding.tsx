import { useRouter } from 'expo-router';
import { OnboardingScreen } from '../src/screens';

export default function Onboarding() {
  const router = useRouter();
  return <OnboardingScreen onFinish={() => router.replace('/')} />;
}
