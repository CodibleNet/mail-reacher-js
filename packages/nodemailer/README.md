# @mail-reacher/nodemailer

Use [Mail-Reacher](https://mail-reacher.com/docs#quickstart) as a Nodemailer transport. Create an `emails:send` key for an active environment without a provider and set `MAILREACHER_API_KEY` on your server.

```bash
npm install nodemailer @mail-reacher/nodemailer@^0.1.1
```

```ts
import nodemailer from 'nodemailer';
import { mailReacherTransport } from '@mail-reacher/nodemailer';

const transporter = nodemailer.createTransport(
  mailReacherTransport({
    apiKey: process.env.MAILREACHER_API_KEY!,
    expectedMode: 'simulation',
  }),
);

const info = await transporter.sendMail({
  from: 'hello@example.com',
  to: { name: 'Ada', address: 'ada@example.com' },
  subject: 'Welcome to Sunday Post',
  html: '<h1>Welcome, Ada!</h1>',
});

console.log(info.messageId);
```

Open **Email previews** to inspect the message. The guard applies to every message on this transport. If a provider is assigned, the API rejects the request with HTTP 409.

Include an HTML body. Use plain email addresses or Nodemailer address objects. This adapter does not forward attachments. It treats custom headers as metadata.
