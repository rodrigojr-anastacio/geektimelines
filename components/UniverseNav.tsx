'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { UNIVERSES } from '@/lib/site';

export default function UniverseNav() {
  const path = usePathname();
  const active = path.startsWith('/middle-earth')
    ? 'middleearth'
    : path === '/' || path.startsWith('/mcu/')
      ? 'mcu'
      : null;

  return (
    <nav className="universes" aria-label="Universes">
      {UNIVERSES.map((u) =>
        u.href ? (
          <Link
            key={u.id}
            href={u.href}
            className="universe-link"
            data-active={active === u.id}
            aria-current={active === u.id ? 'location' : undefined}
          >
            {u.label}
          </Link>
        ) : (
          <span key={u.id} className="universe-link" aria-disabled="true" title="Coming soon">
            {u.label}
          </span>
        ),
      )}
    </nav>
  );
}
