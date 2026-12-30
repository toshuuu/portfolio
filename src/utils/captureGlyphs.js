/**
 * Extracts individual visible characters and their exact viewport coordinates +
 * typography styles from a root DOM element so they can detach and fall.
 */
export function captureTextGlyphs(rootEl) {
  if (!rootEl || typeof document === "undefined") return [];
  const glyphs = [];
  const walker = document.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  let node;
  let id = 0;

  while ((node = walker.nextNode())) {
    const text = node.nodeValue || "";
    const parent = node.parentElement;
    if (!parent) continue;
    const style = window.getComputedStyle(parent);
    if (style.display === "none") continue;

    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (!ch.trim()) continue;
      range.setStart(node, i);
      range.setEnd(node, i + 1);
      const rect = range.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) continue;

      glyphs.push({
        id: id++,
        char: ch,
        x: rect.left,
        y: rect.top,
        height: rect.height,
        fontSize: style.fontSize,
        fontWeight: style.fontWeight,
        fontFamily: style.fontFamily,
        color: style.color,
        vx: (Math.random() - 0.5) * 4.5,
        vy: -Math.random() * 3.2 - 0.5,
        rot: 0,
        vr: (Math.random() - 0.5) * 8,
        delay: Math.random() * 280,
      });
    }
  }
  return glyphs;
}
