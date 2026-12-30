/**
 * FB-086, FB-087: motion on the workout page, Friends and Food. Every call here is decoration after the fact: the tap has already done its work,
 * nothing waits for these, and nothing they add to the page can catch a tap.
 */
const POP = "cubic-bezier(0.34, 1.56, 0.64, 1)";
const BITS = ["var(--color-primary)", "var(--color-secondary)", "var(--color-accent)", "var(--color-warning)"];

export const moves = (el: Element | null | undefined): el is HTMLElement =>
  !!el?.animate && !globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/** A ref runs before its element is on the page, and an animation started then can stick on its first frame. */
function shown(el: Element | null | undefined, play: (el: HTMLElement) => void): void {
  if (!moves(el)) return;
  if (el.isConnected) play(el);
  else requestAnimationFrame(() => el.isConnected && play(el));
}

/** A number that just changed: it comes in from below when it went up, from above when it went down. */
export function roll(el: Element | null | undefined, direction: 1 | -1): void {
  // The same steppers sit on Profile, which stays as it is.
  if (!moves(el) || !el.closest(".workout, .moves")) return;
  el.animate([{ transform: `translateY(${direction * 70}%)`, opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 130, easing: "ease-out" });
}

/** One beat, for the last seconds of a timer. */
export function beat(el: Element | null | undefined): void {
  if (moves(el)) el.animate([{ transform: "none" }, { transform: "scale(1.3)", offset: 0.4 }, { transform: "none" }], { duration: 420, easing: "ease-out" });
}

/** Lands like a rubber stamp. */
export function stamp(el: Element | null | undefined): void {
  shown(el, (e) => e.animate([{ transform: "scale(1.9) rotate(-22deg)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 300, easing: POP }));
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
export const middle = (el: Element): Point => {
  const b = el.getBoundingClientRect();
  return { x: b.left + b.width / 2, y: b.top + b.height / 2 };
};

export function confetti({ x, y }: Point, count = 10): void {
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

/** Where a tap or a picture is on the screen. */
const flyer = (at: Point, text: string, className: string): HTMLElement => {
  const el = document.createElement("span");
  el.className = `motion-fly ${className}`;
  el.textContent = text;
  el.setAttribute("aria-hidden", "true");
  document.body.append(el);
  el.style.left = `${at.x - el.offsetWidth / 2}px`;
  el.style.top = `${at.y - el.offsetHeight / 2}px`;
  return el;
};

/** The friend's picture on a feed card. Looked up each time: a sync can redraw the card while the hand is in the air. */
const pictureOn = (card: string) => document.querySelector(`[data-card="${card}"] [data-who]`);

/** A hand leaves the button for the friend's picture, and the picture answers. */
function hand(from: Point, card: string, emoji: string, ms: number, frames: (dx: number, dy: number) => Keyframe[], land: (picture: Element) => void): void {
  const picture = pictureOn(card);
  if (!moves(picture)) return;
  const to = middle(picture);
  const el = flyer(to, emoji, "motion-hand");
  el.animate(frames(from.x - to.x, from.y - to.y), { duration: ms, easing: "ease-in-out" }).onfinish = () => el.remove();
  setTimeout(() => {
    const now = pictureOn(card);
    if (now) land(now);
  }, ms * 0.55);
}

export function highFiveHand(from: Point, card: string): void {
  const slap = "translate(16px, -6px) rotate(-14deg)";
  hand(
    from,
    card,
    "✋",
    520,
    (x, y) => [
      { transform: `translate(${x}px, ${y}px) scale(0.6)` },
      { transform: `${slap} scale(1.25)`, offset: 0.55 },
      { transform: `${slap} scale(1.1)`, offset: 0.75 },
      { transform: `${slap} scale(1.4)`, opacity: 0 },
    ],
    (picture) => {
      picture.animate([{ transform: "none" }, { transform: "translateY(-12px) rotate(7deg)" }, { transform: "none" }], { duration: 300, iterations: 2, easing: "ease-in-out" });
      confetti(middle(picture), 8);
    },
  );
}

/** Two jabs. The picture squashes and springs back; it never shakes. */
export function pokeHand(from: Point, card: string): void {
  const at = (x: number) => `translate(${x}px, 0) scaleX(-1)`;
  hand(
    from,
    card,
    "👉",
    900,
    (x, y) => [
      { transform: `translate(${x}px, ${y}px) scale(0.6) scaleX(-1)` },
      { transform: at(74), offset: 0.3 },
      { transform: at(40), offset: 0.5 },
      { transform: at(68), offset: 0.65 },
      { transform: at(40), offset: 0.8 },
      { transform: at(74), opacity: 0 },
    ],
    (picture) => {
      const squash = "translateX(-9px) scaleX(0.88)";
      picture.animate([{ transform: "none" }, { transform: squash, offset: 0.25 }, { transform: "none", offset: 0.5 }, { transform: squash, offset: 0.75 }, { transform: "none" }], { duration: 540, easing: "ease-out" });
    },
  );
}

/** A logged meal's name flies from the finger to the number it changes, or down to the list when that is off screen. */
export function sendMeal(from: Point, number: Element | undefined, name: string): void {
  if (!moves(number)) return;
  const box = number.getBoundingClientRect();
  const to = box.bottom > 40 ? middle(number) : { x: from.x, y: window.innerHeight - 40 };
  const el = flyer(from, name, "badge badge-lg badge-accent");
  const [dx, dy] = [to.x - from.x, to.y - from.y];
  el.animate(
    [{ transform: "none" }, { transform: `translate(${dx / 2}px, ${dy / 2 - 24}px) scale(1.08)`, offset: 0.5 }, { transform: `translate(${dx}px, ${dy}px) scale(0.3)`, opacity: 0 }],
    { duration: 420, easing: "cubic-bezier(0.4, 0, 0.5, 1)" },
  ).onfinish = () => el.remove();
}

/** Slides up into its place, after `height` pixels of something above it went away. */
export function closeGap(el: Element, height: number): void {
  shown(el, (e) => e.animate([{ transform: `translateY(${height}px)` }, { transform: "none" }], { duration: 200, easing: "ease-out" }));
}

/** A new entry drops into a list. */
export function dropIn(el: Element): void {
  shown(el, (e) => e.animate([{ transform: "translateY(16px) scale(0.97)", opacity: 0.2 }, { transform: "none", opacity: 1 }], { duration: 260, easing: POP }));
}

/** The page follows its tab: `way` is 1 when it comes from the right. */
export function slideFrom(el: Element | undefined, way: number): void {
  if (moves(el)) el.animate([{ transform: `translateX(${way * 28}px)`, opacity: 0.3 }, { transform: "none", opacity: 1 }], { duration: 200, easing: "ease-out" });
}

/** The colored pill moves from the old tab to the new one. The tabs are equally wide. */
export function slidePill(tab: HTMLElement | null | undefined, steps: number): void {
  if (!moves(tab)) return;
  tab.parentElement?.querySelectorAll(".motion-pill").forEach((old) => {
    old.parentElement?.classList.remove("motion-pilled");
    old.remove();
  });
  const pill = document.createElement("i");
  pill.className = "motion-pill";
  pill.setAttribute("aria-hidden", "true");
  tab.classList.add("motion-pilled");
  tab.append(pill);
  pill.animate([{ transform: `translateX(${-steps * tab.offsetWidth}px)` }, { transform: "none" }], { duration: 240, easing: "cubic-bezier(0.3, 1.2, 0.5, 1)" }).onfinish = () => {
    tab.classList.remove("motion-pilled");
    pill.remove();
  };
}

/**
 * Cards that rise the first time they come into view. Remembered by key, not by element, because a sync redraws them.
 * `ref(key)` goes on the card.
 */
export function riser(): { ref: (key: string) => (el: HTMLElement) => void; stop: () => void } {
  if (!globalThis.IntersectionObserver) return { ref: () => () => {}, stop: () => {} };
  const risen = new Set<string>();
  const keys = new WeakMap<Element, string>();
  const observer = new IntersectionObserver((entries) => {
    let i = 0;
    for (const { target, isIntersecting } of entries) {
      const key = keys.get(target);
      if (!isIntersecting || key === undefined) continue;
      observer.unobserve(target);
      if (risen.has(key)) continue;
      risen.add(key);
      if (moves(target))
        target.animate([{ transform: "translateY(16px) scale(0.97)", opacity: 0.2 }, { transform: "none", opacity: 1 }], { duration: 260, delay: Math.min(i++, 6) * 40, easing: POP, fill: "backwards" });
    }
  });
  return {
    ref: (key) => (el) => {
      keys.set(el, key);
      observer.observe(el);
    },
    stop: () => observer.disconnect(),
  };
}
