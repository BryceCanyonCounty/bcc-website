// Title + description for a page, mirrored into Open Graph and Twitter tags so
// shared links preview properly. Accepts plain values or getters.
export function usePageMeta({ title, description }) {
  const t = () => toValue(title);
  const d = () => toValue(description);
  const full = () => (t() ? `${t()} | BCC Scripts` : "BCC Scripts");
  useSeoMeta({
    title: t,
    description: d,
    ogTitle: full,
    ogDescription: d,
    twitterTitle: full,
    twitterDescription: d,
  });
}
