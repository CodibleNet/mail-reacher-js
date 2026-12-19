# Next.js App Router example

Install `@mail-reacher/next@^0.1.1` and set `MAILREACHER_API_KEY` in your server environment. Use a key with `emails:send` from an active environment without a provider.

In `src/app/actions.ts`, create a server action for a local preview.

```ts
'use server';

import { createMailReacher } from '@mail-reacher/next';

export async function previewWelcome() {
  const mail = createMailReacher({ expectedMode: 'simulation' });
  const { data } = await mail.sendEmail({
    to: 'ada@example.com',
    subject: 'Welcome to Sunday Post',
    html: '<h1>Welcome, Ada!</h1>',
  });
  return data.status;
}
```

Check for `simulated` and open **Email previews**. Authenticate and authorize callers before exposing a Server Action to users.
