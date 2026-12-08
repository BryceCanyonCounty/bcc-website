// Light/dark theme. The class on <html> is set before paint by the inline
// script in nuxt.config.ts; this keeps it in sync after hydration.
const KEY = "bcc-theme";
const COLORS = { dark: "#17110d", light: "#f6efe2" };

export function useTheme() {
  const theme = useState("theme", () => "dark");

  function apply(next, save = true) {
    theme.value = next;
    if (!import.meta.client) return;
    const el = document.documentElement;
    el.classList.add("theme-switching");
    el.classList.remove("light", "dark");
    el.classList.add(next);
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", COLORS[next]);
    if (save) {
      try {
        localStorage.setItem(KEY, next);
      } catch {
        // Private mode: the choice just won't persist.
      }
    }
    setTimeout(() => el.classList.remove("theme-switching"), 900);
  }

  const toggle = () => apply(theme.value === "dark" ? "light" : "dark");

  return { theme, toggle, apply };
}

// Read the theme the inline script chose, and follow the system setting
// until the visitor picks one themselves.
export function initTheme() {
  const { theme, apply } = useTheme();
  onMounted(() => {
    theme.value = document.documentElement.classList.contains("light") ? "light" : "dark";
    const mq = window.matchMedia("(prefers-color-scheme: light)");
    mq.addEventListener("change", (e) => {
      let saved = null;
      try {
        saved = localStorage.getItem(KEY);
      } catch {}
      if (!saved) apply(e.matches ? "light" : "dark", false);
    });
  });
}
