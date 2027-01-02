import type { Earned } from "./data";
import * as copy from "./copy";
import { Shield } from "./Shield";

/** A finished shield, whole, with its emblem (and the gold rim from the ninth). */
export function EarnedShield(props: { shield: Earned; width: number; small?: boolean }) {
  return (
    <Shield
      parts={props.shield.def.parts}
      painted={props.shield.def.parts.map(() => true)}
      emblem={props.shield.emblem}
      rim={props.shield.rim}
      small={props.small}
      width={props.width}
      label={`${copy.title(props.shield.n)}, ${props.shield.def.name}`}
    />
  );
}
