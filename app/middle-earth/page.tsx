import ReadingGuide from './ReadingGuide';
import Atlas from './Atlas';

export const metadata = {
  title: 'Middle-earth — Interactive atlas & timeline',
  description:
    'Follow the journeys in Tolkien’s books, films and series across Middle-earth, in story or release order.',
  alternates: { canonical: '/middle-earth' },
  openGraph: { images: ['/valley.webp'] },
};

export default function MiddleEarth() {
  return (
    <main>
      <Atlas />
      <ReadingGuide />
    </main>
  );
}
