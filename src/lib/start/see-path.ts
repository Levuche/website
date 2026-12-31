/*
 * A private link's address. On its own, since every page asks (the visit
 * counter and tags in saas-provider.tsx) and must not carry the page maker.
 */
export const seePath = (id: string) => `/see/${id}`;

/** Whether an address is a private link's, which no one else may be told. */
export const isPrivatePath = (path: string | null) =>
  path?.startsWith('/see/') ?? false;
