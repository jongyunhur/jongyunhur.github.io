// One shared floating tooltip for all charts on a page.
let el: HTMLDivElement | null = null;
function tip(): HTMLDivElement {
  if (!el) {
    el = document.createElement('div');
    el.className = 'viz-tip';
    el.setAttribute('role', 'status');
    document.body.appendChild(el);
  }
  return el;
}
export function showTip(html: string, x: number, y: number) {
  const t = tip();
  t.innerHTML = html;
  t.classList.add('on');
  const r = t.getBoundingClientRect();
  let left = x + 14, top = y + 14;
  if (left + r.width > window.innerWidth - 8) left = x - r.width - 14;
  if (top + r.height > window.innerHeight - 8) top = y - r.height - 14;
  t.style.left = `${Math.max(8, left)}px`;
  t.style.top = `${Math.max(8, top)}px`;
}
export function hideTip() { tip().classList.remove('on'); }
export function cssVar(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}
/** Re-run `draw` when the colour theme changes (toggle or OS) or the element resizes. */
export function onThemeOrResize(target: Element, draw: () => void) {
  window.addEventListener('themechange', () => requestAnimationFrame(draw));
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', draw);
  let w = 0;
  new ResizeObserver((es) => {
    const nw = Math.round(es[0].contentRect.width);
    if (nw !== w) { w = nw; draw(); }
  }).observe(target);
}
