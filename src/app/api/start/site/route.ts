import { siteOf } from '@/lib/start/read-site';
import { pageRoute } from '@/lib/tools/page-route';

/** A business's own website, for its page on /start: its name, prices and number. */
export const POST = pageRoute(siteOf);
