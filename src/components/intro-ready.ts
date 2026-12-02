// The home page's intro gate (IntroGate) holds its Enter button until the work
// the opening would otherwise do on its first frames is done: parts of the page
// register that work here as it starts, and the gate waits for all of it.
const tasks: Promise<unknown>[] = [];

/** Registers work the intro gate should wait for. Failures count as done. */
export function holdIntro(task: Promise<unknown>) {
  tasks.push(task.catch(() => undefined));
}

/** Resolves once everything registered so far (and anything registered while
 * waiting) is done. */
export async function introTasksDone() {
  let seen = 0;
  while (seen < tasks.length) {
    const batch = tasks.slice(seen);
    seen = tasks.length;
    await Promise.all(batch);
  }
}
