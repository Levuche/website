import { en } from '@/lib/india/en';
import { IndiaPage, indiaMetadata, type Asked } from './india-page';

export const metadata = indiaMetadata(en);

// `?for=tuition` picks whose page the phone opens on, in the HTML already.
export const dynamic = 'force-dynamic';

export default function Page({ searchParams }: { searchParams: Asked }) {
  return <IndiaPage pack={en} asked={searchParams} />;
}
