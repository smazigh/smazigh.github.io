import { alone } from './alone.js';
import { visit } from './count.js';
import { progress } from './progress.js';
import { root } from './root.js';

const ours = (a) =>
  a && !a.target && /^(articles|projects)(\/[^/]+)?\.html$/.test(a.href.replace(root, '').split(/[?#]/)[0]);
const got = {},
  tops = {};
export const fetchPage = (url) =>
  (got[url] ||= fetch(url)
    .then((r) => (r.ok ? r.text() : Promise.reject(r.status)))
    .then((t) => new DOMParser().parseFromString(t, 'text/html'))
    .catch((e) => {
      delete got[url];
      throw e;
    }));

export const near = (url) => fetchPage(url).catch(() => {});

export default function reader({ onOpen, onClose, where }) {
  const box = document.createElement('div'),
    home = location.href.split('#')[0],
    title = document.title;
  box.className = 'reader';
  box.hidden = true;
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  document.body.append(box);
  let stop = null,
    from = null,
    now = '',
    mine = 0;
  const swap = (f) => {
    if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches)
      document.startViewTransition(f);
    else f();
  };
  async function open(url, push) {
    const turn = ++mine;
    let page;
    try {
      page = await fetchPage(url);
    } catch {
      location.href = url;
      return;
    }
    if (turn !== mine) return;
    const main = page.querySelector('.read');
    if (!main) return (location.href = url);
    if (push) {
      visit(page);
      if (box.hidden) history.replaceState(history.state, '', home + where());
      try {
        history.pushState({ reader: url }, '', url);
      } catch {
        history.pushState({ reader: url }, '');
      }
    }
    swap(() => {
      stop?.();
      if (now) tops[now] = box.scrollTop;
      if (box.hidden) onOpen();
      now = url;
      box.replaceChildren(document.importNode(main, true));
      box.hidden = false;
      box.scrollTop = push ? 0 : tops[url] || 0;
      document.title = page.title;
      const back = box.querySelector('.up'),
        frame = box.querySelector('.frame');
      box.tabIndex = -1;
      box.focus({ preventScroll: true });
      back.addEventListener('click', (e) => {
        e.preventDefault();
        history.back();
      });
      progress(box);
      stop = null;
      if (frame) alone(frame).then((s) => (turn === mine ? (stop = s) : s()));
    });
  }
  const shut = () => {
    if (box.hidden) return;
    mine++;
    swap(() => {
      stop?.();
      stop = null;
      now = '';
      box.hidden = true;
      box.replaceChildren();
      document.title = title;
      onClose();
      from?.focus({ preventScroll: true });
    });
  };
  document.addEventListener(
    'click',
    (e) => {
      const a = !box.hidden && e.target.closest?.('a[href^="#"]');
      if (!a) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      const spot = document.getElementById(decodeURIComponent(a.hash.slice(1)));
      if (box.contains(a) && box.contains(spot)) {
        spot.scrollIntoView({ block: 'center' });
        return spot.focus({ preventScroll: true });
      }
      history.replaceState(null, '', home + a.getAttribute('href'));
      shut();
      dispatchEvent(new HashChangeEvent('hashchange'));
    },
    true,
  );
  document.addEventListener('click', (e) => {
    const a = e.target.closest?.('a');
    if (!ours(a) || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (box.hidden) from = a;
    open(a.href, true);
  });
  for (const kind of ['pointerover', 'pointerdown', 'focusin'])
    document.addEventListener(
      kind,
      (e) => {
        const a = e.target.closest?.('a');
        if (ours(a)) near(a.href);
      },
      { passive: true },
    );
  addEventListener('popstate', (e) => (e.state?.reader ? e.state.reader !== now && open(e.state.reader) : shut()));
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !box.hidden) history.back();
  });
}
