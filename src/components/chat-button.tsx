'use client';

import { useSaaSAuth } from '@buildbase/sdk/react';
import { isAuthConfigured } from '@/lib/buildbase-config';
import { crispWebsiteId, openChat } from '@/lib/crisp';

/** Crisp live chat, only when its website id is set (src/lib/crisp.ts). */
const chatId = crispWebsiteId(process.env.NEXT_PUBLIC_CRISP_WEBSITE_ID);

const look =
  'text-lv-link inline-flex min-h-6 items-center cursor-pointer border-0 bg-transparent p-0 font-[inherit]';

/**
 * "Chat with us": opens Crisp, loading it on the first press. Nothing at
 * all while Crisp isn't set up. A signed-in visitor's Buildbase id goes
 * with the chat, never their email or name.
 */
export function ChatButton({ label = 'Chat with us' }: { label?: string }) {
  if (!chatId) return null;
  return isAuthConfigured ? (
    <SignedInAware id={chatId} label={label} />
  ) : (
    <button
      type="button"
      className={look}
      onClick={() => openChat(chatId, null)}
    >
      {label}
    </button>
  );
}

function SignedInAware({ id, label }: { id: string; label: string }) {
  const userId = useSaaSAuth().user?.id ?? null;
  return (
    <button type="button" className={look} onClick={() => openChat(id, userId)}>
      {label}
    </button>
  );
}

/** The contact page's line under its intro, or nothing without Crisp. */
export function ContactChatLine() {
  if (!chatId) return null;
  return (
    <p className="m-0">
      <ChatButton label="Or chat with us now" />
    </p>
  );
}
