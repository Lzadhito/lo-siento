import { Show } from "solid-js";
import { Layout } from "./Layout";
import type { AppRouter } from "./router";
import type { InstallPrompt } from "./install";
import { UpdateToast } from "./UpdateToast";
import type { UpdatePrompt } from "./updates";

export function App(props: { Router: AppRouter; updates?: UpdatePrompt; install?: InstallPrompt }) {
  return (
    <>
      <props.Router>{(p) => <Layout install={props.install}>{p.children}</Layout>}</props.Router>
      <Show when={props.updates}>{(prompt) => <UpdateToast prompt={prompt()} />}</Show>
    </>
  );
}
