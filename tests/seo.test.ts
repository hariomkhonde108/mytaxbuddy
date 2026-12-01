import { expect, it } from 'vitest';
import { pages } from '../src/lib/pages';
it('calculator pages target distinct search intents', () => {
  for (const key of ['slug', 'title', 'desc'] as const) expect(new Set(pages.map(page => page[key])).size).toBe(pages.length);
  for (const page of pages) expect(page.desc.length).toBeLessThanOrEqual(155);
});
