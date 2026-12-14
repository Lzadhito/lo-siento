import { createRouter, type RouterHistory } from "@solidjs/router";
import { Home } from "./screens/Home";
import { NotFound } from "./screens/NotFound";
import { Settings } from "./screens/Settings";
import { ProfileScreen } from "../features/profile/ProfileScreen";
import { SetupScreen } from "../features/profile/SetupScreen";

export function createAppRouter(history?: RouterHistory) {
  return createRouter({
    routes: [
      { path: "/", component: Home },
      { path: "/profile", component: ProfileScreen },
      { path: "/settings", component: Settings },
      { path: "/setup", component: SetupScreen },
      { path: "*404", component: NotFound },
    ],
    history,
  });
}

export type AppRouter = ReturnType<typeof createAppRouter>;
