import { render } from "@solidjs/web";
import "./styles.css";
import { startAnalytics } from "./analytics";
import { App } from "./App";
import { browserInstallEnv, createInstallPrompt } from "./install";
import { updatePrompt } from "./pwa";
import { createAppRouter } from "./router";
import { requestPersistentStorage } from "./storage";
import { applyPalette, applyTheme, readPalette, readTheme } from "./theme";
import { startSync } from "../data/syncRunner";

applyTheme(readTheme());
applyPalette(readPalette());
void requestPersistentStorage();
startSync();
startAnalytics();
const install = createInstallPrompt(browserInstallEnv());
render(() => <App Router={createAppRouter()} updates={updatePrompt} install={install} />, document.getElementById("root")!);
