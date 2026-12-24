'use client';

import LivingMap from './LivingMap';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { places, works, type Place, type Work } from '@/data/middle-earth';
import s from './atlas.module.css';

function Cover({ work }: { work: Work }) {
  const [failed, setFailed] = useState(false);
  return failed ? (
    <span className={s.blank}>{work.title}</span>
  ) : (
    <img src={work.cover} alt="" onError={() => setFailed(true)} />
  );
}

function MapView({
  work,
  place,
  choose,
}: {
  work?: Work;
  place: Place | null;
  choose: (name: Place) => void;
}) {
  const [zoom, setZoom] = useState(1);
  const view = useRef<HTMLDivElement>(null);
  const route = work?.stops.map(([name]) => name) ?? [];
  function scale(next: number) {
    const el = view.current!;
    const x = (el.scrollLeft + el.clientWidth / 2) / el.scrollWidth;
    const y = (el.scrollTop + el.clientHeight / 2) / el.scrollHeight;
    setZoom(next);
    requestAnimationFrame(() =>
      el.scrollTo(x * el.scrollWidth - el.clientWidth / 2, y * el.scrollHeight - el.clientHeight / 2),
    );
  }
  return (
    <section className={s.map} aria-label="Interactive Middle-earth map">
      <div ref={view} className={s.viewport}>
        <svg
          viewBox="0 0 1200 800"
          style={{ width: zoom * 100 + '%' }}
          aria-label="Choose a place to see its stories"
        >
          <image href="/atlas.webp" width="1200" height="800" />
          <g className={s.regions}>
            <text x="310" y="139">
              ERIADOR
            </text>
            <text x="605" y="463">
              ROHAN
            </text>
            <text x="550" y="679">
              GONDOR
            </text>
            <text x="1000" y="635">
              MORDOR
            </text>
          </g>
          {route.length > 1 && (
            <polyline
              points={route.map((p) => places[p].join(',')).join(' ')}
              fill="none"
              stroke="#9b2c10"
              strokeWidth="5"
              strokeDasharray="10 7"
            />
          )}
          {(Object.keys(places) as Place[]).map((name) => {
            const [x, y] = places[name];
            const index = route.indexOf(name);
            const active = index >= 0 || place === name;
            return (
              <g
                key={name}
                className={s.pin}
                transform={`translate(${x} ${y})`}
                data-active={active}
                role="button"
                aria-label={name}
                tabIndex={0}
                onClick={() => choose(name)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    choose(name);
                  }
                }}
              >
                <circle r="24" fill="transparent" />
                <circle className={s.dot} r={active ? 16 : 8} />
                {index >= 0 && (
                  <text y="6" fill="white" fontSize="18">
                    {index + 1}
                  </text>
                )}
                <text
                  className={s.label}
                  x={name === 'The Shire' ? -34 : name === 'Amon Hen' ? 48 : 0}
                  y={
                    [
                      'Helm’s Deep',
                      'Moria',
                      'Lake-town',
                      'Lothlórien',
                      'Black Gate',
                      'The Shire',
                    ].includes(name)
                      ? 39
                      : -23
                  }
                >
                  {name}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      <div className={s.zoom}>
        <button aria-label="Zoom out" disabled={zoom === 1} onClick={() => scale(zoom - 0.5)}>
          −
        </button>
        <button aria-label="Fit map" onClick={() => scale(1)}>
          {zoom * 100}%
        </button>
        <button aria-label="Zoom in" disabled={zoom === 3} onClick={() => scale(zoom + 0.5)}>
          +
        </button>
      </div>
    </section>
  );
}

export default function Atlas({ initial }: { initial?: string }) {
  const [selection, setSelection] = useState<string>();
  const slug = initial ?? selection;
  const [place, setPlace] = useState<Place | null>(null);
  const [release, setRelease] = useState(false);
  const [kind, setKind] = useState('All');
  const [query, setQuery] = useState('');
  const panel = useRef<HTMLDivElement>(null);
  const work = works.find((w) => w.slug === slug);
  const list = works.filter(
    (w) =>
      (kind === 'All' || kind === w.kind) &&
      (!place || w.stops.some(([name]) => name === place)) &&
      w.title.toLowerCase().includes(query.trim().toLowerCase()),
  );
  if (release) list.sort((a, b) => a.year - b.year);
  useEffect(() => {
    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelection(undefined);
        setPlace(null);
      }
    };
    window.addEventListener('keydown', escape);
    return () => window.removeEventListener('keydown', escape);
  }, []);
  useEffect(() => {
    if (initial && place) {
      document.getElementById('location-' + place)?.scrollIntoView({ block: 'nearest' });
      return;
    }
    panel.current?.scrollTo(0, 0);
    if (slug) panel.current?.focus({ preventScroll: true });
  }, [initial, slug, place, kind, query, release]);
  function selectPlace(name: Place) {
    if (initial) {
      setPlace(name);
      return;
    }
    setPlace(place === name ? null : name);
    setSelection(undefined);
    setQuery('');
    setKind('All');
  }
  return (
    <section className={s.atlas}>
      <header className={s.heading}>
        <small>✦ &nbsp; J.R.R. Tolkien &nbsp; ✦</small>
        <h1>
          Middle-earth
          {initial && (
            <span className="visually-hidden">
              {' '}
              — {work?.title} ({work?.year})
            </span>
          )}
        </h1>
      </header>
      <div className={s.layout}>
        <section className={s.library} aria-label="Timeline">
          {!work && (
            <>
              <div className={s.controls}>
                <button aria-pressed={!release} onClick={() => setRelease(false)}>
                  In-universe
                </button>
                <button aria-pressed={release} onClick={() => setRelease(true)}>
                  Release
                </button>
                <select value={kind} aria-label="Format" onChange={(e) => setKind(e.target.value)}>
                  <option value="All">All formats</option>
                  <option value="Book">Books</option>
                  <option value="Film">Films</option>
                  <option value="Series">Series</option>
                </select>
              </div>
              {place ? (
                <button className={s.back} onClick={() => setPlace(null)}>
                  {place} · {list.length} titles &nbsp; ×
                </button>
              ) : (
                <input
                  type="search"
                  placeholder="Search a title…"
                  aria-label="Search a title"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              )}
            </>
          )}
          <div className={s.scroll} ref={panel} tabIndex={-1}>
            {work ? (
              <article className={s.details} key={work.slug}>
                {initial ? (
                  <Link className={s.back} href="/middle-earth">
                    ← All titles
                  </Link>
                ) : (
                  <button className={s.back} onClick={() => setSelection(undefined)}>
                    ← Back to timeline
                  </button>
                )}
                <div className={s.intro}>
                  <Cover key={work.slug} work={work} />
                  <div>
                    <small>
                      {work.kind} · {work.year}
                    </small>
                    <h2>{work.title}</h2>
                    {work.era}
                  </div>
                </div>
                <p>{work.summary}</p>
                <small>Key locations</small>
                <ol>
                  {work.stops.map(([name, event]) => (
                    <li key={name} id={'location-' + name} data-active={place === name}>
                      <b>{name}</b> · {event}
                    </li>
                  ))}
                </ol>
                <small>Connections</small>
                {work.related.map((id) => {
                  const other = works.find((w) => w.slug === id)!;
                  return (
                    <Link
                      className={s.related}
                      key={id}
                      href={'/middle-earth/' + id}
                      onClick={(event) => {
                        if (
                          !initial &&
                          !event.metaKey &&
                          !event.ctrlKey &&
                          !event.shiftKey &&
                          !event.altKey
                        ) {
                          event.preventDefault();
                          setSelection(id);
                        }
                      }}
                    >
                      <Cover work={other} />
                      <span>
                        {other.title}
                        <br />
                        <small>
                          {other.kind} · {other.year}
                        </small>
                      </span>{' '}
                      →
                    </Link>
                  );
                })}
                {initial !== slug && (
                  <Link className={s.back} href={'/middle-earth/' + slug}>
                    Open full entry ↗
                  </Link>
                )}
              </article>
            ) : (
              <>
                {!list.length && <p>No matching titles. Try another format or title.</p>}
                {list.map((w) => (
                  <button
                    key={w.slug}
                    className={s.card}
                    onClick={() => setSelection(w.slug)}
                    aria-label={w.title + ' · ' + w.kind + ' — open details'}
                  >
                    <Cover work={w} />
                    <span>
                      <small>{release ? w.year : w.era}</small>
                      <strong>{w.title}</strong>
                      {w.kind} · {release ? w.era : w.year}
                    </span>
                    <span aria-hidden>›</span>
                  </button>
                ))}
              </>
            )}
          </div>
        </section>
        <div className={s.stage}>
          <LivingMap
            work={work}
            place={place}
            choose={selectPlace}
            chooseJourney={() => {
              setPlace(null);
              setSelection('ring');
            }}
            flat={<MapView key={slug} work={work} place={place} choose={selectPlace} />}
          />
          <div className={s.caption}>
            <span>
              {initial && place
                ? place +
                  (work?.stops.some(([p]) => p === place)
                    ? ' · Featured location'
                    : ' · Outside this entry')
                : work
                  ? work.title + ' · Key locations'
                  : 'Select a place on the map or a title in the timeline.'}
            </span>
            <Link href="/sources#middle-earth">Map notes ↗</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
