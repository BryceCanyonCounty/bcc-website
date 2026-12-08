// Start Google Analytics once the visitor interacts or the browser is idle,
// instead of during page load.
export default defineNuxtPlugin((nuxtApp) => {
  let started = false;
  const events = ["pointerdown", "keydown", "scroll", "touchstart"];

  const start = () => {
    if (started) return;
    started = true;
    events.forEach((e) => window.removeEventListener(e, start));
    nuxtApp.runWithContext(() => useGtag().initialize());
  };

  nuxtApp.hook("app:suspense:resolve", () => {
    events.forEach((e) => window.addEventListener(e, start, { once: true, passive: true }));
    const idle = window.requestIdleCallback || ((cb) => setTimeout(cb, 1));
    setTimeout(() => idle(start, { timeout: 4000 }), 3500);
  });
});
