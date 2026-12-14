import { Layout } from "./Layout";
import type { AppRouter } from "./router";

export function App(props: { Router: AppRouter }) {
  return <props.Router>{(p) => <Layout>{p.children}</Layout>}</props.Router>;
}
