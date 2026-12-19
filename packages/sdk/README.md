# @mail-reacher/sdk

Official JavaScript and TypeScript client for [Mail-Reacher](https://mail-reacher.com/). Send transactional email from a server using the built-in Fetch API.

## Preview a welcome email

[Create a simulation environment](https://mail-reacher.com/register?intent=simulation&utm_source=partner&utm_medium=referral&utm_campaign=js_sdk_readme) with no provider assigned. Create a key with `emails:send` and set `MAILREACHER_API_KEY` on the server.

```bash
npm install @mail-reacher/sdk@^0.1.1
```

```ts
import { MailReacher } from '@mail-reacher/sdk';

const mail = new MailReacher({
  apiKey: process.env.MAILREACHER_API_KEY!,
  expectedMode: 'simulation',
});

const { data } = await mail.emails.send({
  to: { email: 'ada@example.com', name: 'Ada' },
  fromEmail: 'hello@example.com',
  subject: 'Welcome to Sunday Post',
  html: '<h1>Welcome, Ada!</h1><p>Your first issue arrives on Sunday.</p>',
});

console.log(data.status);
```

Look for `simulated` and open **Email previews** in your project. The guard applies to all messages on this client. You can also set `expectedMode` on a single send. If a provider is connected, the API returns HTTP 409 and `simulation_required`.

For a stored template, replace `html` with the numeric `templateId` from your project and pass any `variables` it uses. Keep production credentials separate.

[API quickstart](https://mail-reacher.com/docs#quickstart) · [Framework integrations](https://github.com/CodibleNet/mail-reacher-js#choose-a-server-integration)
