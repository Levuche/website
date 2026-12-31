import { isKnown, meet } from '../home/everyone.ts';
import { made, type Niche } from '../home/niche.ts';
import { packFor } from '../india/index.ts';

/*
 * For the server: whose page a page began with, as plain data the browser
 * can be sent. The seven on the home page are there from the start.
 */
export async function nicheOf(
  person: string,
  language: string
): Promise<Niche | undefined> {
  const pack = packFor(language);
  if (pack) return pack.businesses.find(({ id }) => id === person);
  const { everyNiche } = await import('../home/niches/load.ts');
  return (await everyNiche()).find(({ id }) => id === person);
}

/** Who a saved page began with, before it is read (../home/saved.ts). */
export const personIn = (page: string): string => {
  try {
    const { demo } = JSON.parse(page) as { demo?: { person?: unknown } };
    return typeof demo?.person === 'string' ? demo.person : '';
  } catch {
    return '';
  }
};

/** Makes sure whoever `page` began with is here, and says who it was. */
export async function meetFor(
  page: string,
  language: string
): Promise<Niche | undefined> {
  const person = personIn(page);
  const niche = person ? await nicheOf(person, language) : undefined;
  if (niche && !isKnown(person)) meet([made(niche)]);
  return niche;
}
