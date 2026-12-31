'use client';

import { qrEncode, qrSvg } from '@levuche/ui';
import { useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { Button } from '@/components/ui/button';
import type { Answer } from '@/lib/tools/calculator';

const save = (blob: Blob, name: string) => {
  const href = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = href;
  link.download = name;
  link.click();
  // The browser has the file by then.
  setTimeout(() => URL.revokeObjectURL(href), 10_000);
};

/** The code as a picture, big enough to print. */
async function savePicture(svg: string, name: string) {
  const picture = new Image();
  picture.src = `data:image/svg+xml,${encodeURIComponent(svg)}`;
  await picture.decode();
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1024;
  const brush = canvas.getContext('2d');
  if (!brush) return;
  brush.imageSmoothingEnabled = false;
  brush.drawImage(picture, 0, 0, 1024, 1024);
  canvas.toBlob((blob) => blob && save(blob, `${name}.png`), 'image/png');
}

/** A link that is the answer: a button to try it, and its code to print. */
export function LinkCode({ href, label, name }: NonNullable<Answer['link']>) {
  const modules = qrEncode(href);
  if (!modules.length) return null;
  const svg = qrSvg(modules);
  return (
    <div className="mt-5 flex flex-wrap items-center gap-5 border-t border-white/25 pt-5">
      <span
        role="img"
        aria-label="QR code of this link"
        className="rounded-tile block size-32 shrink-0 overflow-hidden bg-white [&>svg]:block [&>svg]:size-full"
        dangerouslySetInnerHTML={{ __html: svg }}
      />
      <span className="flex flex-col items-start gap-1">
        <Button asChild variant="accent">
          <a href={href} target="_blank" rel="noopener noreferrer">
            {label}
          </a>
        </Button>
        <Button
          variant="link"
          className="text-white"
          onClick={() => void savePicture(svg, name).catch(() => {})}
        >
          Save the code
        </Button>
      </span>
    </div>
  );
}

/**
 * Puts an answer's lists on paper. What is printed is a sheet of its own at
 * the end of the page (tools.css), black on white, so nothing else on the
 * screen comes along.
 */
export function PrintLists({
  print: { title, line },
  lists,
}: {
  print: NonNullable<Answer['print']>;
  lists: NonNullable<Answer['lists']>;
}) {
  const here = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  return (
    <>
      <Button
        variant="accent"
        className="mb-3 w-full"
        onClick={() => window.print()}
      >
        Print it or save it as a PDF
      </Button>
      {here
        ? createPortal(
            <div className="tool-sheet">
              <p className="tool-sheet-title">{title}</p>
              {line ? <p>{line}</p> : null}
              {lists.map((list, at) => (
                <table key={list.title ?? at}>
                  {list.title ? <caption>{list.title}</caption> : null}
                  <tbody>
                    {list.items.map((item, i) => (
                      <tr key={i}>
                        <td>
                          {item.label}
                          {item.note ? <small>{item.note}</small> : null}
                        </td>
                        <td>{item.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ))}
              <p className="tool-sheet-foot">Made free at levuche.com/tools</p>
            </div>,
            document.body
          )
        : null}
    </>
  );
}
