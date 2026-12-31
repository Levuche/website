import { StartPage, startMetadata, type Asked } from './start-page';

export const metadata = startMetadata('');

// `?for=florist` picks whose page it opens on, in the HTML already.
export const dynamic = 'force-dynamic';

export default function Page({ searchParams }: { searchParams: Asked }) {
  return <StartPage asked={searchParams} />;
}
