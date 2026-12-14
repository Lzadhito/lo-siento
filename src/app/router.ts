import { createRouter, type RouterHistory } from "@solidjs/router";
import { Home } from "./screens/Home";
import { NotFound } from "./screens/NotFound";
import { Profile } from "./screens/Profile";
import { Settings } from "./screens/Settings";
import { Setup } from "./screens/Setup";

export function createAppRouter(history?: RouterHistory) {
  return createRouter({
    routes: [
      { path: "/", component: Home },
      { path: "/profile", component: Profile },
      { path: "/settings", component: Settings },
      { path: "/setup", component: Setup },
      { path: "*404", component: NotFound },
    ],
    history,
  });
}

export type AppRouter = ReturnType<typeof createAppRouter>;
