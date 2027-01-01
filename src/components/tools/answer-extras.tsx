'use client';

import { qrEncode, qrSvg } from '@levuche/ui';
import { useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { Button } from '@/components/ui/button';
import type { Answer, Signature } from '@/lib/tools/calculator';

/** Gives them a file, as a download. */
export const saveFile = (blob: Blob, name: string) => {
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
  canvas.toBlob((blob) => blob && saveFile(blob, `${name}.png`), 'image/png');
}

/** A link as a chat shows it. Two lines of each, as on most phones. */
export function LinkCard({
  host,
  title,
  text,
  picture,
}: NonNullable<Answer['card']>) {
  // The one that didn't come, so another one gets its own try.
  const [missing, setMissing] = useState('');
  return (
    <div className="rounded-tile mt-5 overflow-hidden border-4 border-white bg-white text-[#141414]">
      {picture && missing !== picture ? (
        // Any site's picture, so it can't go through this site's own.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={picture}
          alt="The picture of this link"
          referrerPolicy="no-referrer"
          onError={() => setMissing(picture)}
          className="block aspect-[1200/630] w-full bg-[#E4E4E4] object-cover"
        />
      ) : (
        <p className="text-body m-0 flex aspect-[1200/630] items-center justify-center bg-[#E4E4E4] p-4 text-center">
          {picture ? 'The picture didn’t open' : 'No picture'}
        </p>
      )}
      <div className="flex flex-col gap-1 p-4 [overflow-wrap:anywhere]">
        <p className="text-body m-0 line-clamp-2 font-semibold">
          {title || host}
        </p>
        {text ? <p className="text-small m-0 line-clamp-2">{text}</p> : null}
        <p className="text-small m-0 text-[#555]">{host}</p>
      </div>
    </div>
  );
}

/** A signature as it sits under an email: white, like the email. */
export function SignatureCard({ name, role, lines, color }: Signature) {
  return (
    <div className="rounded-tile mt-5 bg-white p-5 text-[#141414]">
      <div
        className="border-l-4 pl-4 [overflow-wrap:anywhere]"
        style={{ borderColor: color }}
      >
        <p className="text-body m-0 font-bold">{name}</p>
        {role ? <p className="text-small m-0">{role}</p> : null}
        {lines.map(({ text, href }) => (
          <p key={text} className="text-small m-0 mt-1">
            {href ? (
              <span className="underline" style={{ color }}>
                {text}
              </span>
            ) : (
              text
            )}
          </p>
        ))}
      </div>
    </div>
  );
}

/** A link that is the answer: a button to try it, and its code to print. */
export function LinkCode({
  href,
  label,
  name,
  file,
}: NonNullable<Answer['link']>) {
  const modules = qrEncode(href);
  if (!modules.length) return null;
  const svg = qrSvg(modules);
  return (
    <div className="mt-5 flex flex-wrap items-center gap-5 border-t border-white/25 pt-5">
      <span
        role="img"
        aria-label={label ? 'QR code of this link' : 'QR code to scan'}
        className="rounded-tile block size-32 shrink-0 overflow-hidden bg-white [&>svg]:block [&>svg]:size-full"
        dangerouslySetInnerHTML={{ __html: svg }}
      />
      <span className="flex flex-col items-start gap-1">
        {label ? (
          <Button asChild variant="accent">
            <a href={href} target="_blank" rel="noopener noreferrer">
              {label}
            </a>
          </Button>
        ) : null}
        {file ? (
          <Button
            variant="accent"
            onClick={() =>
              saveFile(new Blob([file.text], { type: file.type }), file.name)
            }
          >
            {file.label}
          </Button>
        ) : null}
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
  print: { title, line, code, wide = 9 },
  lists,
}: {
  print: NonNullable<Answer['print']>;
  lists: NonNullable<Answer['lists']>;
}) {
  const modules = code ? qrEncode(code) : [];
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
              {modules.length ? (
                <div
                  className="tool-sheet-code"
                  style={{ width: `${wide}cm` }}
                  dangerouslySetInnerHTML={{ __html: qrSvg(modules) }}
                />
              ) : null}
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
