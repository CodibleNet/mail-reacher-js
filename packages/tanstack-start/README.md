# @mail-reacher/tanstack-start

Use [Mail-Reacher](https://mail-reacher.com/docs#quickstart) in a TanStack Start server function. Create an `emails:send` key for an active environment without a provider and set `MAILREACHER_API_KEY` on the server.

```bash
npm install @mail-reacher/tanstack-start@^0.1.1
```

Create the client inside a server handler so the key stays on the server.

```ts
import { createServerFn } from '@tanstack/react-start';
import { createMailReacher } from '@mail-reacher/tanstack-start';

export const previewWelcome = createServerFn({ method: 'POST' }).handler(async () => {
  const mail = createMailReacher({ expectedMode: 'simulation' });
  const { data } = await mail.sendEmail({
    to: 'ada@example.com',
    subject: 'Welcome to Sunday Post',
    html: '<h1>Welcome, Ada!</h1>',
  });
  return data.status;
});
```

Open **Email previews** to inspect the simulated welcome message. If a provider is connected, the API rejects the request with HTTP 409. Authorize the caller before exposing any server function that sends mail.
