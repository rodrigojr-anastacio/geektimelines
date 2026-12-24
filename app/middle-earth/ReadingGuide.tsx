import Link from 'next/link';
import { works, type Work } from '@/data/middle-earth';
import { JsonLd } from '@/lib/structured-data';
import { SITE } from '@/lib/site';
import s from './atlas.module.css';

const base = SITE.url + '/middle-earth';
const title = (w: Work) => w.title + ' (' + w.kind + ', ' + w.year + ')';

export default function ReadingGuide({ entry }: { entry?: Work }) {
  const list = entry ? works.filter((w) => entry.related.includes(w.slug)) : works;
  const heading = entry ? 'Connected stories' : 'Middle-earth in chronological order';
  return (
    <section className={s.guide}>
      <JsonLd
        data={
          entry
            ? {
                '@context': 'https://schema.org',
                '@type': { Book: 'Book', Film: 'Movie', Series: 'TVSeason' }[entry.kind],
                name: entry.title,
                url: base + '/' + entry.slug,
                image: entry.cover,
                description: entry.summary,
                datePublished: String(entry.year),
                ...(entry.kind === 'Book' && { author: { '@type': 'Person', name: 'J.R.R. Tolkien' } }),
              }
            : {
                '@context': 'https://schema.org',
                '@type': 'ItemList',
                name: heading,
                itemListElement: list.map((w, i) => ({
                  '@type': 'ListItem',
                  position: i + 1,
                  name: title(w),
                  url: base + '/' + w.slug,
                })),
              }
        }
      />
      <div>
        <h2>{heading}</h2>
        {!entry && (
          <>
            <h3>Where should I start with the films?</h3>
            <p>
              For story order, start with{' '}
              <Link href="/middle-earth/rohirrim">The War of the Rohirrim</Link>. The fortress that
              shelters Héra returns centuries later in The Two Towers. Follow Bilbo through the three
              Hobbit films, then follow Frodo through The Lord of the Rings trilogy.
            </p>
            <p>
              For Peter Jackson’s release order, start with{' '}
              <Link href="/middle-earth/ring">The Fellowship of the Ring</Link>. You’ll learn about the
              Ring alongside Frodo before seeing how Bilbo found it in An Unexpected Journey.
            </p>
            <h3>How do the books and series fit together?</h3>
            <p>
              The Silmarillion spans the creation of the world through the history of the Rings. The
              Rings of Power retells part of the Second Age. The Hobbit and The Lord of the Rings take
              place in the Third Age (T.A.). The dates below follow Tolkien’s calendar.
            </p>
          </>
        )}
        <ol>
          {list.map((w) => (
            <li key={w.slug}>
              <Link href={'/middle-earth/' + w.slug}>{title(w)}</Link> · {w.era}
            </li>
          ))}
        </ol>
        <Link href="/sources#middle-earth">Sources and chronology notes</Link>
        <p className="footer-note">{SITE.tmdbAttribution} Book covers from Open Library.</p>
      </div>
      <aside aria-hidden="true" className="ad-slot ad-rail" data-ad-slot="middle-earth-rail" />
    </section>
  );
}
