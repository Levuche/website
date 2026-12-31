import { pageRoute } from '@/lib/tools/page-route';
import { checkSales } from '@/lib/tools/sales-check';

/** Ten answers about one page, for the sales page checker. */
export const POST = pageRoute(checkSales);
