import { createRouter, type RouterHistory } from "@solidjs/router";
import { Home } from "./screens/Home";
import { NotFound } from "./screens/NotFound";
import { Settings } from "./screens/Settings";
import { ProfileScreen } from "../features/profile/ProfileScreen";
import { SessionScreen } from "../features/session/SessionScreen";
import { SetupScreen } from "../features/profile/SetupScreen";
import { FoodScreen } from "../features/food/FoodScreen";
import { WeightScreen } from "../features/body/WeightScreen";

export function createAppRouter(history?: RouterHistory) {
  return createRouter({
    routes: [
      { path: "/", component: Home },
      { path: "/session", component: SessionScreen },
      { path: "/food", component: FoodScreen },
      { path: "/weight", component: WeightScreen },
      { path: "/profile", component: ProfileScreen },
      { path: "/settings", component: Settings },
      { path: "/setup", component: SetupScreen },
      { path: "*404", component: NotFound },
    ],
    history,
  });
}

export type AppRouter = ReturnType<typeof createAppRouter>;
