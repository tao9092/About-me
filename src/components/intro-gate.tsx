"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { introTasksDone } from "@/components/intro-ready";
import { holdShutterWarm, warmShutters } from "@/components/route-transition";
import { ambienceUnlocked, OPENING_MS, playOpening, prepareSound, setSoundEnabled, soundEnabled, subscribeSound } from "@/components/route-sfx";

const subscribeNothing = () => () => {};
// A slow phone or network still gets its Enter button after this long.
const MAX_LOADING_MS = 10000;

const pageLoaded = () =>
  new Promise<void>((resolve) => {
    if (document.readyState === "complete") resolve();
    else window.addEventListener("load", () => resolve(), { once: true });
  });

/** Holds the home hero's opening (fixes.css pauses it while the gate waits) until
 * the visitor enters, since browsers play sound only after a tap: the opening
 * and its score then start together. Coming back to the page once sound is
 * allowed, it opens at once. Skipped, like the opening, for reduced motion.
 *
 * While it shows it readies what the opening would otherwise make on its first
 * frames, which made a phone's first visit stutter: the fonts and images, the
 * opening's sound and its long reverb, and the star sky's layers
 * (intro-ready.ts). Enter appears once that is done, or after MAX_LOADING_MS.
 * Enter also waits for the shutters' shaders and sprites (warmShutters), which
 * would otherwise be built while the opening plays and take the GPU from it;
 * if Enter comes first (MAX_LOADING_MS), the rest pauses through the opening
 * (holdShutterWarm). */
export function IntroGate() {
  const [entered, setEntered] = useState(false);
  const [ready, setReady] = useState(false);
  const enterRef = useRef<HTMLButtonElement>(null);
  // Already allowed (the visitor came back here from another page): no need to wait.
  const unlocked = useSyncExternalStore(subscribeNothing, ambienceUnlocked, () => false);
  const sound = useSyncExternalStore(subscribeSound, soundEnabled, () => true);
  const waiting = !entered && !unlocked;

  useEffect(() => {
    if (!waiting || ready) return;
    let live = true;
    const open = () => {
      if (live) setReady(true);
    };
    // Reduced motion: the gate isn't shown and there's no opening to ready.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      open();
      return;
    }
    const cap = window.setTimeout(open, MAX_LOADING_MS);
    void (async () => {
      await pageLoaded();
      // Every part of the page has mounted and registered its work by now.
      await new Promise((resolve) => window.setTimeout(resolve, 0));
      await Promise.all([document.fonts?.ready, prepareSound(), warmShutters(true), introTasksDone()]);
    })()
      .catch(() => undefined)
      .then(open);
    return () => {
      live = false;
      window.clearTimeout(cap);
    };
  }, [waiting, ready]);

  useEffect(() => {
    if (ready && waiting) enterRef.current?.focus({ preventScroll: true });
  }, [ready, waiting]);

  function enter(withSound: boolean) {
    if (!ready) return;
    if (!withSound) setSoundEnabled(false);
    holdShutterWarm(OPENING_MS);
    playOpening();
    setEntered(true);
  }

  return (
    <div className="intro-gate" data-waiting={waiting || undefined} data-loading={!ready || undefined} aria-hidden={!waiting}>
      <p>Personal Achievement Hub</p>
      <button
        type="button"
        ref={enterRef}
        className="intro-gate-enter"
        onClick={() => enter(true)}
        tabIndex={waiting ? 0 : -1}
        aria-disabled={!ready}
        aria-label={ready ? "Enter" : "Loading"}
      >
        <span aria-hidden>Enter</span>
        <span className="intro-gate-loading" aria-hidden>
          Loading
        </span>
      </button>
      {sound && (
        <button type="button" className="intro-gate-quiet" onClick={() => enter(false)} tabIndex={waiting && ready ? 0 : -1}>
          Enter without sound
        </button>
      )}
    </div>
  );
}
