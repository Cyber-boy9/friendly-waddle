const API_URL = 'https://smsethiopia.com/api/v2/sms/send';

async function sendSms({ apiKey, phone, text }) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        KEY: apiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ msisdn: phone, text }),
      signal: controller.signal,
    });
    const result = await response.json().catch(() => ({}));
    const accepted = response.ok && (
      result.sent === true ||
      result.status === 'ACCEPTED' ||
      /accepted for delivery/i.test(result.description || '')
    );

    return {
      accepted,
      messageId: result.id === undefined || result.id === null ? null : String(result.id),
    };
  } finally {
    clearTimeout(timeout);
  }
}

module.exports = { sendSms };
