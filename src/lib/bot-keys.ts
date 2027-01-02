/**
 * Web Bot Auth: Levuche's readers sign their requests (signedFetch), and a
 * key file shows the public half of the key (botKeyFile), so a site they
 * read can check that a request really came from Levuche. Built with
 * @buildbase/sdk, which puts only the public half in the file and signs the
 * file with the key, as Cloudflare asks. docs/DEPLOY.md, section 4, says how
 * to make the key.
 *
 * The SDK's root is the only import, so the unit tests (bot-keys.test.ts)
 * load this file as it is.
 */
import {
  signWebBotAuthDirectory,
  signWebBotAuthRequest,
  webBotAuthPublicKey,
  type WebBotAuthPrivateKey,
} from '@buildbase/sdk';

/** The media type the drafts and Cloudflare ask for. */
const KEY_FILE_TYPE = 'application/http-message-signatures-directory+json';

/** How long the file's own signature holds, and how long a copy is kept. */
const SIGNED_SECONDS = 300;
const KEPT_SECONDS = 60;

type BotKey = {
  siteUrl: string;
  /**
   * WEB_BOT_AUTH_PRIVATE_KEY: one Ed25519 private key as a JWK, or a list of
   * them while one replaces another. The first one signs requests.
   */
  secret: string | undefined;
};

const keysIn = (secret: string) =>
  [JSON.parse(secret)].flat() as WebBotAuthPrivateKey[];

/** The error itself can quote the secret, so it stays out of the log. */
const sayUnusable = () =>
  console.error(
    'WEB_BOT_AUTH_PRIVATE_KEY is not an Ed25519 private key (docs/DEPLOY.md, section 4)'
  );

/** Not kept, so the file is there as soon as the key is. */
const without = (status: number, text: string) =>
  new Response(`${text}\n`, {
    status,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });

/**
 * The key file for `siteUrl`. No key: 404, as on any site without the file.
 * A key that can't be used: 500, and one line in the log.
 */
export async function botKeyFile({
  siteUrl,
  secret,
}: BotKey): Promise<Response> {
  if (!secret?.trim()) return without(404, 'No key file here yet.');
  try {
    const privateKeys = keysIn(secret);
    const keys = privateKeys.map(webBotAuthPublicKey);
    const signed = await signWebBotAuthDirectory({
      authority: new URL(siteUrl).host,
      privateKeys,
      expiresIn: SIGNED_SECONDS,
    });
    return new Response(JSON.stringify({ keys }), {
      headers: {
        'Content-Type': KEY_FILE_TYPE,
        'Cache-Control': `public, max-age=${KEPT_SECONDS}`,
        ...signed,
      },
    });
  } catch {
    sayUnusable();
    return without(500, 'The key file can’t be read right now.');
  }
}

/**
 * `fetch` for reading another site, with each request signed for that site
 * alone and for a minute. Follow redirects by hand (`redirect: 'manual'`):
 * a signature for one site says nothing at the next. With no key, or one
 * that can't be used, the request goes out unsigned: reading still works.
 */
export const signedFetch =
  ({ siteUrl, secret }: BotKey, ask: typeof fetch = fetch): typeof fetch =>
  async (input, init) => {
    const headers = new Headers(init?.headers);
    if (secret?.trim()) {
      try {
        const signed = await signWebBotAuthRequest({
          url: input instanceof Request ? input.url : String(input),
          signatureAgent: siteUrl,
          privateKey: keysIn(secret)[0],
        });
        Object.entries(signed).forEach(([name, value]) =>
          headers.set(name, value)
        );
      } catch {
        sayUnusable();
      }
    }
    return ask(input, { ...init, headers });
  };
