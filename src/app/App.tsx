import { Show } from "solid-js";
import { Layout } from "./Layout";
import type { AppRouter } from "./router";
import { InstallToast } from "./InstallToast";
import type { InstallPrompt } from "./install";
import { UpdateToast } from "./UpdateToast";
import type { UpdatePrompt } from "./updates";

export function App(props: { Router: AppRouter; updates?: UpdatePrompt; install?: InstallPrompt }) {
  return (
    <>
      <props.Router>{(p) => <Layout>{p.children}</Layout>}</props.Router>
      <Show when={props.updates}>{(prompt) => <UpdateToast prompt={prompt()} />}</Show>
      <Show when={props.install}>{(prompt) => <InstallToast prompt={prompt()} />}</Show>
    </>
  );
}
