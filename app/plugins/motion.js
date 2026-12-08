// Page motion: `v-reveal` fades elements up as they scroll into view, and
// cards with `.card-hover` get a soft spotlight that follows the cursor.
// Both step aside for prefers-reduced-motion. Content is never hidden on the
// server, so the page reads fine before (or without) JavaScript.

export default defineNuxtPlugin((nuxtApp) => {
  let io = null;

  const reduced = () => import.meta.client && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const observer = () => {
    if (!io) {
      io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (!e.isIntersecting) continue;
            const el = e.target;
            io.unobserve(el);
            el.classList.add("is-in");
            // Hand the element back to its own transitions (e.g. card hover).
            const done = (ev) => {
              if (ev.target !== el || ev.propertyName !== "opacity") return;
              el.removeEventListener("transitionend", done);
              el.classList.remove("reveal", "is-in");
              el.style.removeProperty("--reveal-delay");
            };
            el.addEventListener("transitionend", done);
          }
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
      );
    }
    return io;
  };

  nuxtApp.vueApp.directive("reveal", {
    getSSRProps: () => ({}),
    mounted(el, binding) {
      if (reduced()) return;
      // Anything already on screen at load stays put; no flash of hiding.
      if (el.getBoundingClientRect().top < window.innerHeight * 0.92) return;
      el.style.setProperty("--reveal-delay", `${Number(binding.value) || 0}ms`);
      el.classList.add("reveal");
      observer().observe(el);
    },
    unmounted(el) {
      io?.unobserve(el);
    },
  });

  if (import.meta.client && !reduced() && window.matchMedia("(hover: hover)").matches) {
    let card = null;
    window.addEventListener(
      "pointermove",
      (e) => {
        const next = e.target instanceof Element ? e.target.closest(".card-hover") : null;
        if (card && card !== next) card.classList.remove("lit");
        card = next;
        if (!card) return;
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${e.clientX - r.left}px`);
        card.style.setProperty("--my", `${e.clientY - r.top}px`);
        card.classList.add("lit");
      },
      { passive: true }
    );
  }
});
