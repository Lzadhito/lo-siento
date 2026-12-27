import { useNavigate } from "@solidjs/router";
import { syncNow } from "../../data/syncRunner";
import { OnboardingScreen } from "../onboarding/OnboardingScreen";

/** First run: one-page onboarding (change one-page-onboarding). ProfileForm is only for editing in Profile. */
export function SetupScreen() {
  const navigate = useNavigate();
  const done = () => {
    navigate("/", { replace: true });
    // Already signed in (a brand new account): link and back up the new profile right away.
    void syncNow();
  };
  return <OnboardingScreen onDone={done} />;
}
