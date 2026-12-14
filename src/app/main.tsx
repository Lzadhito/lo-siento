import { render } from "@solidjs/web";
import "./styles.css";
import { App } from "./App";
import { updatePrompt } from "./pwa";
import { createAppRouter } from "./router";
import { requestPersistentStorage } from "./storage";
import { startSync } from "../data/syncRunner";

void requestPersistentStorage();
startSync();
render(() => <App Router={createAppRouter()} updates={updatePrompt} />, document.getElementById("root")!);
