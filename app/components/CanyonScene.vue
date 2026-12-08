<template>
  <div ref="root" class="canyon" aria-hidden="true">
    <!-- Shared paint servers; every layer below references these. -->
    <svg class="defs" width="0" height="0" focusable="false">
      <defs>
        <linearGradient id="cs-sky" x1="0" y1="0" x2="0" y2="1">
          <stop class="s0" offset="0" />
          <stop class="s1" offset="0.3" />
          <stop class="s2" offset="0.55" />
          <stop class="s3" offset="0.72" />
          <stop class="s4" offset="0.84" />
        </linearGradient>
        <radialGradient id="cs-sun" cx="0.5" cy="0.42" r="0.58">
          <stop offset="0" stop-color="#fffbea" />
          <stop offset="0.55" stop-color="#ffe2a4" />
          <stop offset="1" stop-color="#f6b45e" />
        </radialGradient>
        <radialGradient id="cs-sunglow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stop-color="#ffd38a" stop-opacity="0.75" />
          <stop offset="0.4" stop-color="#f6a85a" stop-opacity="0.22" />
          <stop offset="1" stop-color="#f6a85a" stop-opacity="0" />
        </radialGradient>
        <radialGradient id="cs-moonglow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stop-color="#cdd8f2" stop-opacity="0.32" />
          <stop offset="0.45" stop-color="#9fb0d8" stop-opacity="0.08" />
          <stop offset="1" stop-color="#9fb0d8" stop-opacity="0" />
        </radialGradient>
        <linearGradient id="cs-l0" gradientUnits="userSpaceOnUse" x1="0" y1="320" x2="0" y2="470">
          <stop class="l0a" offset="0" />
          <stop class="l0b" offset="1" />
        </linearGradient>
        <linearGradient id="cs-l1" gradientUnits="userSpaceOnUse" x1="0" y1="380" x2="0" y2="480">
          <stop class="l1a" offset="0" />
          <stop class="l1b" offset="1" />
        </linearGradient>
        <linearGradient id="cs-l2" gradientUnits="userSpaceOnUse" x1="0" y1="330" x2="0" y2="520">
          <stop class="l2a" offset="0" />
          <stop class="l2b" offset="0.5" />
          <stop class="l2c" offset="1" />
        </linearGradient>
        <linearGradient id="cs-l3" gradientUnits="userSpaceOnUse" x1="0" y1="480" x2="0" y2="590">
          <stop class="l3a" offset="0" />
          <stop class="l3b" offset="1" />
        </linearGradient>
        <linearGradient id="cs-haze" x1="0" y1="0" x2="0" y2="1">
          <stop class="h0" offset="0" />
          <stop class="h1" offset="1" />
        </linearGradient>
        <linearGradient id="cs-shoot" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="-90" y2="-26">
          <stop offset="0" stop-color="#fff6e2" />
          <stop offset="1" stop-color="#fff6e2" stop-opacity="0" />
        </linearGradient>
        <filter id="cs-soft" x="-10%" y="-20%" width="120%" height="140%">
          <feGaussianBlur stdDeviation="1.6" />
        </filter>
      </defs>
    </svg>

    <svg class="layer" :viewBox="VB" preserveAspectRatio="xMidYMax slice">
      <rect width="1600" height="600" fill="url(#cs-sky)" />
    </svg>

    <!-- Night: three star groups that twinkle as layers, a shooting star, the moon -->
    <div class="layer night-only" data-depth="0.05">
      <svg v-for="(group, k) in stars" :key="k" class="layer twinkle" :class="`t${k}`" :viewBox="VB" preserveAspectRatio="xMidYMax slice">
        <circle v-for="(s, i) in group" :key="i" :cx="s.x" :cy="s.y" :r="s.r" :opacity="s.o" />
      </svg>
      <svg class="layer" :viewBox="VB" preserveAspectRatio="xMidYMax slice">
        <g class="shoot"><path d="M0 0 L-90 -26" stroke="url(#cs-shoot)" stroke-width="1.6" stroke-linecap="round" /></g>
      </svg>
    </div>
    <div class="layer night-only" data-depth="0.08">
      <svg class="layer breathe" :viewBox="VB" preserveAspectRatio="xMidYMax slice">
        <circle :cx="MOON.x" :cy="MOON.y" r="230" fill="url(#cs-moonglow)" />
      </svg>
      <svg class="layer arrive" :viewBox="VB" preserveAspectRatio="xMidYMax slice">
        <circle :cx="MOON.x" :cy="MOON.y" r="34" fill="#efe7d4" />
        <circle :cx="MOON.x - 10" :cy="MOON.y - 8" r="7" fill="#ddd2b9" />
        <circle :cx="MOON.x + 9" :cy="MOON.y + 6" r="10" fill="#e2d8c1" />
        <circle :cx="MOON.x - 4" :cy="MOON.y + 16" r="4.5" fill="#ddd2b9" />
      </svg>
    </div>

    <!-- Day: the sun low over the buttes, and slow clouds -->
    <div class="layer day-only" data-depth="0.08">
      <svg class="layer breathe" :viewBox="VB" preserveAspectRatio="xMidYMax slice">
        <circle :cx="SUN.x" :cy="SUN.y" r="430" fill="url(#cs-sunglow)" />
      </svg>
      <svg class="layer arrive" :viewBox="VB" preserveAspectRatio="xMidYMax slice">
        <circle :cx="SUN.x" :cy="SUN.y" r="64" fill="url(#cs-sun)" />
      </svg>
    </div>
    <div class="layer day-only" data-depth="0.04">
      <svg class="layer drift" :viewBox="VB" preserveAspectRatio="xMidYMax slice">
        <g class="clouds" filter="url(#cs-soft)">
          <path v-for="(d, i) in clouds" :key="i" :d="d" />
        </g>
      </svg>
    </div>

    <div class="layer" data-depth="0.12">
      <svg class="layer rise" style="--i: 0" :viewBox="VB" preserveAspectRatio="xMidYMax slice">
        <path :d="layers.range" fill="url(#cs-l0)" />
      </svg>
    </div>

    <div class="layer" data-depth="0.24">
      <svg class="layer rise" style="--i: 1" :viewBox="VB" preserveAspectRatio="xMidYMax slice">
        <rect y="300" width="1600" height="300" fill="url(#cs-haze)" />
        <path :d="layers.far" fill="url(#cs-l1)" />
      </svg>
    </div>

    <!-- Feather's flock: a few wing beats, then a glide -->
    <svg class="layer day-only" :viewBox="VB" preserveAspectRatio="xMidYMax slice">
      <g class="birds">
        <g v-for="(b, i) in birds" :key="i" class="bird" :style="b">
          <g>
            <path class="wing" :d="WING" />
            <g transform="scale(-1 1)"><path class="wing" :d="WING" /></g>
          </g>
          <path :d="BODY" />
        </g>
      </g>
    </svg>

    <div class="layer" data-depth="0.42">
      <svg class="layer rise" style="--i: 2" :viewBox="VB" preserveAspectRatio="xMidYMax slice">
        <rect y="380" width="1600" height="220" fill="url(#cs-haze)" opacity="0.6" />
        <path :d="layers.buttes" fill="url(#cs-l2)" />
      </svg>
    </div>

    <!-- Dust in the sunlight by day, fireflies by night -->
    <svg class="layer motes" :viewBox="VB" preserveAspectRatio="xMidYMax slice">
      <circle
        v-for="(m, i) in motes"
        :key="i"
        :cx="m.x"
        :cy="m.y"
        :r="m.r"
        :style="{ '--d': `${m.d}s`, '--delay': `${m.delay}s`, '--dx': `${m.dx}px` }"
      />
    </svg>

    <div class="layer" data-depth="0.66">
      <svg class="layer rise" style="--i: 3" :viewBox="VB" preserveAspectRatio="xMidYMax slice">
        <path :d="layers.hills" fill="url(#cs-l3)" />
      </svg>
      <!-- A tumbleweed that never stops -->
      <svg class="layer day-only" :viewBox="VB" preserveAspectRatio="xMidYMax slice">
        <g class="tumble">
          <g class="roll">
            <g class="spin">
              <circle r="11" />
              <path d="M-9 -4 C-3 -12 6 -10 9 -3 M-10 3 C-2 -3 6 1 10 4 M-6 8 C-4 0 3 -4 7 -8 M-3 -10 C2 -4 2 4 -2 10 M4 9 C1 3 -6 1 -9 -6" />
            </g>
          </g>
        </g>
      </svg>
    </div>

    <div class="layer" data-depth="0.95">
      <svg class="layer rise" style="--i: 4" :viewBox="VB" preserveAspectRatio="xMidYMax slice">
        <path :d="layers.ground" class="ground" />
      </svg>
    </div>
  </div>
