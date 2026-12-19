# @mail-reacher/next

Use [Mail-Reacher](https://mail-reacher.com/docs#quickstart) in a Next.js Server Action or Route Handler. Create an `emails:send` key for an active environment without a provider. Set `MAILREACHER_API_KEY` in your server environment. Never prefix it with `NEXT_PUBLIC_`.

```bash
npm install @mail-reacher/next@^0.1.1
```

```ts
import { createMailReacher } from '@mail-reacher/next';

const mail = createMailReacher({ expectedMode: 'simulation' });

const { data } = await mail.sendEmail({
  to: 'ada@example.com',
  subject: 'Welcome to Sunday Post',
  html: '<h1>Welcome, Ada!</h1>',
});

console.log(data.status);
```

Open **Email previews** to find the simulated message. If a provider is assigned, the API rejects the request with HTTP 409.

For an existing template, use `mail.sendTemplate({ to: 'ada@example.com', templateId: 42, variables: { name: 'Ada' } })` with your project's template ID.

[Next.js App Router example](https://github.com/CodibleNet/mail-reacher-js/tree/main/examples/next-app-router)
