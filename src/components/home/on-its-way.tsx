'use client';

import { useState } from 'react';
import { Getting, usePages, wakePages } from '@/components/home/creator-page';
import { useHome } from '@/components/home/home-demo';
import { fill } from '@/lib/home/words';

/**
 * Over the phone while a page is on its way there: someone else's, or what
 * they changed before the script that draws pages had come.
 */
export function OnItsWay() {
  const { say, demo, coming, become, stay } = useHome();
  const pages = usePages();
  const [first] = useState(demo);
  const waits = demo !== first && pages !== 'awake';
  const failed = coming?.failed || (waits && pages === 'failed');
  if (!coming && !waits) return null;
  return (
    <div className="wt" role={failed ? 'alert' : undefined}>
      {failed ? (
        <>
          <p>{say.pageFailed}</p>
          <button
            type="button"
            className="btn"
            onClick={() => {
              wakePages();
              if (coming) become(coming);
            }}
          >
            {say.tryAgain}
          </button>
          {coming ? (
            <button type="button" className="more" onClick={stay}>
              {say.keepThisOne}
            </button>
          ) : null}
        </>
      ) : (
        <>
          <Getting />
          <p>
            {coming?.who
              ? fill(say.gettingFor, { who: coming.who })
              : say.getting}
          </p>
        </>
      )}
    </div>
  );
}
