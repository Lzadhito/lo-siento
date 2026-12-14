import { render } from "@solidjs/web";
import "./styles.css";
import { App } from "./App";
import { createAppRouter } from "./router";

render(() => <App Router={createAppRouter()} />, document.getElementById("root")!);
