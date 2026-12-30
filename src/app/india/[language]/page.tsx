import { notFound } from 'next/navigation';
import { packFor } from '@/lib/india';
import { IndiaPage, indiaMetadata, type Asked } from '../india-page';

/** /india/hi, /india/gu and every language there is a pack for. */
type Props = {
  params: Promise<{ language: string }>;
  searchParams: Asked;
};

export const dynamic = 'force-dynamic';

async function packOf({ params }: Props) {
  const pack = packFor((await params).language);
  // English has the plain address, /india.
  if (!pack || pack.language === 'en') notFound();
  return pack;
}

export const generateMetadata = async (props: Props) =>
  indiaMetadata(await packOf(props));

export default async function Page(props: Props) {
  return <IndiaPage pack={await packOf(props)} asked={props.searchParams} />;
}
