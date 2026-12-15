import { createRouter, type RouterHistory } from "@solidjs/router";
import { Home } from "./screens/Home";
import { NotFound } from "./screens/NotFound";
import { ProfileScreen } from "../features/profile/ProfileScreen";
import { SessionScreen } from "../features/session/SessionScreen";
import { SetupScreen } from "../features/profile/SetupScreen";
import { FoodScreen } from "../features/food/FoodScreen";
import { WeightScreen } from "../features/body/WeightScreen";
import { CatalogScreen } from "../features/food/CatalogScreen";
import { WartegScreen } from "../features/food/WartegScreen";
import { HomeMenuScreen } from "../features/food/HomeMenuScreen";
import { ProgressScreen } from "../features/progress/ProgressScreen";
import { PartnerScreen } from "../features/partner/PartnerScreen";

export function createAppRouter(history?: RouterHistory) {
  return createRouter({
    routes: [
      { path: "/", component: Home },
      { path: "/session", component: SessionScreen },
      { path: "/food", component: FoodScreen },
      { path: "/weight", component: WeightScreen },
      { path: "/food/browse", component: CatalogScreen },
      { path: "/food/warteg", component: WartegScreen },
      { path: "/food/home-menu", component: HomeMenuScreen },
      { path: "/progress", component: ProgressScreen },
      { path: "/partner", component: PartnerScreen },
      { path: "/profile", component: ProfileScreen },
      // Old link (and the sign-in return address) for settings, now part of the profile page.
      { path: "/settings", component: ProfileScreen },
      { path: "/setup", component: SetupScreen },
      { path: "*404", component: NotFound },
    ],
    history,
  });
}

export type AppRouter = ReturnType<typeof createAppRouter>;
