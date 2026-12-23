document.addEventListener('DOMContentLoaded', () => {
  const txData = populateReceiptDetails();
  const smsStatus = new URLSearchParams(window.location.search).get('sms');
  if (smsStatus) {
    const messages = {
      accepted: 'SMS confirmation accepted for delivery.',
      failed: 'SMS confirmation could not be sent; the simulated transaction is still recorded.',
      'not-configured': 'SMS is not configured yet.',
      offline: 'No internet connection; SMS confirmation was not sent.',
      unknown: 'SMS status is unknown. Check your phone before retrying.',
    };
    if (messages[smsStatus]) showSaveToast(messages[smsStatus]);
  }
  initReceiptActions(txData);
  initQrPreviewModal(txData);
  initReceiptBannerCarousel({
    autoPlayMs: 3500,
    swipeThresholdPx: 45,
  });
});

function formatTimestamp(date) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}/${pad(date.getMonth() + 1)}/${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

function generateTxNumber(prefix = '', randomDigitCount = 0) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let result = prefix;
  for (let i = 0; i < randomDigitCount; i += 1) {
    result += Math.floor(Math.random() * 10);
  }
  while (result.length < 10) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

function populateReceiptDetails() {
  const params = new URLSearchParams(window.location.search);

  const rawTotal = parseFloat(params.get('total') || '51.00');
  const formattedTotal = Number.isNaN(rawTotal) ? '51.00' : Math.abs(rawTotal).toFixed(2);
  const receiverName = params.get('name') || 'Adisu';
  const txTime = params.get('time') || formatTimestamp(new Date());
  const txNumber = params.get('tx') || (
    window.TelebirrWallet
      ? window.TelebirrWallet.generateTransactionNumber(receiverName)
      : generateTxNumber()
  );

  const amountEl = document.getElementById('receiptAmount');
  const timeEl = document.getElementById('receiptTime');
  const toEl = document.getElementById('receiptTo');
  const numEl = document.getElementById('receiptNumber');

  if (amountEl) amountEl.textContent = `-${formattedTotal}`;
  if (timeEl) timeEl.textContent = txTime;
  if (toEl) toEl.textContent = receiverName;
  if (numEl) numEl.textContent = txNumber;

  return {
    amount: `-${formattedTotal}`,
    currency: 'ETB',
    time: txTime,
    type: 'Transfer Money',
    to: receiverName,
    number: txNumber,
  };
}

function initReceiptActions(txData) {
  const finishedBtn = document.getElementById('finishedBtn');
  const downloadBtn = document.getElementById('downloadReceiptBtn');
  const shareBtn = document.getElementById('shareReceiptBtn');

  if (finishedBtn) {
    finishedBtn.addEventListener('click', () => {
      window.location.href = 'index.html';
    });
  }

  if (downloadBtn) {
    downloadBtn.addEventListener('click', () => {
      downloadReceiptPng(txData);
    });
  }

  if (shareBtn) {
    shareBtn.addEventListener('click', async () => {
      const shareText = `telebirr Receipt\nStatus: Successful\nAmount: ${txData.amount} ETB\nTransaction To: ${txData.to}\nTransaction Time: ${txData.time}\nTransaction Number: ${txData.number}`;
      if (navigator.share) {
        try {
          await navigator.share({
            title: 'telebirr Transaction Receipt',
            text: shareText,
          });
        } catch (_) {}
      } else if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareText);
      }
    });
  }
}

function showSaveToast(message) {
  const toast = document.getElementById('receiptSaveToast');
  if (!toast) return;
  toast.textContent = message;
  toast.hidden = false;
  window.clearTimeout(showSaveToast._timer);
  showSaveToast._timer = window.setTimeout(() => {
    toast.hidden = true;
  }, 2800);
}

