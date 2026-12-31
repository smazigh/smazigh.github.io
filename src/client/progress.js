export function progress(page) {
  const done = page.querySelector('.thread .done'),
    box = page === document.body ? document.scrollingElement : page;
  if (!done) return;
  const mark = () => {
    const room = box.scrollHeight - box.clientHeight,
      p = room < 4 ? 1 : box.scrollTop / room;
    done.style.clipPath = `inset(0 ${(100 - 100 * Math.min(1, Math.max(0, p))).toFixed(2)}% 0 0)`;
  };
  (page === document.body ? window : page).addEventListener('scroll', mark, { passive: true });
  mark();
}
