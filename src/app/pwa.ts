import { registerSW } from "virtual:pwa-register";
import { createUpdatePrompt } from "./updates";

// Only main.tsx imports this: the virtual module exists in Vite builds, not in unit tests.
export const updatePrompt = createUpdatePrompt(registerSW);
