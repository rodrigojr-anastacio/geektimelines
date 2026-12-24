import test from 'node:test';
import assert from 'node:assert/strict';
import { works, places } from '../data/middle-earth.ts';

test('the atlas has distinct URLs, real cover sources and valid related entries', () => {
  const slugs = new Set(works.map((w) => w.slug));
  assert.equal(slugs.size, works.length);
  for (const w of works) {
    assert.match(w.slug, /^[a-z0-9-]+$/);
    assert.equal(
      new URL(w.cover).hostname,
      w.kind === 'Book' ? 'covers.openlibrary.org' : 'image.tmdb.org',
    );
    assert.ok(w.stops.length && w.related.length);
    for (const id of w.related) assert.ok(slugs.has(id) && id !== w.slug);
    for (const [place, event] of w.stops) assert.ok(places[place] && event.trim());
  }
});

test('every pin opens at least one story and sits inside the atlas', () => {
  const mapped = new Set(works.flatMap((w) => w.stops.map(([name]) => name)));
  for (const [name, [x, y]] of Object.entries(places)) {
    assert.ok(mapped.has(name), name);
    assert.ok(x > 0 && x < 1200 && y > 0 && y < 800);
  }
});