</template>

<script setup>
// Performance: every piece that moves sits in its own HTML layer, and motion
// is transform/opacity on those layers, so the compositor does the work and
// the SVG art is painted once rather than on every frame.
//
// Original, procedurally drawn desert: a distant range, mesas, buttes and
// juniper hills, by day (light theme) or by night (dark theme). Paths come from
// fixed seeds, so the server and browser render identical art. Layers drift
// with the pointer and scroll.

const W = 1600;
const BOTTOM = 900; // past the viewBox, so parallax never shows a gap
const SUN = { x: 1250, y: 376 };
const MOON = { x: 1236, y: 118 };
const VB = "0 0 1600 600";

const birds = [
  { "--y": "262px", "--s": 1, "--delay": "-30s", "--f": "0s" },
  { "--y": "252px", "--s": 0.82, "--delay": "-32.2s", "--f": "-0.45s" },
  { "--y": "274px", "--s": 0.7, "--delay": "-33.6s", "--f": "-0.9s" },
];

// The same little birds as the Feather site.
const WING = "M0 0C1.8-1.7 3.4-2.9 5.2-3C7.6-3.1 9.9-2 12.6-.4C9.8-1.1 7.5-1.4 5.6-1.2C3.8-1 2.1 0 .9 1.2Z";
const BODY = "M-1.6 .2C-1.4-.9 1.4-.9 1.6 .2C1.2 1.3-1.2 1.3-1.6 .2Z";

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const n = (v) => Math.round(v * 10) / 10;

