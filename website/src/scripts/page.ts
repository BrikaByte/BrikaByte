/** All behaviour on the page. Motion itself lives in the components' CSS; this only sets state. */
import { calm, pose } from './pose';

type Rig = HTMLElement;
const root = document.documentElement;
const $ = <T extends HTMLElement>(s: string, from: ParentNode = document) => from.querySelector<T>(s)!;
const $$ = <T extends HTMLElement>(s: string, from: ParentNode = document) => [...from.querySelectorAll<T>(s)];

/* ---- Mascot ---- */
// Nobody is animated while off screen.
const seen = new IntersectionObserver((es) => es.forEach((e) => (e.target as Rig).toggleAttribute('data-off', !e.isIntersecting)));
$$('[data-rig]').forEach((r) => seen.observe(r));

/* ---- Hero: he waves once, then answers pokes ---- */
const host = $('[data-host]');
const hostRig = $('[data-rig]', host);
pose(hostRig, 'wave', 2600, 'wink');
let hungry = false;
host.addEventListener('click', () => {
  pose(hostRig, hungry ? 'eat' : 'surprised', hungry ? 2400 : 1500, 'wink');
  hungry = !hungry;
});
const cta = $('[data-perk]');
for (const on of ['pointerenter', 'focus']) cta.addEventListener(on, () => (hostRig.dataset.perk = ''));
for (const off of ['pointerleave', 'blur']) cta.addEventListener(off, () => delete hostRig.dataset.perk);

/* ---- Pause ---- */
const still = $<HTMLButtonElement>('[data-still-toggle]');
const label = () => ($('[data-label]', still).textContent = 'still' in root.dataset ? 'Play motion' : 'Pause motion');
still.hidden = matchMedia('(prefers-reduced-motion: reduce)').matches;
label();
still.addEventListener('click', () => {
  const on = root.toggleAttribute('data-still');
  if (on) document.getAnimations().forEach((a) => a.finish());
  try { on ? localStorage.setItem('still', '1') : localStorage.removeItem('still'); } catch {}
  label();
});

/* ---- The brik ---- */
const area = $('[data-services]');
const cook = $('[data-rig]', area);
const line = $('[data-status]', area);
const buttons = $$<HTMLButtonElement>('[data-service]', area);
const flapOf = (id: string) => $(`[data-flap="${id}"]`, area);

function toggle(id: string, open?: boolean) {
  const b = buttons.find((x) => x.dataset.service === id)!;
  const next = open ?? b.getAttribute('aria-expanded') !== 'true';
  if (next === (b.getAttribute('aria-expanded') === 'true')) return;
  const before = area.querySelectorAll('[aria-expanded="true"]').length;
  b.setAttribute('aria-expanded', String(next));
  flapOf(id).classList.toggle('is-open', next);
  flapOf(id).classList.remove('is-lifted');
  $(`#d-${id}`).classList.toggle('is-open', next);
  for (const f of $$(`[data-filling="${id}"]`, area)) f.toggleAttribute('data-on', next);

  const count = before + (next ? 1 : -1);
  line.textContent = next && count < buttons.length ? b.dataset.found! : line.dataset[count === 0 ? 'closed' : count === buttons.length ? 'all' : 'some']!;
  if (count === buttons.length) pose(cook, 'celebrate');
  else if (next && count === 1) pose(cook, 'surprised', 1200, 'think');
  else pose(cook, 'think');
}

for (const b of buttons) {
  const id = b.dataset.service!;
  b.addEventListener('click', () => toggle(id));
  const lift = (on: boolean) => () => flapOf(id).classList.toggle('is-lifted', on);
  b.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && lift(true)());
  b.addEventListener('pointerleave', lift(false));
  b.addEventListener('focus', () => b.matches(':focus-visible') && lift(true)());
  b.addEventListener('blur', lift(false));
}

// The hero button keeps its word: it opens the first corner once the brik is in view.
cta.addEventListener('click', () => setTimeout(() => toggle('apps', true), calm() ? 0 : 700));

/** 0 closed, 1 open. Pulling a flap from the middle to its corner is one full turn. */
const clamp = (n: number) => Math.min(1, Math.max(0, n));
$$('[data-flap]', area).forEach((flap, i) => {
  const id = flap.dataset.flap!;
  const [dx, dy] = [[-1, -1], [1, -1], [1, 1], [-1, 1]][i];
  let from = 0, x = 0, y = 0, at = 0, moved = false, held = false;
  flap.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    [x, y, moved, held] = [e.clientX, e.clientY, false, true];
    at = from = flap.classList.contains('is-open') ? 1 : 0;
    flap.setPointerCapture(e.pointerId);
  });
  flap.addEventListener('pointermove', (e) => {
    if (!held) return;
    const pull = ((e.clientX - x) * dx + (e.clientY - y) * dy) / (flap.offsetWidth * 2);
    if (!moved && Math.abs(pull) < 0.04) return;
    moved = true;
    at = clamp(from + pull);
    flap.classList.add('is-held');
    flap.style.setProperty('--turn', `${180 - at * 180}deg`);
  });
  const drop = (cancelled: boolean) => () => {
    if (!held) return;
    held = false;
    flap.classList.remove('is-held');
    flap.style.removeProperty('--turn');
    if (moved) toggle(id, from ? at > 0.7 : at > 0.3);
    else if (!cancelled) toggle(id);
  };
  // A finger pulling along the fold moves the flap; any other direction scrolls the page as usual.
  let pulling: boolean | undefined;
  flap.addEventListener('touchstart', () => { pulling = undefined; }, { passive: true });
  flap.addEventListener('touchmove', (e) => {
    const { clientX, clientY } = e.touches[0];
    const [mx, my] = [clientX - x, clientY - y];
    pulling ??= e.touches.length === 1 && ((mx * dx + my * dy) * (from ? -1 : 1)) / (Math.hypot(mx, my) * Math.SQRT2) > 0.85;
    if (pulling && e.cancelable) e.preventDefault();
  }, { passive: false });
  flap.addEventListener('pointerup', drop(false));
  flap.addEventListener('pointercancel', drop(true));
});

/* ---- Six folds ---- */
for (const b of $$('[data-step]')) b.addEventListener('click', () => b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')));

/* ---- Contact: the form becomes a draft GitHub issue ---- */
const form = $<HTMLFormElement>('[data-order]');
const need = $<HTMLTextAreaElement>('#need', form);
const error = $('[data-error]', form);
const guest = $('[data-rig]', $('#contact'));
const invalid = (on: '' | 'empty' | 'long') => {
  error.hidden = !on;
  error.textContent = on && error.dataset[on]!;
  on ? need.setAttribute('aria-invalid', 'true') : need.removeAttribute('aria-invalid');
  need.setAttribute('aria-describedby', on ? 'need-error note' : 'note');
};
need.addEventListener('focus', () => pose(guest, 'think'));
need.addEventListener('blur', () => guest.dataset.pose === 'think' && pose(guest, 'eat'));
need.addEventListener('input', () => invalid(''));
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = need.value.trim();
  if (!text) { invalid('empty'); need.focus(); return; }
  const kind = String(new FormData(form).get('kind'));
  const q = new URLSearchParams({ title: `Something to fill: ${kind}`, body: `**${kind}**\n\n${text}` });
  const url = `${form.action}?${q}`;
  // GitHub answers addresses over about 8 KB with an error page
  if (url.length > 8000) { invalid('long'); need.focus(); return; }
  window.open(url, '_blank', 'noopener');
  $('[data-sent]', form).textContent = $('[data-sent]', form).dataset.text!;
  pose(guest, 'celebrate');
});
