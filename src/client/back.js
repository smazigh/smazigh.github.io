const still = matchMedia('(prefers-reduced-motion: reduce)').matches,
  FAR = 76,
  BUSY = 'input, select, textarea, pre, .sling, .touch, .maqamat .stage';

export default function back(way) {
  const tip = document.createElement('div');
  tip.className = 'tip';
  tip.setAttribute('aria-hidden', 'true');
  tip.innerHTML = '<svg viewBox="0 0 28 20"><path d="M25 10H4M11 3 4 10l7 7"/></svg>';
  document.body.append(tip);
  let from = null,
    act = null,
    dx = 0,
    far = false;

  const slide = (x, slow) => {
    const page = act?.page;
    if (!page || still) return;
    page.style.transition = slow ? 'transform 0.25s' : '';
    page.style.transform = x ? `translateX(${x}px)` : '';
  };
  const drop = (gone) => {
    if (!act) return;
    const { go } = act;
    if (!gone) slide(0, true);
    tip.classList.remove('on', 'far');
    tip.style.transform = `translate(${gone ? FAR : -60}px, ${tip.y}px) scale(${gone ? 1.5 : 1})`;
    act = from = null;
    far = false;
    if (gone) go();
  };

  addEventListener(
    'touchstart',
    (e) => {
      drop();
      const t = e.touches[0];
      from = e.touches.length > 1 || e.target.closest?.(BUSY) ? null : [t.clientX, t.clientY, e.timeStamp];
    },
    { passive: true },
  );
  addEventListener(
    'touchmove',
    (e) => {
      if (!from) return;
      const t = e.touches[0],
        x = t.clientX - from[0],
        y = t.clientY - from[1];
      if (!act) {
        if (Math.hypot(x, y) < 10) return;
        act = x > 1.4 * Math.abs(y) ? way() : null;
        if (!act) {
          from = null;
          return;
        }
        tip.classList.add('on');
      }
      dx = Math.max(0, x);
      if (far !== dx > FAR) {
        far = !far;
        tip.classList.toggle('far', far);
        if (far) navigator.vibrate?.(8);
      }
      tip.y = Math.min(innerHeight - 70, Math.max(12, t.clientY - 27));
      tip.style.transform = `translate(${Math.min(dx, FAR + (dx - FAR) * 0.15) - 60}px, ${tip.y}px)`;
      slide(dx * 0.3);
    },
    { passive: true },
  );
  addEventListener('touchend', (e) => drop(far || (from && dx > 44 && e.timeStamp - from[2] < 240)), { passive: true });
  addEventListener('touchcancel', () => drop(), { passive: true });
}
