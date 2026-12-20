import { useNavigate } from "@solidjs/router";
import { OnboardingScreen } from "../onboarding/OnboardingScreen";

/** First run: step-by-step onboarding (change onboarding-flow). The one-page form is only for editing in Profile. */
export function SetupScreen() {
  const navigate = useNavigate();
  return <OnboardingScreen onDone={() => navigate("/", { replace: true })} />;
}
