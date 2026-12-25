const { sendSms: sendWithSmsEthiopia } = require('./providers/smsethiopia');

const SEND_COOLDOWN_MS = 30000;
const sentTransactions = new Map();
const lastSendByIp = new Map();

function respond(res, status, body) {
  return res.status(status).json(body);
}

function normalizeEthiopianPhone(value) {
  const digits = String(value || '').replace(/\D/g, '');
  if (/^251[79]\d{8}$/.test(digits)) return digits;
  if (/^0[79]\d{8}$/.test(digits)) return `251${digits.slice(1)}`;
  if (/^[79]\d{8}$/.test(digits)) return `251${digits}`;
  return null;
}

function readTransaction(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null;

  const recipientName = String(body.recipientName || '')
    .replace(/[\u0000-\u001f\u007f]/g, '')
    .trim();
  const amountText = String(body.amount || '');
  const totalText = String(body.total || '');
  const transactionId = String(body.transactionId || '').toUpperCase();

  if (!recipientName || recipientName.length > 40) return null;
  if (!/^\d{1,8}(?:\.\d{1,2})?$/.test(amountText)) return null;
  if (!/^\d{1,8}(?:\.\d{1,2})?$/.test(totalText)) return null;
  if (!/^[A-Z0-9]{10}$/.test(transactionId)) return null;

  const amount = Number(amountText);
  const total = Number(totalText);
  if (!Number.isFinite(amount) || !Number.isFinite(total) || amount <= 0) return null;
  if (Math.abs(total - (amount + 2)) >= 0.005) return null;

  return {
    recipientName,
    amount: amount.toFixed(2),
    total: total.toFixed(2),
    transactionId,
  };
}

function getClientIp(req) {
  const forwardedFor = req.headers['x-forwarded-for'];
  if (typeof forwardedFor === 'string' && forwardedFor) {
    return forwardedFor.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

function pruneMaps(now) {
  for (const [transactionId, sentAt] of sentTransactions) {
    if (now - sentAt > 24 * 60 * 60 * 1000) sentTransactions.delete(transactionId);
  }
  for (const [ip, sentAt] of lastSendByIp) {
    if (now - sentAt > SEND_COOLDOWN_MS) lastSendByIp.delete(ip);
  }
}

function formatTransactionTime(date) {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Africa/Addis_Ababa',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).format(date).replace(',', '');
}

async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return respond(res, 405, { code: 'METHOD_NOT_ALLOWED' });
  }

  const expectedOrigin = process.env.SMS_APP_ORIGIN;
  if (!expectedOrigin || req.headers.origin !== expectedOrigin) {
    return respond(res, 403, { code: 'ORIGIN_NOT_ALLOWED' });
  }

  const providerName = process.env.SMS_PROVIDER || 'smsethiopia';
  const apiKey = process.env.SMSETHIOPIA_API_KEY;
  const phone = normalizeEthiopianPhone(process.env.SMS_OWNER_PHONE);
  if (
    process.env.SMS_ENABLED !== 'true' ||
    providerName !== 'smsethiopia' ||
    !apiKey ||
    !phone
  ) {
    return respond(res, 503, { code: 'SMS_NOT_CONFIGURED' });
  }

  const transaction = readTransaction(req.body);
  if (!transaction) {
    return respond(res, 400, { code: 'INVALID_TRANSACTION' });
  }

  const now = Date.now();
  pruneMaps(now);
  if (sentTransactions.has(transaction.transactionId)) {
    return respond(res, 200, { accepted: true, duplicate: true });
  }

  const clientIp = getClientIp(req);
  const lastSentAt = lastSendByIp.get(clientIp) || 0;
  if (now - lastSentAt < SEND_COOLDOWN_MS) {
    return respond(res, 429, { code: 'SMS_RATE_LIMITED' });
  }

  const ownerName = String(process.env.SMS_OWNER_NAME || 'Abel')
    .replace(/[\u0000-\u001f\u007f]/g, '')
    .trim()
    .slice(0, 40) || 'there';
  const serviceFee = (Number(transaction.total) - Number(transaction.amount)).toFixed(2);
  const timestamp = formatTransactionTime(new Date(now));
  const text = `Dear ${ownerName},\nYou transferred ETB ${transaction.amount} to ${transaction.recipientName} Dagnaw (2519****2646) on ${timestamp}. Your transaction number is ${transaction.transactionId}. The service fee is  ETB 1.87 and 15% VAT on the service fee is ETB 0.13. Your current E-Money Account  balance is ETB ${transaction.total}.\n\nThank you for trying the telebirr demo.`;
  try {
    const provider = await sendWithSmsEthiopia({ apiKey, phone, text });
    if (!provider.accepted) {
      return respond(res, 502, { code: 'SMS_PROVIDER_REJECTED' });
    }

    sentTransactions.set(transaction.transactionId, now);
    lastSendByIp.set(clientIp, now);
    return respond(res, 200, { accepted: true });
  } catch (error) {
    console.error('SMSEthiopia request failed:', error.name || 'UnknownError');
    return respond(res, 502, { code: 'SMS_PROVIDER_UNAVAILABLE' });
  }
}

module.exports = handler;
