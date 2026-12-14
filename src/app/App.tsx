import { Show } from "solid-js";
import { Layout } from "./Layout";
import type { AppRouter } from "./router";
import { UpdateToast } from "./UpdateToast";
import type { UpdatePrompt } from "./updates";

export function App(props: { Router: AppRouter; updates?: UpdatePrompt }) {
  return (
    <>
      <props.Router>{(p) => <Layout>{p.children}</Layout>}</props.Router>
      <Show when={props.updates}>{(prompt) => <UpdateToast prompt={prompt()} />}</Show>
    </>
  );
}
