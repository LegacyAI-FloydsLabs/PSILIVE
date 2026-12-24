import type { Page } from 'puppeteer-core';

/** WCAG 2.2 AA for text of ordinary size. */
export const READABLE = 4.5;
export interface FaintLabel { look: 'light' | 'dark'; label: string; contrast: number }

// Kept as text: the page must receive it exactly as written, without the test runner's own helpers.
const MEASURE = String.raw`(() => {
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = 1;
  const pen = canvas.getContext('2d', { willReadFrequently: true });
  const rgba = (color) => { pen.clearRect(0, 0, 1, 1); pen.fillStyle = color; pen.fillRect(0, 0, 1, 1); const [r, g, b, a] = pen.getImageData(0, 0, 1, 1).data; return [r, g, b, a / 255]; };
  const over = (top, under) => [0, 1, 2].map((i) => top[i] * top[3] + under[i] * (1 - top[3])).concat(1);
  const light = ([r, g, b]) => { const [x, y, z] = [r, g, b].map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * x + 0.7152 * y + 0.0722 * z; };
  const behind = (element) => {
    const layers = [];
    for (let at = element; at; at = at.parentElement) { const layer = rgba(getComputedStyle(at).backgroundColor); if (layer[3] > 0) layers.push(layer); if (layer[3] === 1) break; }
    return layers.reverse().reduce((under, layer) => over(layer, under), [255, 255, 255, 1]);
  };
  const measured = [];
  for (const label of document.querySelectorAll('form label, form legend')) {
    const words = document.createTreeWalker(label, NodeFilter.SHOW_TEXT);
    while (words.nextNode()) {
      const text = words.currentNode.textContent.trim(); const parent = words.currentNode.parentElement; const box = parent.getBoundingClientRect();
      if (!text || parent.closest('select, option, .sr-only') || box.width < 2 || box.height < 2) continue;
      const back = behind(parent); const [a, b] = [light(over(rgba(getComputedStyle(parent).color), back)), light(back)];
      measured.push({ label: text.slice(0, 60), contrast: Math.round((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) * 100) / 100 });
    }
  }
  return measured;
})()`;

const showLook = (page: Page, dark: boolean) =>
  page.evaluate(`document.documentElement.classList.toggle('dark', ${dark}); new Promise((done) => setTimeout(done, 400))`);

/** Every form label now on the page, in the light and the dark look. `each` runs in both. Puts the page's own look back after. */
export async function measureLabels(page: Page, each: (look: 'light' | 'dark') => Promise<void> = async () => {}) {
  const before = await page.evaluate(() => document.documentElement.classList.contains('dark'));
  const measured: FaintLabel[] = [];
  for (const look of ['light', 'dark'] as const) {
    await showLook(page, look === 'dark');
    measured.push(...(await page.evaluate(MEASURE) as Omit<FaintLabel, 'look'>[]).map((item) => ({ look, ...item })));
    await each(look);
  }
  await showLook(page, before);
  return { count: measured.length, faint: measured.filter((item) => item.contrast < READABLE) };
}
