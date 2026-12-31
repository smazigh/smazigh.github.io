const to = document.documentElement.dataset.count,
  path = (page) => {
    const a = page.querySelector('link[rel=canonical]');
    return a && new URL(a.href);
  },
  here = path(document),
  sent = {};

const mine = () => {
  try {
    if (location.hash === '#not-me') {
      const off = !localStorage.uncounted;
      if (off) localStorage.uncounted = 1;
      else localStorage.removeItem('uncounted');
      alert(off ? 'Visits from this browser are no longer counted.' : 'Visits from this browser are counted again.');
    }
    return !!localStorage.uncounted;
  } catch {
    return false;
  }
};
const on = to && here?.hostname === location.hostname && !navigator.webdriver && !mine();

const send = (what) =>
  on && navigator.sendBeacon(`${to}?${new URLSearchParams({ ...what, s: screen.width, rnd: Math.random() })}`);

export const visit = (page, from) =>
  send({
    p: path(page)?.pathname,
    t: page.title,
    ...(from && { r: from }),
    ...(page === document && { q: location.search }),
  });

export function did(what, title) {
  if (sent[what]) return;
  sent[what] = 1;
  send({ p: what, t: title, e: true });
}

const start = () => visit(document, document.referrer);
if (document.visibilityState === 'visible') start();
else document.addEventListener('visibilitychange', start, { once: true });
document.addEventListener('click', (e) => {
  if (e.target.closest?.('a[href^="mailto:"]')) did('email', 'Email tapped');
});
