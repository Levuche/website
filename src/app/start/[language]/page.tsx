import { notFound } from 'next/navigation';
import { packFor } from '@/lib/india';
import { StartPage, startMetadata, type Asked } from '../start-page';

/** /start/en, /start/hi, /start/gu and every language India has a pack for. */
type Props = {
  params: Promise<{ language: string }>;
  searchParams: Asked;
};

export const dynamic = 'force-dynamic';

async function languageOf({ params }: Props) {
  const { language } = await params;
  if (!packFor(language)) notFound();
  return language;
}

export const generateMetadata = async (props: Props) =>
  startMetadata(await languageOf(props));

export default async function Page(props: Props) {
  return (
    <StartPage language={await languageOf(props)} asked={props.searchParams} />
  );
}
