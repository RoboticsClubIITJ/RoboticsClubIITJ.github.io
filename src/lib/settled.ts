/** Set by the home page while its robot is still loading, so that nothing else competes with it. */
let hero: Promise<unknown> = Promise.resolve();
export const holdFor = (busy: Promise<unknown>) => { hero = busy; };

/**
 * Runs `fn` once the page has loaded, the home robot (if there is one) has arrived, and the browser
 * has a quiet moment. Work the visitor cannot see yet waits here. Returns a function that cancels it.
 */
export function whenSettled(fn: () => void) {
  let off = false;
  const loaded = new Promise<void>((go) => (document.readyState === 'complete' ? go() : window.addEventListener('load', () => go(), { once: true })));
  const limit = new Promise((go) => setTimeout(go, 12000));
  // The short delay lets every component on the page mount, including the one that calls holdFor.
  loaded.then(() => new Promise((go) => setTimeout(go, 300))).then(() => Promise.race([hero, limit])).then(() => {
    if (off) return;
    if ('requestIdleCallback' in window) requestIdleCallback(() => off || fn(), { timeout: 1500 });
    else setTimeout(() => off || fn(), 200);
  });
  return () => { off = true; };
}
