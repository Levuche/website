/**
 * Levuche's Web Bot Auth key file: the public half of the key its own
 * readers sign their requests with, so a site they read can check that a
 * request really came from Levuche. Built with @buildbase/sdk, which puts
 * only the public half in the file and signs the file with the key, as
 * Cloudflare asks. docs/DEPLOY.md, section 4, says how to make the key.
 *
 * The SDK's root is the only import, so the unit tests (bot-keys.test.ts)
 * load this file as it is.
 */
import {
  signWebBotAuthDirectory,
  webBotAuthPublicKey,
  type WebBotAuthPrivateKey,
} from '@buildbase/sdk';

/** The media type the drafts and Cloudflare ask for. */
const KEY_FILE_TYPE = 'application/http-message-signatures-directory+json';

/** How long the file's own signature holds, and how long a copy is kept. */
const SIGNED_SECONDS = 300;
const KEPT_SECONDS = 60;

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
 * The key file for `siteUrl`. `secret` is WEB_BOT_AUTH_PRIVATE_KEY: one
 * Ed25519 private key as a JWK, or a list of them while one replaces another.
 * No key: 404, as on any site without the file. A key that can't be used:
 * 500, and one line in the log that never quotes it.
 */
export async function botKeyFile({
  siteUrl,
  secret,
}: {
  siteUrl: string;
  secret: string | undefined;
}): Promise<Response> {
  if (!secret?.trim()) return without(404, 'No key file here yet.');
  try {
    const privateKeys = [JSON.parse(secret)].flat() as WebBotAuthPrivateKey[];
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
    // The error can quote the secret, so it stays out of the log.
    console.error(
      'WEB_BOT_AUTH_PRIVATE_KEY is not an Ed25519 private key (docs/DEPLOY.md, section 4)'
    );
    return without(500, 'The key file can’t be read right now.');
  }
}
