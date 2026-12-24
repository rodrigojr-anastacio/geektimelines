import ReadingGuide from '../ReadingGuide';
import { notFound } from 'next/navigation';
import { works } from '@/data/middle-earth';
import Atlas from '../Atlas';

type Props = { params: Promise<{ slug: string }> };
export const generateStaticParams = () => works.map(({ slug }) => ({ slug }));

async function getWork({ params }: Props) {
  const { slug } = await params;
  return works.find((w) => w.slug === slug) ?? notFound();
}

export async function generateMetadata(props: Props) {
  const w = await getWork(props);
  return {
    title: w.title + ' · ' + w.kind + ' (' + w.year + ')',
    description: w.summary,
    alternates: { canonical: '/middle-earth/' + w.slug },
    openGraph: { images: [w.cover] },
  };
}

export default async function Entry(props: Props) {
  const entry = await getWork(props);
  return (
    <main>
      <Atlas initial={entry.slug} />
      <ReadingGuide entry={entry} />
    </main>
  );
}
