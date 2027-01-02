import { botKeyFile } from '@/lib/bot-keys';
import { siteUrl } from '@/lib/site';

// The key is a Worker secret, and the file is signed again on each request.
export const dynamic = 'force-dynamic';

/**
 * /.well-known/http-message-signatures-directory (Web Bot Auth): the public
 * key that requests from Levuche are signed with (src/lib/bot-keys.ts).
 */
export function GET() {
  return botKeyFile({
    siteUrl,
    secret: process.env.WEB_BOT_AUTH_PRIVATE_KEY,
  });
}
