'use client';

import {
  lazy,
  use,
  useCallback,
  useEffect,
  useState,
  useSyncExternalStore,
  type RefObject,
} from 'react';
import '@/components/tools/tools.css';
import {
  CreatorPage,
  loadRealPage,
  usePagesAwake,
  wakePages,
} from '@/components/home/creator-page';
import { useReferralHref } from '@/components/referral-capture';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { goal } from '@/lib/goals';
import { START_HREF } from '@/lib/home/demo';
import { isKnown } from '@/lib/home/everyone';
import { keepHref } from '@/lib/home/hand-off';
import { fetchPage } from '@/lib/home/niches/load';
import { withReferral } from '@/lib/referral';
import type { Recipe } from '@/lib/tools/calculator';
import { demoOf } from '@/lib/tools/keep';
import { toolPath } from '@/lib/tools/paths';
import { whenNear } from '@/lib/when-near';

/** Brings the person whose page a recipe starts from. */
const meetFor = async ({ group, person }: Recipe) => {
  if (group) await fetchPage(group, person);
};

const hasMet = ({ group, person }: Recipe) => group === null || isKnown(person);

/**
 * Whether the page can be drawn in the browser, and what brings its script:
 * the first change someone makes, or `box` coming near once the tool itself
 * has loaded. Until then the one the server drew is up (creator-page.tsx).
 */
export function useMadePage(recipe: Recipe, box: RefObject<Element | null>) {
  const { group, person } = recipe;
  // Everyone fetched is known from then on; this only says "look again".
  const [, setMet] = useState(0);
  const awake = usePagesAwake();
  const bring = useCallback(() => {
    wakePages();
    if (group)
      fetchPage(group, person).then(
        () => setMet((met) => met + 1),
        // The page from the server stays, and Keep tries again.
        () => {}
      );
  }, [group, person]);
  useEffect(() => {
    if (!box.current) return;
    return whenNear(box.current, () => {
      // Safari has no requestIdleCallback.
      if (typeof window.requestIdleCallback === 'function')
        window.requestIdleCallback(bring, { timeout: 1500 });
      else setTimeout(bring, 200);
    });
  }, [box, bring]);
  // Someone else was picked, once pages are drawn here: bring them too.
  useEffect(() => {
    if (awake) bring();
  }, [awake, bring]);
  return [awake && hasMet(recipe), bring] as const;
}

type Shown = { recipe: Recipe; name: string };

/**
 * Each person the server has asked for, so it asks once. The group is part of
 * the name: one tool with the wrong group must not keep the person from all
 * the others.
 */
const asked = new Map<string, Promise<void>>();
const meetOnce = (recipe: Recipe) => {
  const who = `${recipe.group}/${recipe.person}`;
  const meeting = asked.get(who) ?? meetFor(recipe);
  asked.set(who, meeting);
  return meeting;
};

/** On the server: the person first, then the page, all in the HTML. */
const OnServer =
  typeof window === 'undefined'
    ? lazy(async () => {
        const { default: RealPage } = await loadRealPage();
        return {
          default: function ServedPage({ recipe, name }: Shown) {
            use(meetOnce(recipe));
            return <RealPage demo={demoOf(recipe, name)} />;
          },
        };
      })
    : null;

/** The visitor's page as it would be, small, in a phone. */
export function MadePage({
  recipe,
  name,
  ready,
}: Shown & { /** From useMadePage. */ ready: boolean }) {
  // Drawn by the server only on the page someone opened, not on one they
  // came to from another page of this site.
  const opened = useSyncExternalStore(
    () => () => {},
    () => false,
    () => true
  );
  const [served] = useState(opened);
  // The last page that could be drawn stays while the next person's comes.
  const [last, setLast] = useState<Shown | null>(null);
  const able = ready && hasMet(recipe);
  if (able && (last?.recipe !== recipe || last.name !== name))
    setLast({ recipe, name });
  const shown = able ? { recipe, name } : last;
  return (
    <div className="tool-phone relative overflow-hidden" inert aria-hidden>
      <div>
        {shown ? (
          <CreatorPage demo={demoOf(shown.recipe, shown.name)} />
        ) : !served ? (
          <div className="grid h-full place-items-center">
            <Spinner />
          </div>
        ) : OnServer ? (
          <div className="h-full">
            <OnServer recipe={recipe} name={name} />
          </div>
        ) : (
          // The browser leaves what the server drew as it came.
          <div
            className="h-full"
            suppressHydrationWarning
            dangerouslySetInnerHTML={{ __html: '' }}
          />
        )}
      </div>
    </div>
  );
}

/** Opens the page in the app with everything on it, as on the home page. */
export function KeepMade({
  recipe,
  name,
  ready,
  tool,
}: Shown & { ready: boolean; tool: string }) {
  const [leaving, setLeaving] = useState(false);
  const known = ready || (recipe.group === null && isKnown(recipe.person));
  const href = useReferralHref(
    known ? keepHref(demoOf(recipe, name)) : START_HREF
  );
  // Back from the app, the browser may show this page as it was left.
  useEffect(() => {
    const back = () => setLeaving(false);
    window.addEventListener('pageshow', back);
    return () => window.removeEventListener('pageshow', back);
  }, []);
  return (
    <Button asChild size="lg" loading={leaving} className="w-full">
      <a
        href={href}
        onClick={(event) => {
          goal('get_started', { page: toolPath(tool), example: recipe.person });
          // In a new tab this page stays as it is.
          if (event.metaKey || event.ctrlKey || event.shiftKey) return;
          setLeaving(true);
          if (known) return;
          // Pressed before the page was here: bring it, then go.
          event.preventDefault();
          meetFor(recipe)
            .then(() => keepHref(demoOf(recipe, name)))
            .catch(() => START_HREF)
            .then((to) => window.location.assign(withReferral(to)));
        }}
      >
        {leaving ? 'Opening your page…' : 'Keep this page'}
      </a>
    </Button>
  );
}
