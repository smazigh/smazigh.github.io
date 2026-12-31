import { did } from './count.js';

export function progress(page) {
  const done = page.querySelector('.thread .done'),
    box = page === document.body ? document.scrollingElement : page,
    title = page.querySelector('h1')?.textContent,
    end = page.querySelector('.footnotes');
  if (!done) return;
  const mark = () => {
    const room = box.scrollHeight - box.clientHeight,
      p = room < 4 ? 1 : box.scrollTop / room;
    if (room > 4 && (end ? end.getBoundingClientRect().top < innerHeight : p > 0.97))
      did(`read: ${title}`, 'Read to the end');
    done.style.clipPath = `inset(0 ${(100 - 100 * Math.min(1, Math.max(0, p))).toFixed(2)}% 0 0)`;
  };
  (page === document.body ? window : page).addEventListener('scroll', mark, { passive: true });
  mark();
}
