'use client';

import { useQuery } from '@tanstack/react-query';
import type { ContactCheck } from '@/lib/contact-check';

/**
 * Which spam check the contact form shows, asked once when the page opens
 * (/api/contact/check). While it loads, or if it can't be read, the form
 * shows nothing extra: the check is asked again on send.
 */
export function useContactCheck() {
  return useQuery({
    queryKey: ['contact', 'check'],
    queryFn: async (): Promise<ContactCheck> => {
      const res = await fetch('/api/contact/check', { cache: 'no-store' });
      if (!res.ok) throw new Error(`check ${res.status}`);
      return (await res.json()) as ContactCheck;
    },
    staleTime: Infinity,
    retry: false,
  });
}