// Catmull-Rom spline through points, as cubic Béziers. Lower k keeps corners
// firmer (cliff edges); k = 1 gives soft, rolling lines.
function smooth(pts, k = 1) {
  let d = `M${n(pts[0][0])} ${n(pts[0][1])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] || p2;
    const c1x = p1[0] + ((p2[0] - p0[0]) / 6) * k;
    const c1y = p1[1] + ((p2[1] - p0[1]) / 6) * k;
    const c2x = p2[0] - ((p3[0] - p1[0]) / 6) * k;
    const c2y = p2[1] - ((p3[1] - p1[1]) / 6) * k;
    d += ` C${n(c1x)} ${n(c1y)} ${n(c2x)} ${n(c2y)} ${n(p2[0])} ${n(p2[1])}`;
  }
  return d;
}

function closeDown(d) {
  return `${d} L${W + 60} ${BOTTOM} L-60 ${BOTTOM} Z`;
}

// Soft mountain range.
function range(seed, base, amp) {
  const r = rng(seed);
  const pts = [];
  for (let x = -60; x <= W + 60; x += 80) {
    const y = base - amp * (0.45 + 0.35 * Math.sin(x / 260 + 1.3) + 0.2 * Math.sin(x / 97 + r() * 2)) + (r() - 0.5) * 10;
    pts.push([x, y]);
  }
  return closeDown(smooth(pts));
}

// A flat-topped butte: talus skirt, steep cliff, long table top.
function butte(r, cx, base, topW, h) {
  const skirt = h * (0.9 + r() * 0.5);
  const half = topW / 2;
  const talus = h * (0.32 + r() * 0.1);
  const tilt = (r() - 0.5) * 6;
  const pts = [
    [cx - half - skirt, base + 2],
    [cx - half - skirt * 0.55, base - talus * 0.45],
    [cx - half - skirt * 0.18, base - talus],
    [cx - half - 2, base - h * 0.62],
    [cx - half + 2, base - h + 6],
    [cx - half + 12, base - h + tilt * 0.5],
    [cx - half * 0.3, base - h - 1.5 + (r() - 0.5) * 3],
    [cx + half * 0.35, base - h + (r() - 0.5) * 3],
    [cx + half - 12, base - h - tilt * 0.5],
    [cx + half - 2, base - h + 7],
    [cx + half + 2, base - h * 0.6],
    [cx + half + skirt * 0.2, base - talus * 0.95],
    [cx + half + skirt * 0.6, base - talus * 0.4],
    [cx + half + skirt, base + 2],
  ];
  return `${smooth(pts, 0.55)} Z`;
}

// A line of mesas with a soft desert floor between them.
function mesas(seed, base, list) {
  const r = rng(seed);
  const floor = [];
  for (let x = -60; x <= W + 60; x += 120) floor.push([x, base + Math.sin(x / 310) * 5 + (r() - 0.5) * 6]);
  let d = closeDown(smooth(floor));
  for (const [cx, topW, h] of list) d += butte(r, cx, base + 4, topW, h);
  return d;
}

function juniper(r, cx, gy, size) {
  let d = ` M${n(cx - 1.6)} ${n(gy + 2)} L${n(cx - 1.1)} ${n(gy - size * 0.55)} L${n(cx + 1.1)} ${n(gy - size * 0.55)} L${n(cx + 1.6)} ${n(gy + 2)} Z`;
  const blobs = 5 + Math.floor(r() * 3);
  for (let i = 0; i < blobs; i++) {
    const a = (i / blobs) * Math.PI * 2 + r();
    const br = size * (0.3 + r() * 0.16);
    const bx = cx + Math.cos(a) * size * 0.34;
    const by = gy - size * 0.92 + Math.sin(a) * size * 0.26;
    d += ` M${n(bx - br)} ${n(by)} a${n(br)} ${n(br)} 0 1 0 ${n(br * 2)} 0 a${n(br)} ${n(br)} 0 1 0 ${n(-br * 2)} 0`;
  }
  return d;
}

// Low rolling hills dotted with juniper.
function hills(seed) {
  const r = rng(seed);
  const pts = [];
  const yAt = (x) => 508 + Math.sin(x / 210 + 0.8) * 12 + Math.sin(x / 83) * 4;
  for (let x = -60; x <= W + 60; x += 60) pts.push([x, yAt(x) + (r() - 0.5) * 3]);
  let d = closeDown(smooth(pts));
  for (let i = 0; i < 26; i++) {
    const x = r() * W;
    d += juniper(r, x, yAt(x) + 3, 7 + r() * 9);
  }
  return d;
}

// Foreground: higher at the edges to frame the scene, low through the middle.
function foreground(seed) {
  const r = rng(seed);
  const yAt = (x) => 584 - Math.pow(Math.abs(x - 760) / 840, 2.4) * 70;
  const pts = [];
  for (let x = -60; x <= W + 60; x += 80) pts.push([x, yAt(x) + (r() - 0.5) * 6]);
  let d = closeDown(smooth(pts));
  for (const [x, s] of [[40, 46], [104, 30], [176, 18], [300, 16], [1180, 15], [1300, 22], [1420, 42], [1490, 30], [1560, 24]]) {
    d += juniper(r, x, yAt(x) + 4, s);
  }
  // Low sagebrush mounds.
  for (const [x, w] of [[240, 26], [470, 18], [980, 22], [1250, 30]]) {
    const y = yAt(x) + 3;
    d += ` ${smooth([[x - w / 2, y + 2], [x - w * 0.25, y - w * 0.28], [x + w * 0.2, y - w * 0.3], [x + w / 2, y + 2]])} Z`;
  }
  return d;
}

const layers = {
  range: range(5, 400, 90),
  far: mesas(19, 452, [
    [120, 260, 52],
    [560, 180, 40],
    [930, 320, 62],
    [1520, 220, 48],
  ]),
  buttes: mesas(37, 492, [
    [230, 150, 120],
    [720, 90, 72],
    [1080, 200, 150],
    [1560, 120, 96],
  ]),
  hills: hills(53),
  ground: foreground(71),
};

const stars = (() => {
  const r = rng(4242);
  const all = Array.from({ length: 90 }, () => ({
    x: n(r() * W),
    y: n(Math.pow(r(), 1.6) * 300),
    r: n(0.5 + r() * 1.2),
    o: n(0.35 + r() * 0.65),
  }));
  // Three groups, each twinkling as a whole: the GPU fades a layer instead
  // of the browser repainting ninety stars every frame.
  return [0, 1, 2].map((k) => all.filter((_, i) => i % 3 === k));
})();

const motes = (() => {
  const r = rng(777);
  return Array.from({ length: 16 }, () => ({
    x: n(200 + r() * 1350),
    y: n(420 + r() * 120),
    r: n(0.9 + r() * 1.4),
    d: n(9 + r() * 9),
    delay: n(-r() * 18),
    dx: n((r() - 0.5) * 80),
  }));
})();

// Soft clouds: a rounded base with a few puffs on top. Every piece winds the
// same way, so overlaps fill instead of cutting holes.
function cloud(r, x, y, w) {
  const hb = w * 0.075;
  const l = x - w / 2 + hb;
  const rt = x + w / 2 - hb;
  let d = `M${n(l)} ${n(y - 2 * hb)} H${n(rt)} a${n(hb)} ${n(hb)} 0 0 1 0 ${n(2 * hb)} H${n(l)} a${n(hb)} ${n(hb)} 0 0 1 0 ${n(-2 * hb)} Z`;
  // A rounded crown: small puffs at the ends, a big one off-centre.
  const profile = [0.5, 0.82, 1, 0.66];
  profile.forEach((h, i) => {
    const t = (i + 0.5) / profile.length;
    const pr = w * (0.17 + r() * 0.03) * h;
    const px = x - w * 0.34 + w * 0.68 * t;
    d += ` M${n(px - pr)} ${n(y - hb)} a${n(pr)} ${n(pr)} 0 0 1 ${n(pr * 2)} 0 Z`;
  });
  return d;
}

const clouds = (() => {
  const r = rng(909);
  return [
    { x: 300, y: 150, w: 170 },
    { x: 900, y: 128, w: 220 },
    { x: 1400, y: 200, w: 140 },
    { x: 640, y: 236, w: 110 },
  ].map((c) => cloud(r, c.x, c.y, c.w));
})();

// Parallax: layers drift with the pointer and scroll, eased every frame.
const root = ref(null);
let raf = 0;
let cleanup = () => {};

onMounted(() => {
  const el = root.value;
  if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const list = [...el.querySelectorAll(".layer[data-depth]")].map((g) => ({ g, d: +g.dataset.depth }));
  let px = 0;
  let tx = 0;
  let visible = true;

  const frame = () => {
    raf = 0;
    tx += (px - tx) * 0.07;
    const sy = Math.min(window.scrollY, 1000);
    for (const { g, d } of list) {
      g.style.transform = `translate3d(${(tx * d * 22).toFixed(2)}px, ${(sy * d * 0.38).toFixed(2)}px, 0)`;
    }
    if (Math.abs(px - tx) > 0.001) queue();
  };
  const queue = () => {
    if (!raf && visible) raf = requestAnimationFrame(frame);
  };
  const onMove = (e) => {
    px = e.clientX / window.innerWidth - 0.5;
    queue();
  };
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) queue();
  });
  io.observe(el);
  window.addEventListener("scroll", queue, { passive: true });
  window.addEventListener("pointermove", onMove, { passive: true });
  queue();
  cleanup = () => {
    io.disconnect();
    window.removeEventListener("scroll", queue);
    window.removeEventListener("pointermove", onMove);
  };
});

onBeforeUnmount(() => {
  cancelAnimationFrame(raf);
  cleanup();
});
</script>

<style>
/* Scene palettes. Night is the default (dark theme); day follows html.light.
   Colours live in variables so the theme switch cross-fades them. */
.canyon {
  --s0: #04060d;
  --s1: #0a1121;
  --s2: #18203b;
  --s3: #33304e;
  --s4: #54394a;
  --l0a: #3b4364;
  --l0b: #2e3452;
  --l1a: #30364f;
  --l1b: #23283d;
  --l2a: #2c3149;
  --l2b: #1e2234;
  --l2c: #13151f;
  --l3a: #11131b;
  --l3b: #0b0c11;
  --h0: rgba(84, 70, 110, 0);
  --h1: rgba(84, 70, 110, 0.32);
  --ground: #0f0c0b;
  --mote: #e4f59a;
  --cloud: #fff8ec;
  --bird: #2a1d18;
  --tumble: #8a5a32;
}

html.light .canyon {
  --s0: #5a93b0;
  --s1: #93bdca;
  --s2: #dcd9c0;
  --s3: #f3c993;
  --s4: #f1a765;
  --l0a: #dfae8a;
  --l0b: #cf9672;
  --l1a: #d48a5c;
  --l1b: #b66e45;
  --l2a: #cc6a33;
  --l2b: #a04b26;
  --l2c: #70321b;
  --l3a: #6e3c23;
  --l3b: #4b2617;
  --h0: rgba(248, 214, 168, 0);
  --h1: rgba(248, 214, 168, 0.5);
  --ground: #3a2016;
  --mote: #fff0c8;
}

.canyon .s0 { stop-color: var(--s0); }
.canyon .s1 { stop-color: var(--s1); }
.canyon .s2 { stop-color: var(--s2); }
.canyon .s3 { stop-color: var(--s3); }
.canyon .s4 { stop-color: var(--s4); }
.canyon .l0a { stop-color: var(--l0a); }
.canyon .l0b { stop-color: var(--l0b); }
.canyon .l1a { stop-color: var(--l1a); }
.canyon .l1b { stop-color: var(--l1b); }
.canyon .l2a { stop-color: var(--l2a); }
.canyon .l2b { stop-color: var(--l2b); }
.canyon .l2c { stop-color: var(--l2c); }
.canyon .l3a { stop-color: var(--l3a); }
.canyon .l3b { stop-color: var(--l3b); }
.canyon .h0 { stop-color: var(--h0); }
.canyon .h1 { stop-color: var(--h1); }

/* Day and night pieces cross-fade. Hidden ones stop painting and pause. */
.canyon .day-only,
.canyon .night-only {
  transition: opacity 1s ease, visibility 0s linear 1s;
}

.canyon .day-only,
html.light .canyon .night-only {
  opacity: 0;
  visibility: hidden;
}

html.light .canyon .day-only {
  opacity: 1;
  visibility: visible;
  transition: opacity 1s ease;
}

.canyon .day-only *,
html.light .canyon .night-only,
html.light .canyon .night-only * {
  animation-play-state: paused;
}

html.light .canyon .day-only,
html.light .canyon .day-only * {
  animation-play-state: running;
}
</style>

<style scoped>
.canyon {
  position: absolute;
  inset: 0;
  overflow: hidden;
  contain: strict;
}

.defs {
  position: absolute;
  width: 0;
  height: 0;
}

.layer {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

svg.layer {
  display: block;
  overflow: hidden;
}

/* Parallax layers are promoted so the compositor can move them for free. */
[data-depth] {
  will-change: transform;
}

.ground {
  fill: var(--ground);
}

/* Layers settle into place on load, back to front. */
.rise {
  animation: rise 1.8s cubic-bezier(0.16, 1, 0.3, 1) both;
  animation-delay: calc(var(--i) * 0.09s);
}

@keyframes rise {
  from {
    transform: translate3d(0, calc(24px + var(--i) * 14px), 0);
  }
}

.twinkle circle {
  fill: #f6ead2;
}

.twinkle {
  animation: twinkle 3.2s ease-in-out infinite alternate;
}

.t1 {
  animation-duration: 4.4s;
  animation-delay: -1.5s;
}

.t2 {
  animation-duration: 5.6s;
  animation-delay: -3s;
}

@keyframes twinkle {
  to {
    opacity: 0.3;
  }
}

.shoot {
  opacity: 0;
  animation: shoot 11s cubic-bezier(0.4, 0, 1, 1) 2.5s infinite;
}

@keyframes shoot {
  0%,
  86% {
    opacity: 0;
    transform: translate(1000px, 40px);
  }
  87% {
    opacity: 1;
  }
  94%,
  100% {
    opacity: 0;
    transform: translate(720px, 124px);
  }
}

.breathe {
  animation: breathe 9s ease-in-out infinite;
}

@keyframes breathe {
  50% {
    opacity: 0.72;
  }
}

.arrive {
  animation: arrive 2.4s cubic-bezier(0.16, 1, 0.3, 1) both;
}

@keyframes arrive {
  from {
    transform: translate3d(0, -40px, 0);
    opacity: 0;
  }
}

/* Clouds drift as one sheet, back and forth too slowly to notice the turn. */
.clouds {
  fill: var(--cloud);
  opacity: 0.62;
}

.drift {
  animation: drift 140s ease-in-out infinite alternate;
}

@keyframes drift {
  from {
    transform: translate3d(-6%, 0, 0);
  }
  to {
    transform: translate3d(6%, 0, 0);
  }
}

.birds {
  fill: var(--bird);
}

.bird {
  transform: translate(-60px, var(--y)) scale(var(--s));
  animation: fly 80s linear var(--delay) infinite;
}

.wing {
  transform-box: view-box;
  transform-origin: 0 0;
  animation: flap 2.8s ease-in-out var(--f) infinite;
}

@keyframes fly {
  from {
    transform: translate(-60px, var(--y)) scale(var(--s));
  }
  to {
    transform: translate(1660px, calc(var(--y) - 36px)) scale(var(--s));
  }
}

@keyframes flap {
  0%,
  100% {
    transform: rotate(-4deg);
  }
  9% {
    transform: rotate(-22deg);
  }
  20% {
    transform: rotate(18deg);
  }
  31% {
    transform: rotate(-22deg);
  }
  42% {
    transform: rotate(18deg);
  }
  54% {
    transform: rotate(-4deg);
  }
}

.motes circle {
  fill: var(--mote);
  opacity: 0;
  animation: float-up var(--d) ease-in-out var(--delay) infinite;
}

@keyframes float-up {
  0% {
    opacity: 0;
    transform: translate(0, 0);
  }
  20% {
    opacity: 0.85;
  }
  45% {
    opacity: 0.25;
  }
  65% {
    opacity: 0.8;
  }
  100% {
    opacity: 0;
    transform: translate(var(--dx), -140px);
  }
}

/* Tumbleweed: rolls across every so often, bouncing as it goes. */
.tumble {
  fill: none;
  stroke: var(--tumble);
  stroke-width: 1.4;
  stroke-linecap: round;
}

.tumble circle {
  stroke-dasharray: 5 4;
}

.roll {
  animation: roll 26s linear 4s infinite both;
}

.spin {
  transform-box: fill-box;
  transform-origin: center;
  animation:
    spin 1.1s linear infinite,
    bounce 1.3s cubic-bezier(0.3, 0, 0.7, 1) infinite;
}

@keyframes roll {
  0% {
    transform: translate(-40px, 498px);
  }
  55%,
  100% {
    transform: translate(1660px, 498px);
  }
}

@keyframes spin {
  to {
    rotate: 360deg;
  }
}

@keyframes bounce {
  0%,
  100% {
    translate: 0 0;
  }
  50% {
    translate: 0 -16px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .canyon * {
    animation: none !important;
  }
  .shoot,
  .motes,
  .tumble {
    display: none;
  }
}
</style>
