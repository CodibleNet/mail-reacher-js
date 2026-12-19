import assert from 'node:assert/strict';
import test from 'node:test';
import { MailReacher, MailReacherError, toApiPayload } from '@mail-reacher/sdk';
import { createMailReacher as createNext } from '@mail-reacher/next';
import { createMailReacher as createStart } from '@mail-reacher/tanstack-start';
import { mailReacherTransport } from '@mail-reacher/nodemailer';

const welcome = {
  to: 'ada@example.com',
  fromEmail: 'hello@example.com',
  fromName: 'Sunday Post',
  subject: 'Welcome to Sunday Post',
  html: '<h1>Welcome, Ada!</h1><p>Your first issue arrives on Sunday.</p>',
};

function mockApi(status = 201, body = { data: { id: 'preview-1', status: 'simulated' } }) {
  const calls = [];
  const options = {
    apiKey: 'example-only',
    baseUrl: 'https://test.invalid/',
    fetch: async (url, init) => {
      calls.push({ url, ...init, body: JSON.parse(init.body) });
      return Response.json(body, { status });
    },
  };
  return { calls, options };
}

test('the preview request carries the simulation guard and the expected payload', async () => {
  const { calls, options } = mockApi();
  const client = new MailReacher(options);
  const response = await client.emails.send({ ...welcome, expectedMode: 'simulation' });

  assert.equal(response.data.status, 'simulated');
  assert.equal(calls.length, 1);
  assert.equal(calls[0].method, 'POST');
  assert.equal(calls[0].url, 'https://test.invalid/api/emails/send');
  assert.equal(calls[0].headers.Authorization, 'Bearer example-only');
  assert.deepEqual(calls[0].body, {
    expected_mode: 'simulation',
    to: welcome.to,
    from_email: welcome.fromEmail,
    from_name: welcome.fromName,
    subject: welcome.subject,
    html: welcome.html,
  });
});

test('the fields in the API quickstart reach the server, including disabled tracking', async () => {
  const { calls, options } = mockApi();
  const client = new MailReacher(options);
  const fields = {
    tag: 'welcome',
    content: { key: 'welcome-email', revision: 'v1', locale: 'en' },
    tracking: { mode: 'off' },
  };
  await client.emails.send({ ...welcome, ...fields, expectedMode: 'simulation' });
  assert.equal(calls[0].body.expected_mode, 'simulation');
  assert.equal(calls[0].body.tag, fields.tag);
  assert.deepEqual(calls[0].body.content, fields.content);
  assert.deepEqual(calls[0].body.tracking, { mode: 'off' });
});

test('the HTTP spelling of the guard is honored on clients and individual messages', async () => {
  const { calls, options } = mockApi();
  for (const create of [options => new MailReacher(options), createNext, createStart]) {
    const guarded = create({ ...options, expected_mode: 'simulation' });
    const normal = create(options);
    if (guarded instanceof MailReacher) {
      await guarded.emails.send(welcome);
      await normal.emails.send({ ...welcome, expected_mode: 'simulation' });
    } else {
      await guarded.sendEmail(welcome);
      await normal.sendEmail({ ...welcome, expected_mode: 'simulation' });
    }
  }
  assert.equal(calls.length, 6);
  for (const call of calls) assert.equal(call.body.expected_mode, 'simulation');
});

test('invalid mode options cannot silently drop the guard or send a request', async () => {
  const { calls, options } = mockApi();
  assert.throws(() => new MailReacher({ ...options, expected_mode: null }), TypeError);
  const client = new MailReacher(options);
  await assert.rejects(client.emails.send({ ...welcome, expectedMode: 'test' }), TypeError);
  assert.equal(calls.length, 0);
});

test('a provider mismatch raises a 409 and never retries without the guard', async () => {
  const { calls, options } = mockApi(409, { error: 'simulation_required', message: 'Provider assigned' });
  const client = new MailReacher({ ...options, expectedMode: 'simulation' });
  await assert.rejects(client.emails.send(welcome), (error) => {
    assert.ok(error instanceof MailReacherError);
    assert.equal(error.status, 409);
    assert.equal(error.body.error, 'simulation_required');
    return true;
  });
  assert.equal(calls.length, 1);
  assert.equal(calls[0].body.expected_mode, 'simulation');
});

test('normal requests keep their delivery mode and wrap a single named recipient in a list', async () => {
  const { calls, options } = mockApi();
  const client = new MailReacher(options);
  const ada = { email: welcome.to, name: 'Ada' };
  await client.emails.send({ ...welcome, to: ada });
  assert.equal('expected_mode' in calls[0].body, false);
  assert.deepEqual(calls[0].body.to, [ada]);
  assert.deepEqual(toApiPayload({ to: [ada, 'grace@example.com'] }).to, [ada, 'grace@example.com']);
});

for (const [name, create] of [['Next.js', createNext], ['TanStack Start', createStart]]) {
  test(name + ' forwards client and per-message guards to the SDK', async () => {
    const { calls, options } = mockApi();
    await create(options).sendEmail({ ...welcome, expectedMode: 'simulation' });
    await create({ ...options, expectedMode: 'simulation' }).sendTemplate({
      to: welcome.to, templateId: 42, variables: { name: 'Ada' },
    });
    assert.equal(calls[0].body.expected_mode, 'simulation');
    assert.deepEqual(calls[1].body, {
      to: welcome.to, expected_mode: 'simulation', template_id: 42, variables: { name: 'Ada' },
    });
  });
}

test('Nodemailer supports transport and per-message guards, including address objects', async () => {
  const { calls, options } = mockApi();
  const data = { to: { name: 'Ada', address: welcome.to }, html: Buffer.from(welcome.html) };
  for (const [transport, message] of [
    [mailReacherTransport({ ...options, expectedMode: 'simulation' }), data],
    [mailReacherTransport(options), { ...data, expectedMode: 'simulation' }],
    [mailReacherTransport({ ...options, expected_mode: 'simulation' }), data],
    [mailReacherTransport(options), { ...data, expected_mode: 'simulation' }],
  ]) {
    const info = await new Promise((resolve, reject) => {
      transport.send({ data: message }, (error, info) => error ? reject(error) : resolve(info));
    });
    assert.equal(info.messageId, 'preview-1');
  }
  assert.equal(calls.length, 4);
  for (const call of calls) {
    assert.equal(call.body.expected_mode, 'simulation');
    assert.deepEqual(call.body.to, [{ name: 'Ada', email: welcome.to }]);
    assert.equal(call.body.html, welcome.html);
  }
});
