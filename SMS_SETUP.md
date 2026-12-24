# SMS confirmation setup

The PWA requests one SMS after a simulated transfer is recorded locally. The API sends only to `SMS_OWNER_PHONE`; a recipient's phone number and the entered PIN are never sent to the SMS provider. The API key stays in Vercel and is sent only from the server to SMSEthiopia for authentication. The message clearly states that the transfer is simulated.

## Vercel environment variables

In the Vercel project settings, add these variables for the Production environment:

- `SMS_ENABLED`: `true` to enable sending; leave `false` until you are ready.
- `SMS_PROVIDER`: `smsethiopia`
- `SMSETHIOPIA_API_KEY`: your provider API key (keep it in Vercel, never in the repository or PWA).
- `SMS_OWNER_NAME`: the name used in the demo greeting, such as `Firafis`.
- `SMS_OWNER_PHONE`: your own Ethiopian mobile number, such as `2519XXXXXXXX`.
- `SMS_APP_ORIGIN`: the exact origin users open, for example `https://friendly-waddle-ten.vercel.app` (no trailing slash).

Redeploy after changing environment variables. Leave SMS disabled until the API key and destination number are configured and the destination is whitelisted with SMSEthiopia. The app does not send SMS while offline. A provider acceptance is not a guarantee of handset delivery. Messages are labeled as demo/simulated, show the service fee used by the app and total demo debit, and omit tax and current-balance claims because the app does not calculate those separately or authoritatively.

## Provider integration

`api/sms/transaction.js` owns validation and message policy; `api/sms/providers/` contains provider adapters. To switch providers later, add an adapter with the same `sendSms({ apiKey, phone, text })` interface and select it through `SMS_PROVIDER`.

The endpoint locks the recipient to the server-side owner number, checks the exact app origin, validates amount/reference fields, suppresses duplicate transaction references in a warm function instance, and applies a best-effort per-IP cooldown. The in-memory suppression is not shared across serverless instances or restarts, and an origin check is not user authentication. Because this public demo has no account login and transfers are client-simulated, configure platform-level rate limiting/authentication before enabling paid SMS or sharing it broadly; otherwise someone could consume your SMS credits by repeatedly triggering messages to your number.

## Local checks

Run the API tests with `node --test test/sms-transaction.test.js`. To run the app locally with the Vercel function routes, use the Vercel CLI and local environment variables; never commit a real `.env` file.
