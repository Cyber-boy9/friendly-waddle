const CACHE_NAME = 'telebirr-wallet-cache-v13';
const APP_SHELL = [
  './',
  'index.html',
  'manifest.webmanifest',
  'pwa.js',
  'app.js',
  'wallet.js',
  'style.css',
  'notification.html',
  'notification.css',
  'notification.js',
  'payment.html',
  'payment.css',
  'payment.js',
  'qr-code.html',
  'qr-code.css',
  'qr-code.js',
  'receipt.html',
  'receipt.css',
  'receipt.js',
  'search.html',
  'search.css',
  'search.js',
  'send-amount.html',
  'send-amount.css',
  'send-amount.js',
  'send-individual.html',
  'send-individual.css',
  'send-individual.js',
  'upgrade-level.html',
  'upgrade-level.css',
  'upgrade-level.js',
  'zemen-loading.html',
  'zemen-loading.css',
  'zemen-loading.js',
  'assets/banners/fayda.jpg',
  'assets/banners/zemenn.jpg',
  'assets/icons/Send.png',
  'assets/icons/awash.jpeg',
  'assets/icons/cash.png',
  'assets/icons/cbe.jpeg',
  'assets/icons/charging.jpg',
  'assets/icons/dashen.jpeg',
  'assets/icons/driver.png',
  'assets/icons/ecommerce.png',
  'assets/icons/ethio-logo.png',
  'assets/icons/fayda.jpg',
  'assets/icons/financing.jpg',
  'assets/icons/merchant.jpg',
  'assets/icons/package.png',
  'assets/icons/payment-qr.png',
  'assets/icons/promotion.png',
  'assets/icons/pwa-icon.svg',
  'assets/icons/siinqee.jpeg',
  'assets/icons/system.png',
  'assets/icons/telebirr-logo.png',
  'assets/icons/tolo.png',
  'assets/icons/traffic.jpeg',
  'assets/icons/transaction.png',
  'assets/icons/transfer.jpg',
  'assets/icons/zemen.jpeg',
  'assets/icons/zemenn.jpg',
  'assets/logos/ethio-logo.png',
  'assets/logos/telebirr-logo.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((cacheNames) => Promise.all(
        cacheNames
          .filter((cacheName) => cacheName.startsWith('telebirr-wallet-cache-') && cacheName !== CACHE_NAME)
          .map((cacheName) => caches.delete(cacheName))
      ))
      .then(() => self.clients.claim())
  );
});

async function fetchFont(request) {
  const cache = await caches.open(CACHE_NAME);
  let response;
  try {
    response = await fetch(request);
  } catch (error) {
    const cachedResponse = await cache.match(request);
    if (cachedResponse) return cachedResponse;
    throw error;
  }

  if (response.ok || response.type === 'opaque') {
    try {
      await cache.put(request, response.clone());
    } catch (error) {
      console.warn('Unable to cache a font for offline use:', error);
    }
  }
  return response;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const requestUrl = new URL(request.url);
  const isFontRequest =
    requestUrl.origin === 'https://fonts.googleapis.com' ||
    requestUrl.origin === 'https://fonts.gstatic.com';

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(async () => {
        const cache = await caches.open(CACHE_NAME);
        const cachedPage = await cache.match(request, { ignoreSearch: true });
        return cachedPage || cache.match(new URL('index.html', self.registration.scope));
      })
    );
    return;
  }

  if (requestUrl.origin === self.location.origin) {
    event.respondWith(
      caches.open(CACHE_NAME).then((cache) =>
        cache.match(request).then((cachedResponse) => cachedResponse || fetch(request))
      )
    );
    return;
  }

  if (isFontRequest) {
    event.respondWith(fetchFont(request));
  }
});
