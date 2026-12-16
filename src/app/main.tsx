import { render } from "@solidjs/web";
import "./styles.css";
import { App } from "./App";
import { updatePrompt } from "./pwa";
import { createAppRouter } from "./router";
import { requestPersistentStorage } from "./storage";
import { applyTheme, readTheme } from "./theme";
import { startSync } from "../data/syncRunner";

applyTheme(readTheme());
void requestPersistentStorage();
startSync();
render(() => <App Router={createAppRouter()} updates={updatePrompt} />, document.getElementById("root")!);
