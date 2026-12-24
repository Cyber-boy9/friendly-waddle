const { afterEach, test } = require('node:test');
const assert = require('node:assert/strict');
const handler = require('../api/sms/transaction');

const originalEnv = { ...process.env };
const originalFetch = global.fetch;

function configureSms() {
  process.env.SMS_ENABLED = 'true';
  process.env.SMS_PROVIDER = 'smsethiopia';
  process.env.SMSETHIOPIA_API_KEY = 'test-key';
  process.env.SMS_OWNER_NAME = 'Firafis';
  process.env.SMS_OWNER_PHONE = '0912345678';
  process.env.SMS_APP_ORIGIN = 'https://friendly-waddle-ten.vercel.app';
}

function createRequest({ body, origin = 'https://friendly-waddle-ten.vercel.app', ip = '192.0.2.1', method = 'POST' } = {}) {
  return {
    method,
    body,
    headers: {
      origin,
      'x-forwarded-for': ip,
    },
    socket: {},
  };
}

function createResponse() {
  return {
    statusCode: 200,
    headers: {},
    body: null,
    setHeader(name, value) {
      this.headers[name] = value;
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
}

function transaction(transactionId = 'DL28AB1234') {
  return {
    recipientName: 'Fasika',
    amount: '10.00',
    total: '12.00',
    transactionId,
  };
}

afterEach(() => {
  for (const key of Object.keys(process.env)) {
    if (!(key in originalEnv)) delete process.env[key];
  }
  Object.assign(process.env, originalEnv);
  global.fetch = originalFetch;
});

test('rejects requests from a different origin without calling the provider', async () => {
  configureSms();
  let fetchCalled = false;
  global.fetch = async () => { fetchCalled = true; };
  const res = createResponse();

  await handler(createRequest({ origin: 'https://attacker.example', body: transaction() }), res);

  assert.equal(res.statusCode, 403);
  assert.equal(fetchCalled, false);
});

test('fails closed until SMS is explicitly enabled and configured', async () => {
  configureSms();
  process.env.SMS_ENABLED = 'false';
  let fetchCalled = false;
  global.fetch = async () => { fetchCalled = true; };
  const res = createResponse();

  await handler(createRequest({ body: transaction(), ip: '192.0.2.2' }), res);

  assert.equal(res.statusCode, 503);
  assert.equal(res.body.code, 'SMS_NOT_CONFIGURED');
  assert.equal(fetchCalled, false);
});

test('sends a simulated confirmation only to the configured owner number', async () => {
  configureSms();
  let requestedUrl;
  let requestedOptions;
  global.fetch = async (url, options) => {
    requestedUrl = url;
    requestedOptions = options;
    return {
      ok: true,
      json: async () => ({ sent: true, id: 'provider-message-id' }),
    };
  };
  const res = createResponse();

  await handler(createRequest({
    body: { ...transaction(), phone: '09119999999', pin: '654321' },
    ip: '192.0.2.3',
  }), res);

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.accepted, true);
  assert.equal(requestedUrl, 'https://smsethiopia.com/api/v2/sms/send');
  assert.equal(requestedOptions.headers.KEY, 'test-key');
  assert.equal(JSON.parse(requestedOptions.body).msisdn, '251912345678');
  assert.match(JSON.parse(requestedOptions.body).text, /^DEMO \/ SIMULATED - no real money moved\./);
  assert.match(JSON.parse(requestedOptions.body).text, /Dear Firafis,/);
  assert.match(JSON.parse(requestedOptions.body).text, /You transferred ETB 10\.00 to Fasika on \d{2}\/\d{2}\/\d{4} \d{2}:\d{2}:\d{2}\./);
  assert.match(JSON.parse(requestedOptions.body).text, /transaction number is DL28AB1234/);
  assert.match(JSON.parse(requestedOptions.body).text, /service fee is ETB 2\.00/);
  assert.match(JSON.parse(requestedOptions.body).text, /total demo debit is ETB 12\.00/);
  assert.match(JSON.parse(requestedOptions.body).text, /Thank you for trying the telebirr demo\./);
  assert.doesNotMatch(requestedOptions.body, /654321|09119999999/);
});

test('does not send the same transaction reference twice in a warm instance', async () => {
  configureSms();
  let calls = 0;
  global.fetch = async () => {
    calls += 1;
    return { ok: true, json: async () => ({ status: 'ACCEPTED', id: 0 }) };
  };
  const body = transaction('DL28CD5678');
  const first = createResponse();
  const duplicate = createResponse();

  await handler(createRequest({ body, ip: '192.0.2.4' }), first);
  await handler(createRequest({ body, ip: '192.0.2.4' }), duplicate);

  assert.equal(first.statusCode, 200);
  assert.equal(duplicate.statusCode, 200);
  assert.equal(duplicate.body.duplicate, true);
  assert.equal(calls, 1);
});