function loadQrAssetImage(src = 'assets/icons/payment-qr.png') {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

/**
 * Generates and downloads a full Telebirr receipt PNG matching the screenshot layout,
 * embedding the QR image from assets/icons/payment-qr.png, and shows a bottom toast.
 */
async function downloadReceiptPng(txData) {
  const canvas = document.createElement('canvas');
  canvas.width = 760;
  canvas.height = 1320;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // 1. Crisp white background
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // 2. Green checkmark circle
  ctx.fillStyle = '#8CC63F';
  ctx.beginPath();
  ctx.arc(380, 128, 48, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(356, 129);
  ctx.lineTo(373, 146);
  ctx.lineTo(405, 111);
  ctx.stroke();

  // 3. "Successful"
  ctx.fillStyle = '#8CC63F';
  ctx.font = '400 28px Roboto, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Successful', 380, 220);

  // 4. "Payment Method" + "-13.00 (ETB)"
  ctx.fillStyle = '#6B7280';
  ctx.font = '400 24px Roboto, sans-serif';
  ctx.fillText('Payment Method', 380, 294);

  ctx.fillStyle = '#14171C';
  ctx.font = '700 58px Roboto, sans-serif';
  ctx.fillText(`${txData.amount} (ETB)`, 380, 366);

  // 5. Horizontal divider
  ctx.strokeStyle = '#ECEEF2';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(46, 424);
  ctx.lineTo(714, 424);
  ctx.stroke();

  // 6. Transaction metadata rows
  const rows = [
    ['Transaction Time:', txData.time],
    ['Transaction Type:', txData.type],
    ['Transaction To:', txData.to],
    ['Transaction Number:', txData.number],
  ];

  let y = 486;
  rows.forEach(([label, val]) => {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#8C929C';
    ctx.font = '400 25px Roboto, sans-serif';
    ctx.fillText(label, 46, y);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#1F242B';
    ctx.font = '500 25px Roboto, sans-serif';
    ctx.fillText(val, 714, y);
    y += 72;
  });

  // 7. Gray-framed QR image from assets + "Payment QR Code" label
  const frameSize = 350;
  const frameX = (canvas.width - frameSize) / 2;
  const frameY = 795;

  ctx.fillStyle = '#F2F3F5';
  drawRoundedRect(ctx, frameX, frameY, frameSize, frameSize, 22);
  ctx.fill();

  const qrImg = await loadQrAssetImage('assets/icons/payment-qr.png');
  const qrPad = 38;
  const qrSize = frameSize - qrPad * 2;
  const qrX = frameX + qrPad;
  const qrY = frameY + qrPad;

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(qrX, qrY, qrSize, qrSize);

  if (qrImg) {
    ctx.drawImage(qrImg, qrX, qrY, qrSize, qrSize);
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = '#6B7280';
  ctx.font = '400 24px Roboto, sans-serif';
  ctx.fillText('Payment QR Code', 380, frameY + frameSize + 58);

  // 8. Trigger download + bottom toast
  const fileName = `telebirr-receipt-${txData.number}.png`;
  const link = document.createElement('a');
  link.download = fileName;
  link.href = canvas.toDataURL('image/png');
  document.body.appendChild(link);
  link.click();
  link.remove();

  showSaveToast(`Image saved as ${fileName}`);
}

function initQrPreviewModal(txData) {
  const qrBtn = document.getElementById('receiptQrBtn');
  if (!qrBtn) return;

  qrBtn.addEventListener('click', () => {
    const query = new URLSearchParams({
      tx: txData.number,
      to: txData.to,
      total: txData.amount.replace(/^-/, ''),
    });
    window.location.href = `qr-code.html?${query.toString()}`;
  });
}

/**
 * Looping swipeable + auto-advancing banner carousel for Receipt screen.
 */
function initReceiptBannerCarousel({ autoPlayMs = 3500, swipeThresholdPx = 45 }) {
  const viewport = document.getElementById('receiptBannerViewport');
  const track = document.getElementById('receiptBannerTrack');
  const dots = Array.from(document.querySelectorAll('#receiptBannerDots .receipt-banner-dot'));

  if (!viewport || !track) return;

  const originalSlides = Array.from(track.children);
  const slideCount = originalSlides.length;
  if (slideCount < 2) return;

  const firstClone = originalSlides[0].cloneNode(true);
  const lastClone = originalSlides[slideCount - 1].cloneNode(true);
  firstClone.setAttribute('aria-hidden', 'true');
  lastClone.setAttribute('aria-hidden', 'true');

  track.appendChild(firstClone);
  track.insertBefore(lastClone, originalSlides[0]);

  let virtualIndex = 1;
  let startX = 0;
  let currentDeltaX = 0;
  let movedDistance = 0;
  let isDragging = false;
  let autoTimer = null;

  const getSlideWidth = () => viewport.getBoundingClientRect().width;

  function setPosition(index, animate = true) {
    track.classList.toggle('is-dragging', !animate);
    track.style.transform = `translate3d(${-(index * getSlideWidth())}px, 0, 0)`;

    if (!animate) {
      track.getBoundingClientRect();
      track.classList.remove('is-dragging');
    }

    let realIndex = (index - 1) % slideCount;
    if (realIndex < 0) realIndex += slideCount;
    dots.forEach((dot, idx) => dot.classList.toggle('is-active', idx === realIndex));
  }

  const goToNext = () => {
    virtualIndex += 1;
    setPosition(virtualIndex, true);
  };

  const goToPrev = () => {
    virtualIndex -= 1;
    setPosition(virtualIndex, true);
  };

  track.addEventListener('transitionend', () => {
    if (virtualIndex >= slideCount + 1) {
      virtualIndex = 1;
      setPosition(virtualIndex, false);
    } else if (virtualIndex <= 0) {
      virtualIndex = slideCount;
      setPosition(virtualIndex, false);
    }
  });

  dots.forEach((dot) => {
    dot.addEventListener('click', () => {
      virtualIndex = Number(dot.dataset.index) + 1;
      setPosition(virtualIndex, true);
      startAutoPlay();
    });
  });

  function onPointerDown(e) {
    if (autoTimer) clearInterval(autoTimer);
    isDragging = true;
    startX = e.touches ? e.touches[0].clientX : e.clientX;
    currentDeltaX = 0;
    movedDistance = 0;
    track.classList.add('is-dragging');
  }

  function onPointerMove(e) {
    if (!isDragging) return;
    const x = e.touches ? e.touches[0].clientX : e.clientX;
    currentDeltaX = x - startX;
    movedDistance = Math.max(movedDistance, Math.abs(currentDeltaX));
    track.style.transform = `translate3d(${-(virtualIndex * getSlideWidth()) + currentDeltaX}px, 0, 0)`;
  }

  function onPointerUp() {
    if (!isDragging) return;
    isDragging = false;
    track.classList.remove('is-dragging');

    if (currentDeltaX <= -swipeThresholdPx) goToNext();
    else if (currentDeltaX >= swipeThresholdPx) goToPrev();
    else setPosition(virtualIndex, true);

    currentDeltaX = 0;
    startAutoPlay();
  }

  viewport.addEventListener('touchstart', onPointerDown, { passive: true });
  viewport.addEventListener('touchmove', onPointerMove, { passive: true });
  viewport.addEventListener('touchend', onPointerUp);

  viewport.addEventListener('mousedown', onPointerDown);
  window.addEventListener('mousemove', onPointerMove);
  window.addEventListener('mouseup', onPointerUp);

  // Attach click handlers to all slides (including cloned slides)
  track.querySelectorAll('.receipt-banner-slide').forEach((slide) => {
    slide.style.cursor = 'pointer';
    slide.addEventListener('click', () => {
      if (movedDistance >= 10) return;
      const adType = slide.dataset.ad;
      if (adType === 'zemen') {
        window.location.href = 'zemen-loading.html';
      } else if (adType === 'fayda') {
        window.location.href = 'upgrade-level.html';
      }
    });
  });

  function startAutoPlay() {
    if (autoTimer) clearInterval(autoTimer);
    autoTimer = window.setInterval(goToNext, autoPlayMs);
  }

  window.addEventListener('resize', () => setPosition(virtualIndex, false));

  setPosition(virtualIndex, false);
  startAutoPlay();
}