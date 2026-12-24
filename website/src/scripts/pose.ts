/** Moves the mascot from one pose to the next. The joints themselves move in Mascot.astro's CSS. */
const timers = new WeakMap<HTMLElement, number>();
export const calm = () => 'still' in document.documentElement.dataset || matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Returns to `after` once `ms` have passed, if given. */
export function pose(rig: HTMLElement, name: string, ms = 0, after = '') {
  clearTimeout(timers.get(rig));
  if (ms) timers.set(rig, window.setTimeout(() => pose(rig, after), ms));
  if (rig.dataset.pose === name) return;
  const all = (s: string) => [...rig.querySelectorAll<HTMLElement>(s)];
  const joints = all('.p-arm-l, .p-hand-l');
  const mine = (id: string) => joints.flatMap((j) => j.getAnimations()).filter((a) => a.id === id);
  // The hand's own translate is his breathing, which never stops, so only its turn is measured.
  // An arm caught mid-wave settles from where it is. A refill under way runs on by itself, so it is left out of the measure
  const refills = mine('refill').map((a) => [a, a.currentTime] as const);
  for (const [a] of refills) a.currentTime = 0;
  const caught = joints.map((j) => { const { rotate, translate } = getComputedStyle(j); return [j, rotate, j.matches('.p-arm-l') ? translate : 'none'] as const; });
  for (const [a, t] of refills) a.currentTime = t;
  for (const a of mine('settle')) a.cancel();
  const bitten = rig.dataset.pose === 'eat' && getComputedStyle(all('.p-brik[data-in="eat"]')[0]).visibility === 'visible';
  rig.dataset.from = rig.dataset.pose;
  rig.dataset.pose = name;
  if (calm()) return;
  for (const [j, rotate, translate] of caught) {
    if (rotate !== 'none' || translate !== 'none')
      j.animate({ rotate: [rotate === 'none' ? '0deg' : rotate, '0deg'], translate: [translate === 'none' ? '0px' : translate, '0px'] }, { id: 'settle', duration: 320, easing: 'ease-out', composite: 'add' });
  }
  // The bitten brik goes down under the counter and comes back whole
  if (bitten)
    for (const a of all('.p-arm-l')) a.animate({ translate: ['0 0', '0 46%', '0 46%', '0 0'], offset: [0, 0.48, 0.54, 1], easing: 'ease-in-out' }, { id: 'refill', duration: 1100, composite: 'add' });
  // The face changes while the eyes are shut; the tassel arrives last
  for (const l of all('.lid')) l.animate({ opacity: [1, 1, 1, 1], transform: ['scaleY(0)', 'scaleY(1)', 'scaleY(1)', 'scaleY(0)'], offset: [0, 0.36, 0.5, 1] }, { duration: 230, easing: 'ease-in-out' });
  for (const t of all('.p-tassel'))
    t.animate({ rotate: ['0deg', '9deg', '-7deg', '4deg', '-2deg', '0deg'], easing: 'ease-in-out' }, { duration: 1700, delay: 60, composite: 'add' });
}
