import { hush, pluck } from '../sound.js';

export default ({ $, v, sand, pour, still }) => {
  const el = $('.end'),
    free = $('.free', el),
    LAND = 2650;
  let thud = 0;
  v.end = { free: 0, t0: 0 };
  const let_go = () => {
      if (v.end.free) return;
      v.end.free = 1;
      v.end.t0 = still ? -9 : sand().time;
      free.setAttribute('aria-pressed', true);
      if (still) pour(true);
      sand().wake();
      thud = setTimeout(() => {
        hush();
        pluck(49, 0.34);
      }, LAND);
    },
    back = () => {
      clearTimeout(thud);
      v.end.free = 0;
      free.setAttribute('aria-pressed', false);
    };
  const both = () => {
    if (!v.end.free) return let_go();
    back();
    pour(true, 1);
  };
  free.addEventListener('click', both);
  $('.stage', el).addEventListener('click', both);
  return { end: { sand: () => 'brace', leave: back, push: let_go } };
};
