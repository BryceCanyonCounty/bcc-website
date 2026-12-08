<template>
  <svg
    class="canyon"
    viewBox="0 0 1440 520"
    preserveAspectRatio="xMidYMax slice"
    aria-hidden="true"
    focusable="false"
  >
    <defs>
      <linearGradient id="cs-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#15100c" />
        <stop offset="0.45" stop-color="#2a1a14" />
        <stop offset="0.78" stop-color="#5a2a17" />
        <stop offset="1" stop-color="#9c4a22" />
      </linearGradient>
      <radialGradient id="cs-sun" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stop-color="#f6c77d" />
        <stop offset="0.65" stop-color="#e8a050" />
        <stop offset="1" stop-color="#d4743a" />
      </radialGradient>
      <radialGradient id="cs-glow" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stop-color="#e8a050" stop-opacity="0.45" />
        <stop offset="1" stop-color="#e8a050" stop-opacity="0" />
      </radialGradient>
    </defs>

    <rect width="1440" height="520" fill="url(#cs-sky)" />

    <g fill="#f4e9d3">
      <circle v-for="(s, i) in stars" :key="i" :cx="s.x" :cy="s.y" :r="s.r" :opacity="s.o" />
    </g>

    <circle cx="1060" cy="330" r="230" fill="url(#cs-glow)" />
    <circle cx="1060" cy="330" r="74" fill="url(#cs-sun)" />

    <path :d="ridges[0]" fill="#6e3119" />
    <path :d="ridges[1]" fill="#4a2214" />
    <path :d="ridges[2]" fill="#2c1610" />
    <path :d="ridges[3]" fill="#15100c" />
  </svg>
</template>

<script setup>
// Deterministic pseudo-random numbers so server and client render the same art.
function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const f = (n) => n.toFixed(1);

// A ridge of hoodoo clusters: sandstone fins that break up into tapering,
// banded spires, separated by stretches of eroded slope.
function hoodooRidge(seed, base, minH, maxH, density) {
  const r = rng(seed);
  const W = 1440;
  const ground = (x) => base + Math.sin(x / 140 + seed) * 6 + Math.sin(x / 47 + seed * 2) * 2.5;

  let d = `M0 520 L0 ${f(ground(0))}`;
  let x = 0;
  while (x < W) {
    // Slope between clusters.
    const gap = (40 + r() * 160) / density;
    for (let s = 1; s <= 3; s++) {
      const sx = x + (gap * s) / 3;
      d += ` L${f(sx)} ${f(ground(sx) - r() * 5)}`;
    }
    x += gap;
    if (x >= W) break;

    // One cluster.
    const n = 2 + Math.floor(r() * 5);
    const H = minH + r() * (maxH - minH);
    const finH = H * (0.22 + r() * 0.18);
    const g0 = ground(x);
    const finTop = g0 - finH;

    d += ` L${f(x + 6)} ${f(finTop + 4)}`;
    let sx = x + 6;
    for (let i = 0; i < n; i++) {
      const bell = Math.sin(((i + 0.5) / n) * Math.PI);
      const h = H * (0.55 + 0.45 * bell) * (0.85 + r() * 0.3);
      const w = 18 + r() * 26;
      const top = g0 - h;
      const topW = w * (0.38 + r() * 0.2);
      const inset = (w - topW) / 2;
      const band1 = finTop - (finTop - top) * (0.35 + r() * 0.15);
      const band2 = finTop - (finTop - top) * (0.68 + r() * 0.1);
      const notch = 2 + r() * 3;
      const capped = r() > 0.55;

      // Left edge, stepping in at each sandstone band.
      d += ` L${f(sx + inset * 0.35)} ${f(band1 + 3)}`;
      d += ` L${f(sx + inset * 0.35 + notch)} ${f(band1)}`;
      d += ` L${f(sx + inset * 0.7)} ${f(band2 + 2)}`;
      d += ` L${f(sx + inset * 0.7 + notch * 0.6)} ${f(band2)}`;
      if (capped) {
        // Narrow neck under a wider capstone.
        d += ` L${f(sx + inset + 2)} ${f(top + 10)}`;
        d += ` L${f(sx + inset - 3)} ${f(top + 6)}`;
        d += ` Q${f(sx + w / 2)} ${f(top - 5)} ${f(sx + w - inset + 3)} ${f(top + 6)}`;
        d += ` L${f(sx + w - inset - 2)} ${f(top + 10)}`;
      } else {
        d += ` L${f(sx + inset)} ${f(top + 6)}`;
        d += ` Q${f(sx + w / 2)} ${f(top - 4)} ${f(sx + w - inset)} ${f(top + 6)}`;
      }
      // Right edge, back down to the band.
      d += ` L${f(sx + w - inset * 0.7 - notch * 0.6)} ${f(band2)}`;
      d += ` L${f(sx + w - inset * 0.7)} ${f(band2 + 2)}`;
      d += ` L${f(sx + w - inset * 0.35 - notch)} ${f(band1)}`;
      d += ` L${f(sx + w - inset * 0.35)} ${f(band1 + 3)}`;

      // Saddle between spires, part-way down the fin.
      const saddle = i < n - 1 ? band1 + (finTop - band1) * (0.3 + r() * 0.6) : finTop;
      d += ` L${f(sx + w)} ${f(saddle)}`;
      sx += w - 2;
    }
    d += ` L${f(sx + 4)} ${f(finTop + 4)}`;
    d += ` L${f(sx + 10)} ${f(ground(sx + 10))}`;
    x = sx + 10;
  }
  d += ` L${W} ${f(ground(W))} L${W} 520 Z`;
  return d;
}

// Low mesa line for the far distance.
function mesa(seed, base, amp) {
  const r = rng(seed);
  let d = `M0 520 L0 ${base}`;
  let x = 0;
  let y = base;
  while (x < 1440) {
    const run = 40 + r() * 140;
    const flat = r() > 0.45;
    const ny = flat ? y : base - r() * amp;
    d += ` L${(x + 8).toFixed(1)} ${ny.toFixed(1)} L${(x + run).toFixed(1)} ${ny.toFixed(1)}`;
    x += run;
    y = ny;
  }
  d += ` L1440 520 Z`;
  return d;
}

const ridges = [
  mesa(7, 370, 60),
  hoodooRidge(21, 425, 50, 130, 1.4),
  hoodooRidge(57, 470, 70, 210, 0.9),
  hoodooRidge(93, 508, 25, 80, 0.8),
];

const stars = (() => {
  const r = rng(4242);
  return Array.from({ length: 70 }, () => ({
    x: +(r() * 1440).toFixed(1),
    y: +(r() * 240).toFixed(1),
    r: +(0.6 + r() * 1.3).toFixed(2),
    o: +(0.25 + r() * 0.6).toFixed(2),
  }));
})();
</script>

<style scoped>
.canyon {
  width: 100%;
  height: 100%;
}
</style>
