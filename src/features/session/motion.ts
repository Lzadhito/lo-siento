/**
 * FB-086: motion on the workout page. Every call here is decoration after the fact: the tap has already done its work,
 * nothing waits for these, and nothing they add to the page can catch a tap.
 */
const POP = "cubic-bezier(0.34, 1.56, 0.64, 1)";
const BITS = ["var(--color-primary)", "var(--color-secondary)", "var(--color-accent)", "var(--color-warning)"];

const moves = (el: Element | null | undefined): el is HTMLElement =>
  !!el?.animate && !globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/** A number that just changed: it comes in from below when it went up, from above when it went down. */
export function roll(el: Element | null | undefined, direction: 1 | -1): void {
  // The same steppers sit on Profile, which stays as it is.
  if (!moves(el) || !el.closest(".workout")) return;
  el.animate([{ transform: `translateY(${direction * 70}%)`, opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 130, easing: "ease-out" });
}

/** One beat, for the last seconds of a timer. */
export function beat(el: Element | null | undefined): void {
  if (moves(el)) el.animate([{ transform: "none" }, { transform: "scale(1.3)", offset: 0.4 }, { transform: "none" }], { duration: 420, easing: "ease-out" });
}

/** Lands like a rubber stamp. */
export function stamp(el: Element | null | undefined): void {
  if (moves(el)) el.animate([{ transform: "scale(1.9) rotate(-22deg)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 300, easing: POP });
}

/** The parts of a card rise in one after the other, the first time it comes into view. */
function rise(card: Element): void {
  const parts = card.querySelectorAll(".card-body > div > *");
  parts.forEach((el, i) => {
    if (i < 8 && moves(el))
      el.animate([{ transform: "translateY(16px) scale(0.97)", opacity: 0.2 }, { transform: "none", opacity: 1 }], { duration: 260, delay: i * 28, easing: POP, fill: "backwards" });
  });
}

/** Watches the cards: the first look makes them rise, and a card out of view rests its photo loop (`data-away`). */
export function watchCards(): { add: (card: Element) => void; stop: () => void } {
  if (!globalThis.IntersectionObserver) return { add: () => {}, stop: () => {} };
  const seen = new WeakSet<Element>();
  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      target.toggleAttribute("data-away", !isIntersecting);
      if (!isIntersecting || seen.has(target)) continue;
      seen.add(target);
      rise(target);
    }
  });
  return { add: (card) => observer.observe(card), stop: () => observer.disconnect() };
}

/** A bar that is gone already leaves a picture of itself sliding out. */
export function slideAway(bar: HTMLElement | undefined): void {
  if (!moves(bar)) return;
  const ghost = bar.cloneNode(true) as HTMLElement;
  for (const name of ["role", "aria-label", "aria-live"]) ghost.removeAttribute(name);
  ghost.setAttribute("aria-hidden", "true");
  ghost.inert = true;
  ghost.classList.remove("timer-bar");
  ghost.style.pointerEvents = "none";
  ghost.style.zIndex = "39"; // under a bar that takes its place
  ghost.querySelector(".timer-drain")?.remove();
  document.body.append(ghost);
  ghost.animate([{ transform: "none" }, { transform: "translateY(100%)" }], { duration: 180, easing: "ease-in", fill: "forwards" }).onfinish = () => ghost.remove();
}

export type Point = { x: number; y: number };
const middle = (el: Element): Point => {
  const b = el.getBoundingClientRect();
  return { x: b.left + b.width / 2, y: b.top + b.height / 2 };
};

function confetti({ x, y }: Point): void {
  const count = 10;
  for (let i = 0; i < count; i++) {
    const bit = document.createElement("i");
    bit.className = "workout-bit";
    bit.style.cssText = `left:${x - 5}px;top:${y - 5}px;background:${BITS[i % BITS.length]};border-radius:${i % 2 ? "50%" : "2px"}`;
    // Inside the page's theme, so the colors follow it.
    document.body.append(bit);
    const angle = (i / count) * 2 * Math.PI;
    const far = 46 + (i % 3) * 16;
    const [dx, dy] = [Math.cos(angle) * far, Math.sin(angle) * far - 20];
    bit.animate(
      [
        { transform: "none", opacity: 1 },
        { transform: `translate(${dx}px, ${dy}px) rotate(140deg)`, opacity: 1, offset: 0.6 },
        { transform: `translate(${dx * 1.1}px, ${dy + 34}px) rotate(220deg)`, opacity: 0 },
      ],
      { duration: 620, easing: "cubic-bezier(0.2, 0.7, 0.4, 1)" },
    ).onfinish = () => bit.remove();
  }
}

/** A section is done: its badge and its tab's ✓ stamp in, the avatar hops, and confetti flies from the finger. */
export function celebrateSection(card: Element | null, tab: Element | null | undefined, avatar: Element | undefined, finger: Point | null): void {
  if (!moves(card)) return;
  card.animate([{ transform: "none" }, { transform: "scale(1.018)", offset: 0.4 }, { transform: "none" }], { duration: 420, easing: "ease-out" });
  const badge = card.querySelector("[data-done-badge]");
  stamp(badge);
  stamp(tab);
  avatar?.animate([{ transform: "none" }, { transform: "translateY(-9px) rotate(8deg)" }, { transform: "none" }], { duration: 280, iterations: 2, easing: "ease-in-out" });
  const from = finger ?? (badge && middle(badge));
  if (from) confetti(from);
}
