import { createRouter, type RouterHistory } from "@solidjs/router";
import { Home } from "./screens/Home";
import { NotFound } from "./screens/NotFound";
import { ProfileScreen } from "../features/profile/ProfileScreen";
import { SettingsScreen } from "../features/profile/SettingsScreen";
import { SessionScreen } from "../features/session/SessionScreen";
import { SetupScreen } from "../features/profile/SetupScreen";
import { FoodScreen } from "../features/food/FoodScreen";
import { WeightScreen } from "../features/body/WeightScreen";
import { CatalogScreen } from "../features/food/CatalogScreen";
import { WartegScreen } from "../features/food/WartegScreen";
import { HomeMenuScreen } from "../features/food/HomeMenuScreen";
import { TodayScreen } from "../features/session/TodayScreen";
import { LoginScreen } from "../features/login/LoginScreen";
import { Redirect } from "./screens/Redirect";
import { FriendsScreen } from "../features/friends/FriendsScreen";
import { WorkoutScreen } from "../features/friends/WorkoutScreen";
import { RaceNewScreen } from "../features/friends/RaceNewScreen";
import { TrainScreen } from "../features/friends/TrainScreen";
import { WorkoutLogScreen } from "../features/session/WorkoutLogScreen";
import { RecapScreen } from "../features/session/RecapScreen";
import { LiftsScreen } from "../features/progress/LiftsScreen";
import { FriendProfileScreen } from "../features/friends/FriendProfileScreen";
import { LandingScreen } from "../features/landing/LandingScreen";
import { AchievementsScreen } from "../features/achievements/AchievementsScreen";
import { SkillScreen } from "../features/skill/SkillScreen";

export function createAppRouter(history?: RouterHistory) {
  return createRouter({
    routes: [
      { path: "/", component: Home },
      { path: "/session", component: SessionScreen },
      // FB-108: one finished workout, opened from the Home calendar.
      { path: "/log/:id", component: WorkoutLogScreen },
      // FB-109: that workout's finish screen, again.
      { path: "/log/:id/recap", component: RecapScreen },
      // FB-056: a walk is picked on Today; old links land there.
      { path: "/walk", component: () => <Redirect to="/today?do=walk" /> },
      { path: "/food", component: FoodScreen },
      { path: "/weight", component: WeightScreen },
      // FB-050: the weight lifted per exercise. /weight is body weight.
      { path: "/lifts", component: LiftsScreen },
      { path: "/food/browse", component: CatalogScreen },
      { path: "/food/warteg", component: WartegScreen },
      { path: "/food/home-menu", component: HomeMenuScreen },
      { path: "/today", component: TodayScreen },
      // FB-053: Progress lives on Profile; old links and installed shortcuts still land somewhere useful.
      { path: "/progress", component: () => <Redirect to="/profile" /> },
      { path: "/friends", component: FriendsScreen },
      { path: "/friends/train", component: TrainScreen },
      { path: "/friends/workout/:id", component: WorkoutScreen },
      { path: "/friends/race", component: RaceNewScreen },
      { path: "/friends/:id", component: FriendProfileScreen },
      // F42: the household partner page became Friends; old links and pushes land there.
      { path: "/partner", component: () => <Redirect to="/friends" /> },
      { path: "/achievements", component: AchievementsScreen },
      // FB-088: the real-life skill being trained.
      { path: "/quest", component: SkillScreen },
      { path: "/profile", component: ProfileScreen },
      { path: "/settings", component: SettingsScreen },
      { path: "/setup", component: SetupScreen },
      { path: "/welcome", component: LandingScreen },
      { path: "/login", component: LoginScreen },
      { path: "*404", component: NotFound },
    ],
    history,
  });
}

export type AppRouter = ReturnType<typeof createAppRouter>;
