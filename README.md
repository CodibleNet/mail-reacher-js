# Mail-Reacher for JavaScript and TypeScript

Preview the welcome email your app sends to [Mail-Reacher](https://mail-reacher.com/), then use the same server-side code to deliver through your email provider. The SDK uses the built-in Fetch API and has no runtime dependencies.

[Try a simulation](https://mail-reacher.com/register?intent=simulation&utm_source=partner&utm_medium=referral&utm_campaign=js_sdk_readme) · [API quickstart](https://mail-reacher.com/docs#quickstart) · [npm](https://www.npmjs.com/package/@mail-reacher/sdk)

## Preview an email without delivering it

In Mail-Reacher, choose an active environment **without an assigned provider**. Create a key with the `emails:send` permission and set `MAILREACHER_API_KEY` in your server environment. Keep the key out of client code and version control.

Use Node.js 22 or later. The simulation guard requires version **0.1.1 or later** of the SDK and any adapter you use.

```bash
npm install @mail-reacher/sdk@^0.1.1
```

Save the following as `preview.mjs` and run `node preview.mjs`.

```js
import { MailReacher } from '@mail-reacher/sdk';

const mail = new MailReacher({
  apiKey: process.env.MAILREACHER_API_KEY,
  expectedMode: 'simulation',
});

const { data } = await mail.emails.send({
  to: 'ada@example.com',
  fromEmail: 'hello@example.com',
  fromName: 'Sunday Post',
  subject: 'Welcome to Sunday Post',
  html: '<h1>Welcome, Ada!</h1><p>Your first issue arrives on Sunday.</p>',
});

console.log(data.status);
```

You should see `simulated`. Open **Email previews** in your Mail-Reacher project and select **Welcome to Sunday Post** to see the rendered HTML. A simulation uses no sending quota.

Setting `expectedMode: 'simulation'` on the client protects every request. You can also set it on an individual message. The HTTP spelling `expected_mode` is accepted in both places. If a provider is assigned, the API rejects a guarded request with HTTP 409 and `simulation_required`. An environment name or key prefix alone cannot guarantee a preview.

For real delivery, use a separate environment with a [connected provider](https://mail-reacher.com/docs#providers), an authorized sender and a new client without the guard. Test with an address you control.

## Choose a server integration

| Package | Use it for |
| --- | --- |
| [`@mail-reacher/sdk`](packages/sdk) | Sending HTML or a stored template from JavaScript or TypeScript |
| [`@mail-reacher/next`](packages/next) | Next.js Server Actions and Route Handlers |
| [`@mail-reacher/nodemailer`](packages/nodemailer) | A transport for an existing Nodemailer app |
| [`@mail-reacher/tanstack-start`](packages/tanstack-start) | TanStack Start server functions |

## Development

```bash
yarn install --frozen-lockfile
yarn typecheck
yarn build
yarn test
```

Tests use a local Fetch stub. No Mail-Reacher account or API key is required.

## Publishing

Keep the four package versions and the adapters' SDK dependencies in sync. Run **Publish packages** with `dry_run=true` to inspect the archives. Publishing a GitHub release or running the workflow on `main` with `dry_run=false` publishes missing versions to npm. Versions already on the registry are skipped.

Each package authorizes `CodibleNet/mail-reacher-js` and the workflow file `publish.yml` through [npm trusted publishing](https://docs.npmjs.com/trusted-publishers/). The GitHub-hosted job uses a short-lived OIDC identity with `id-token: write`. If the workflow file is renamed, update the trusted publisher for all four packages before the next release.
