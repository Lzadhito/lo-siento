import { render } from "@solidjs/web";
import "./styles.css";
import { App } from "./App";
import { updatePrompt } from "./pwa";
import { createAppRouter } from "./router";
import { requestPersistentStorage } from "./storage";

void requestPersistentStorage();
render(() => <App Router={createAppRouter()} updates={updatePrompt} />, document.getElementById("root")!);
