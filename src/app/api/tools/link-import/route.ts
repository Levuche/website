import { importOf } from '@/lib/tools/link-import';
import { pageRoute } from '@/lib/tools/page-route';

/** The links on someone's own page, for the tool that moves them. */
export const POST = pageRoute(importOf);
