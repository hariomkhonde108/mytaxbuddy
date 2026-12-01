import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const css = await readFile(new URL('../src/styles/tokens.css', import.meta.url), 'utf8');
const rules = new Map(Array.from(css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/(:root[^\{]*)\{([^\}]*)\}/g),
  ([, selector, declarations]) => [selector.trim(), Object.fromEntries(
    Array.from(declarations.matchAll(/(--[\w-]+):\s*([^;]+);/g), ([, property, value]) => [property, value.trim()])
  )]
));

const themes = [
  ['', 'light', ':root'],
  ['', 'dark', ':root[data-theme="dark"]'],
  ...['plum', 'ink-mono'].flatMap(palette => [
    [palette, 'light', `:root[data-palette="${palette}"]`],
    [palette, 'dark', `:root[data-palette="${palette}"][data-theme="dark"]`]
  ])
];

function resolve(tokens, name, seen = new Set()) {
  assert(!seen.has(name), `Circular palette alias: ${name}`);
  seen.add(name);
  const value = tokens[`--${name}`];
  assert(value, `Missing token: --${name}`);
  const reference = value.match(/^var\(--([\w-]+)\)$/);
  if (reference) return resolve(tokens, reference[1], seen);
  assert(/^#[\da-f]{6}$/i.test(value), `Expected a six-digit color for --${name}, got ${value}`);
  return value.slice(1).match(/../g).map(channel => parseInt(channel, 16) / 255);
}

function luminance(rgb) {
  return rgb.map(channel => channel <= 0.04045
    ? channel / 12.92
    : ((channel + 0.055) / 1.055) ** 2.4)
    .reduce((total, channel, index) => total + channel * [0.2126, 0.7152, 0.0722][index], 0);
}

function contrast(foreground, background) {
  const lightness = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
  return (lightness[0] + 0.05) / (lightness[1] + 0.05);
}

const normalText = 4.5;
const graphics = 3;
const content = ['paper', 'panel', 'quiet'];
const bands = ['positive', 'outflow', 'deduction', 'other-cost', 'stone'];
const contexts = [
  ...['ink', 'muted', 'accent', 'accent-hover', 'error-text'].map(token => [token, content, normalText, 'content']),
  ['error', content, graphics, 'error marker'],
  ['edge', content, graphics, 'control boundary'],
  ['focus', content, graphics, 'focus ring'],
  ['range-track', content, graphics, 'slider rail'],
  ['range-thumb', ['range-track', ...content], graphics, 'slider thumb'],
  ['button-edge', content, graphics, 'primary control boundary'],
  ['on-accent', ['saffron', 'saffron-hover'], normalText, 'primary action text'],
  ['focus-on-accent', ['saffron', 'saffron-hover'], graphics, 'primary action focus ring'],
  ...['hero-ink', 'hero-muted', 'inverse-link', 'result-number'].map(token => [
    token, ['hero'], normalText, 'salary flow and result text'
  ]),
  ...['hero-edge', 'focus-on-hero'].map(token => [token, ['hero'], graphics, 'salary flow boundary and focus']),
  ['on-band', bands, normalText, 'salary band label'],
  ...bands.map(token => [token, ['hero', 'track', 'chart-edge'], graphics, 'salary band and stack segment'])
];

let total = 0;
const failures = [];
for (const [palette, mode, selector] of themes) {
  for (const candidate of [':root', selector]) assert(rules.has(candidate), `Missing token rule: ${candidate}`);
  const tokens = {
    ...rules.get(':root'),
    ...(mode === 'dark' ? rules.get(':root[data-theme="dark"]') : {}),
    ...(palette ? rules.get(`:root[data-palette="${palette}"]`) : {}),
    ...rules.get(selector)
  };
  const name = `${palette || 'banknote'}/${mode}`;
  const measured = [];
  for (const [foreground, backgrounds, threshold, role] of contexts) {
    const fg = resolve(tokens, foreground);
    for (const background of backgrounds) {
      const ratio = contrast(fg, resolve(tokens, background));
      measured.push({foreground, background, ratio, threshold, role});
    }
  }
  for (const foreground of bands) {
    for (const background of content) {
      const surface = resolve(tokens, background);
      const ratio = Math.max(contrast(resolve(tokens, foreground), surface), contrast(resolve(tokens, 'chart-edge'), surface));
      measured.push({foreground, background, ratio, threshold: graphics, role: 'swatch fill or outline'});
    }
  }
  total += measured.length;
  const floor = threshold => Math.min(...measured.filter(pair => pair.threshold === threshold).map(pair => pair.ratio)).toFixed(2);
  console.log(`${name.padEnd(15)} ${measured.length} pairs checked · text ≥${floor(normalText)}:1 · UI ≥${floor(graphics)}:1`);
  for (const pair of measured.filter(pair => pair.ratio < pair.threshold)) {
    failures.push(`${name} ${pair.role}: ${pair.foreground} on ${pair.background} ${pair.ratio.toFixed(2)}:1 (requires ${pair.threshold}:1)`);
  }
}
for (const failure of failures) console.error(failure);
console.log(`${total - failures.length}/${total} palette pairs pass WCAG AA contrast thresholds.`);
if (failures.length) process.exitCode = 1;
