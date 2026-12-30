/*
 * A name written in an Indian script, in the letters a web address can have:
 * "आशा योग" is "asha yog". Unicode puts the letters of Hindi, Bengali,
 * Punjabi, Gujarati, Odia, Tamil, Telugu, Kannada and Malayalam in the same
 * order, one block of 128 after another, so one table reads them all.
 */
const FIRST = 0x0900;
const LAST = 0x0d7f;

const VOWELS: Record<number, string> = {
  0x05: 'a',
  0x06: 'a',
  0x07: 'i',
  0x08: 'i',
  0x09: 'u',
  0x0a: 'u',
  0x0b: 'ri',
  0x0d: 'a',
  0x0e: 'e',
  0x0f: 'e',
  0x10: 'ai',
  0x11: 'o',
  0x12: 'o',
  0x13: 'o',
  0x14: 'au',
};
const CONSONANTS =
  'k kh g gh n ch chh j jh n t th d dh n t th d dh n n p ph b bh m y r r l l l v sh sh s h'.split(
    ' '
  );
const SIGNS: Record<number, string> = {
  0x3e: 'a',
  0x3f: 'i',
  0x40: 'i',
  0x41: 'u',
  0x42: 'u',
  0x43: 'ri',
  0x45: 'a',
  0x46: 'e',
  0x47: 'e',
  0x48: 'ai',
  0x49: 'o',
  0x4a: 'o',
  0x4b: 'o',
  0x4c: 'au',
};
const NO_VOWEL = 0x4d;
const DOT_UNDER = 0x3c;
/** The dots over a letter, and Punjabi's own. */
const NASAL = [0x01, 0x02, 0x70];
/** What a letter says with a dot under it. */
const DOTTED: Record<string, string> = { j: 'z', ph: 'f', d: 'r', dh: 'rh' };
/** Letters outside the shared order, as the ones that say the same. */
const SAME: Record<string, string> = { ॲ: 'अ', ৎ: 'ত্' };

/** The scripts of the south, which write every vowel they say. */
const SOUTH = 0x0b80;
const isTamil = (code: number) => code >= 0x0b80 && code <= 0x0bff;
/**
 * Tamil writes k and g, or t and d, with one letter: it is the soft one after
 * a vowel or an n, and the hard one at the start, doubled or on its own.
 */
const SOFT: Record<string, string> = { k: 'g', t: 'd', p: 'b' };

/** A sound: what starts it, its vowel, and whether that is only implied. */
type Sound = { start: string; vowel: string; implied: boolean; end: string };

/** What a Tamil consonant says between `before` and `next`. */
function tamilStart(
  letter: number,
  before: Sound | undefined,
  letterBefore: number | undefined,
  next: readonly number[]
): string {
  const start = CONSONANTS[letter - 0x15];
  const doubled = next[0] === NO_VOWEL && next[1] === letter;
  if (letter === 0x1a && doubled) return '';
  if (letter === 0x1a) return letterBefore === letter ? 'ch' : 's';
  if (letter === 0x24) return doubled ? 't' : 'th';
  if (next[0] === NO_VOWEL || letterBefore === letter || !before) return start;
  return before.vowel || /[nm]$/.test(before.start)
    ? (SOFT[start] ?? start)
    : start;
}

function word(codes: readonly number[]): string {
  const tamil = isTamil(codes[0]);
  const letters = codes.map((code) => code % 0x80);
  const sounds: Sound[] = [];
  let consonant: number | undefined;
  for (const [at, letter] of letters.entries()) {
    const last = sounds.at(-1);
    if (VOWELS[letter])
      sounds.push({
        start: '',
        vowel: VOWELS[letter],
        implied: false,
        end: '',
      });
    else if (letter >= 0x15 && letter <= 0x39) {
      sounds.push({
        start: tamil
          ? tamilStart(
              letter,
              last,
              last?.vowel === '' ? consonant : undefined,
              letters.slice(at + 1)
            )
          : CONSONANTS[letter - 0x15],
        vowel: 'a',
        implied: codes[0] < SOUTH,
        end: '',
      });
      consonant = letter;
    } else if (letter >= 0x66 && letter <= 0x6f)
      sounds.push({
        start: String(letter - 0x66),
        vowel: '',
        implied: false,
        end: '',
      });
    else if (last && letter === DOT_UNDER)
      last.start = DOTTED[last.start] ?? last.start;
    else if (last && letter === NO_VOWEL) {
      last.vowel = '';
      last.implied = false;
    } else if (last && SIGNS[letter]) {
      last.vowel = SIGNS[letter];
      last.implied = false;
    } else if (last && NASAL.includes(letter)) last.end = 'n';
  }
  // The vowel nobody writes is not said at the end of a word, or between two
  // sounds that have one: "kamla", not "kamala".
  return sounds
    .map((sound, at) => {
      const next = sounds[at + 1];
      const before = sounds[at - 1];
      const silent =
        sound.implied &&
        !sound.end &&
        at > 0 &&
        (!next || (before.vowel !== '' && !next.implied && next.vowel !== ''));
      return sound.start + (silent ? '' : sound.vowel) + sound.end;
    })
    .join('');
}

/** `text` with its Indian letters written in Latin ones. */
export const inLatin = (text: string): string =>
  text
    .normalize('NFD')
    .replace(/[ॲৎ]/g, (letter) => SAME[letter])
    .replace(/[\u0900-\u0963\u0966-\u096f\u0970-\u0d7f]+/g, (found) =>
      word(
        // Whole again where a vowel sign has two halves.
        [...found.normalize('NFC')]
          .map((letter) => letter.codePointAt(0)!)
          .filter((code) => code >= FIRST && code <= LAST)
      )
    );
