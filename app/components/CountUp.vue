<template>
  <span ref="el">{{ shown }}</span>
</template>

<script setup>
// Counts up to `value` the first time it scrolls into view. The server renders
// the final number, so the page is correct without JavaScript.
const props = defineProps({
  value: { type: Number, default: null },
  prefix: { type: String, default: "" },
  placeholder: { type: String, default: "—" },
  duration: { type: Number, default: 1600 },
});

const el = ref(null);
const current = ref(props.value);
let started = false;
let io = null;

const shown = computed(() =>
  current.value == null ? props.placeholder : `${props.prefix}${Math.round(current.value).toLocaleString("en-US")}`
);

function run() {
  if (props.value == null) return;
  started = true;
  const to = props.value;
  const t0 = performance.now();
  const step = (t) => {
    const p = Math.min(1, (t - t0) / props.duration);
    current.value = to * (1 - Math.pow(2, -10 * p)); // ease-out expo
    if (p < 1) requestAnimationFrame(step);
    else current.value = to;
  };
  current.value = 0;
  requestAnimationFrame(step);
}

watch(
  () => props.value,
  (v) => {
    if (started || !io) current.value = v;
    else if (v != null && el.value && isVisible()) run();
  }
);

function isVisible() {
  const r = el.value.getBoundingClientRect();
  return r.top < window.innerHeight && r.bottom > 0;
}

onMounted(() => {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  io = new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !started && props.value != null) {
      run();
      io.disconnect();
    }
  });
  io.observe(el.value);
});

onBeforeUnmount(() => io?.disconnect());
</script>
