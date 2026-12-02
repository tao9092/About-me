// Phones only: the pages' endless ambient loops (the black hole's swirl, Saturn
// and its ring of certificates, the Projects boards, the stars, the rings...)
// move on a shared 30 Hz beat instead of every refresh of a 90 or 120 Hz
// screen. Each frame of those scenes costs a phone's GPU some 10 ms at its
// pixel density (blurs, masks and blends redrawn over a large area); at full
// rate a page at rest kept it two-thirds busy, so a page transition on top of
// it ran at half speed. The loops are slow (a card drifts half a pixel a beat),
// so the beat barely shows; all on the same beat, they share one redraw. Page
// transitions, scrolling and anything the visitor drags still run at full rate.
// Desktops are left as they are.

/** The length of a beat, ms. */
export const BEAT_MS = 1000 / 30;

/** Whether this is a phone, whose ambient loops keep the beat. */
export function pacedDevice() {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return window.matchMedia("(pointer: coarse)").matches && Math.min(window.screen.width, window.screen.height) < 600;
}

/** Whether the beat changed between two moments (ms on a clock with this
 * origin, e.g. performance.now() and performance.timeOrigin): the beat is laid
 * on absolute time, so a worker's loop keeps the same beat as the page's. */
export function beatOf(now: number, origin: number) {
  return Math.floor((origin + now) / BEAT_MS);
}

/** The nearest document-timeline time that falls on the beat. */
export function onBeat(time: number) {
  const origin = performance.timeOrigin;
  return Math.round((origin + time) / BEAT_MS) * BEAT_MS - origin;
}

/** Puts an endless animation on the beat: it moves in steps a beat long,
 * starting on one. Finite ones (entrances, a burst) are left alone. */
export function keepBeat(animation: Animation) {
  const effect = animation.effect;
  const timing = effect?.getComputedTiming();
  if (!effect || !timing || timing.iterations !== Infinity) return;
  const steps = Math.round(Number(timing.duration) / BEAT_MS);
  if (steps < 2) return;
  effect.updateTiming({ easing: `steps(${steps})` });
  void animation.ready.then(() => {
    if (animation.startTime !== null) animation.startTime = onBeat(Number(animation.startTime));
  }, () => {});
}

/** On a phone, puts every endless CSS animation on the page on the beat, now
 * and as they start. Returns the cleanup. */
export function keepPageOnBeat() {
  if (!pacedDevice() || typeof document.getAnimations !== "function") return () => {};
  const started = (event: AnimationEvent) => {
    const target = event.target as Element | null;
    for (const animation of target?.getAnimations?.() ?? []) {
      if ((animation as CSSAnimation).animationName === event.animationName) keepBeat(animation);
    }
  };
  document.addEventListener("animationstart", started, true);
  for (const animation of document.getAnimations()) if ("animationName" in animation) keepBeat(animation);
  return () => document.removeEventListener("animationstart", started, true);
}
