'use client';

import { CheckIcon } from 'lucide-react';
import Link from 'next/link';
import { useId } from 'react';
import { sendProblem } from '@/components/contact-form';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import {
  NativeSelect,
  NativeSelectOption,
} from '@/components/ui/native-select';
import { Textarea } from '@/components/ui/textarea';
import { useSendContactMessage } from '@/hooks/use-send-contact-message';
import { contact } from '@/lib/contact';
import {
  MADE_FOR_YOU_TIME,
  madeForYouMessage,
  MAIN_BUTTONS,
} from '@/lib/tutors-copy';

/**
 * Six questions about the page someone wants us to make. The answers go to
 * the Contact form in Buildbase as one message (src/lib/tutors-copy.ts), so
 * they land where every other message does.
 */
export function MadeForYouForm() {
  const id = useId();
  const send = useSendContactMessage('made_for_you');

  if (send.isSuccess) {
    return (
      <Alert variant="success" className="text-body p-5">
        <CheckIcon aria-hidden />
        <AlertDescription>
          Thanks, your answers are on their way. We’ll email you a private link
          to your page within {MADE_FOR_YOU_TIME}. You pay nothing until you’ve
          seen it.
        </AlertDescription>
      </Alert>
    );
  }

  const error = sendProblem(send.error);

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        const said = (name: string) => String(form.get(name) ?? '');
        send.mutate({
          name: said('name'),
          email: said('email'),
          company: said('company'),
          message: madeForYouMessage({
            teach: said('teach'),
            lessons: said('lessons'),
            now: said('now'),
            button: said('button'),
          }),
        });
      }}
      className="flex flex-col gap-4"
    >
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor={`${id}-name`}>Your name</FieldLabel>
          <Input
            id={`${id}-name`}
            name="name"
            required
            maxLength={200}
            autoComplete="name"
          />
        </Field>
        <Field>
          <FieldLabel htmlFor={`${id}-email`}>Your email</FieldLabel>
          <Input
            id={`${id}-email`}
            name="email"
            type="email"
            required
            maxLength={320}
            autoComplete="email"
          />
        </Field>
        <Field>
          <FieldLabel htmlFor={`${id}-teach`}>
            What do you teach, and to whom?
          </FieldLabel>
          <Input
            id={`${id}-teach`}
            name="teach"
            required
            maxLength={500}
            placeholder="Algebra and geometry, grades 8 to 11"
          />
        </Field>
        <Field>
          <FieldLabel htmlFor={`${id}-lessons`}>
            Your lessons, prices and free times
          </FieldLabel>
          <Textarea
            id={`${id}-lessons`}
            name="lessons"
            rows={4}
            maxLength={3000}
            placeholder="45 minutes, $40. Free Mondays and Wednesdays after 4."
          />
        </Field>
        <Field>
          <FieldLabel htmlFor={`${id}-now`}>
            Where do parents find you now?
          </FieldLabel>
          <Input
            id={`${id}-now`}
            name="now"
            maxLength={500}
            placeholder="A link, or “nowhere yet”"
          />
        </Field>
        <Field>
          <FieldLabel htmlFor={`${id}-button`}>
            What should your main button do?
          </FieldLabel>
          <NativeSelect id={`${id}-button`} name="button">
            {MAIN_BUTTONS.map((one) => (
              <NativeSelectOption key={one}>{one}</NativeSelectOption>
            ))}
          </NativeSelect>
        </Field>
      </FieldGroup>
      {/* Left empty by people; bots tend to fill it. */}
      <div aria-hidden className="hidden">
        <label htmlFor={`${id}-company`}>Company</label>
        <input
          id={`${id}-company`}
          name="company"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>
      {error && <Alert variant="destructive">{error}</Alert>}
      <p className="text-lv-text-2 text-small m-0">
        You can also write to{' '}
        <a
          href={`mailto:${contact.general}`}
          className="text-lv-link underline underline-offset-2"
        >
          {contact.general}
        </a>
        .
      </p>
      <p className="text-lv-text-2 text-small m-0">
        We use your answers to make your page and write to you about it. The{' '}
        <Link
          href="/privacy"
          className="text-lv-link underline underline-offset-2"
        >
          privacy policy
        </Link>{' '}
        says how we handle what you send.
      </p>
      <Button
        type="submit"
        loading={send.isPending}
        className="self-start px-6"
      >
        {send.isPending ? 'Sending…' : 'Ask for my page'}
      </Button>
    </form>
  );
}
