// Types for the Cally calendar web components (daisyUI's calendar, rule 8), as used in Solid JSX.
import type { JSX } from "@solidjs/web";

type CallyDate = JSX.HTMLAttributes<HTMLElement> & {
  value?: string;
  today?: string;
  "first-day-of-week"?: string;
  "show-outside-days"?: boolean;
  locale?: string;
};

declare module "@solidjs/web/jsx-runtime" {
  namespace JSX {
    interface IntrinsicElements {
      "calendar-date": CallyDate;
      "calendar-month": JSX.HTMLAttributes<HTMLElement>;
    }
  }
}
