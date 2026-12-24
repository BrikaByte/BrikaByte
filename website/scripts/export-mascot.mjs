/**
 * Photographs the mascot puppet and writes every still, emote and animation the brand uses.
 * Run `npm run assets` after changing the rig, a pose or the wordmark.
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import { dev } from 'astro';
import sharp from 'sharp';
// Node 22.18+ reads plain .ts data files directly
import { services } from '../src/data/site.ts';

const at = (p) => fileURLToPath(new URL(p, import.meta.url));
const assets = (p) => at(`../../assets/${p}`);
const pub = (p) => at(`../public/${p}`);
for (const d of ['mascot/hero', 'mascot/expressions', 'mascot/emotes', 'mascot/animations', 'icons', 'branding'])
  await mkdir(assets(d), { recursive: true });

const server = await dev({ root: at('..'), server: { port: 4399 }, logLevel: 'error' });
const url = `http://localhost:${server.address.port}/BrikaByte`;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2 });
const png = { palette: true, quality: 92, effort: 10, dither: 0.6 };
/** His stage plus a little at the left, where the raised brik swings past it. */
const frame = async () => { const b = await page.locator('.rig').boundingBox(); const w = Math.round(b.width * 0.05); return { ...b, x: b.x - w, width: b.width + w }; };
const small = (img, w) => sharp(img).resize(w).png(png);

/** Every transparent still, trimmed. */
const names = { wink: 'main', wave: 'greeting', think: 'thinking', code: 'coding', celebrate: 'celebrating', surprised: 'surprised', eat: 'brik-one' };
for (const [pose, name] of Object.entries(names)) {
  await page.goto(`${url}/rig?still&pose=${pose}`, { waitUntil: 'networkidle' });
  const shot = await page.screenshot({ clip: await frame(), omitBackground: true });
  const cut = await sharp(shot).trim({ threshold: 1 }).toBuffer();
  await small(cut, 900).toFile(assets(`mascot/expressions/${name}.png`));
  if (pose === 'wink' || pose === 'wave') await sharp(cut).png(png).toFile(assets(`mascot/hero/${name}.png`));

  // Emotes: head and shoulders in a square; poses that need their hands keep the whole figure.
  const { width, height } = await sharp(cut).metadata();
  const head = (h) => sharp(cut).extract({ left: Math.round(width * 0.06), top: 0, width: Math.round(width * 0.585), height: Math.round(height * h) }).toBuffer();
  const square = (img, w) => sharp(img).resize(w, w, { fit: 'contain', position: 'bottom', background: '#0000' }).png().toBuffer();
  const whole = ['wink', 'celebrate', 'surprised', 'wave', 'code'].includes(pose);
  await small(await square(whole ? cut : await head(0.86), 256), 256).toFile(assets(`mascot/emotes/${name}.png`));
  if (pose === 'wink') {
    // The icon is his head alone; shoulders turn to mud at 32px.
    const icon = await square(await head(0.62), 512);
    await small(icon, 96).toFile(pub('favicon.png'));
    await small(icon, 512).toFile(assets('icons/icon-512.png'));
    const inner = await sharp(icon).resize(164).toBuffer();
    await sharp({ create: { width: 180, height: 180, channels: 3, background: '#021130' } })
      .composite([{ input: inner, left: 8, top: 16 }]).png(png).toFile(pub('apple-touch-icon.png'));
  }
}

/** Freeze every CSS animation and transition at a moment, so frames are the same on every run. */
const freeze = (ms) => page.evaluate((t) => { document.body.offsetWidth; document.getAnimations().forEach((a) => { a.pause(); a.currentTime = t; }); }, ms);
const setPose = (p) => page.evaluate((x) => window.pose(x), p);
const extra = (css) => page.addStyleTag({ content: css });

/** Shoot [pose, milliseconds since that pose began, delay] frames. */
async function film(frames, clip) {
  const out = [];
  for (const [pose, t] of frames) {
    await setPose(pose);
    await freeze(t);
    out.push(await page.screenshot({ clip, omitBackground: true }));
  }
  return out;
}
const join = (imgs, w) => Promise.all(imgs.map((i) => sharp(i).resize(w).png().toBuffer())).then((b) => sharp(b, { join: { animated: true } }));
const delays = (f) => f.map((x) => x[2]);
/** Only the arm, head and face move in a loop; breathing would repaint the whole frame. */
const noBreath = '.p-body,.p-sleeve-r,.p-head,.p-tassel,.p-hand-l{animation:none!important}[data-pose=wave] .p-hand-l{animation:wrist 1900ms 600ms!important}';

// Both the elbow and the wrist are in full swing here, and 760ms later they are back where they were.
const loops = {
  wave: Array.from({ length: 8 }, (_, i) => ['wave', 910 + i * 95, 95]),
  celebrate: Array.from({ length: 8 }, (_, i) => ['celebrate', 1160 + i * 85, 85]),
  code: Array.from({ length: 6 }, (_, i) => ['code', 1050 + i * 70, 70]),
};
for (const [name, frames] of Object.entries(loops)) {
  await page.goto(`${url}/rig?pose=${name}`, { waitUntil: 'networkidle' });
  await extra((name === 'code' ? noBreath.replace('.p-sleeve-r,', '') : noBreath) + '.confetti rect,.p-tassel,.lid{animation:none!important}');
  const box = await frame();
  const file = assets(`mascot/animations/${name}.webp`);
  await (await join(await film(frames, box), 520)).webp({ quality: 82, loop: 0, delay: delays(frames), effort: 6 }).toFile(file);
  if (((await sharp(file).metadata()).pages ?? 1) < 2) throw new Error(`${name}.webp does not move`);
}

// README banner: he winks, raises his brik hello and is back where he began.
await page.goto(`${url}/card`, { waitUntil: 'networkidle' });
await extra(noBreath);
const blink = 5300 * 0.975;
const every = (ms, from, to) => Array.from({ length: Math.floor((to - from) / ms) }, (_, i) => from + i * ms);
const banner = [
  ['wink', 0, 1500], ['wink', blink, 110], ['wink', 0, 800],
  ...every(75, 40, 640).map((t) => ['wave', t, 70]), ...every(100, 640, 2400).map((t) => ['wave', t, 100]),
  ...every(75, 40, 700).map((t) => ['wink', t, 70]), ['wink', 1900, 900],
];
const clip = { x: 0, y: 0, width: 1280, height: 440 };
const shots = await film(banner, clip);
await small(shots[0], 1280).toFile(assets('branding/banner.png'));
await (await join(shots, 960)).gif({ loop: 0, delay: delays(banner), colours: 96, dither: 0, effort: 10, interFrameMaxError: 6, interPaletteMaxError: 6 }).toFile(assets('branding/banner.gif'));

await page.setViewportSize({ width: 1200, height: 630 });
await page.goto(`${url}/card?og`, { waitUntil: 'networkidle' });
await setPose('wave');
await freeze(800);
await small(await page.screenshot(), 1200).toFile(pub('og.png'));

/** The pixel glyphs of the four services on an amber tile, so they read on light and dark pages. */
for (const s of services) {
  const d = s.glyph.flatMap((row, y) => [...row].map((c, x) => (c === '#' ? `M${x} ${y}h1v1h-1z` : ''))).join('');
  await writeFile(assets(`icons/${s.id}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 12 12" shape-rendering="crispEdges"><path fill="#f89e1c" d="M-2-2h12v12h-12z"/><path fill="#021130" d="${d}"/></svg>\n`);
}

await browser.close();
await server.stop();
console.log('Mascot, icons and cards written.');
