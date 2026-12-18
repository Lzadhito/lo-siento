import { useNavigate } from "@solidjs/router";
import { onSettled } from "solid-js";

/** Sends an old path to its new home, replacing the history entry. */
export function Redirect(props: { to: string }) {
  const navigate = useNavigate();
  onSettled(() => navigate(props.to, { replace: true }));
  return null;
}
