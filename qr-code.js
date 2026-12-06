document.addEventListener('DOMContentLoaded', () => {
  const backBtn = document.getElementById('qrBackBtn');
  const shareBtn = document.getElementById('qrShareBtn');
  const downloadBtn = document.getElementById('qrDownloadBtn');
  const qrImg = document.getElementById('qrCodeImage');
  const toastEl = document.getElementById('qrStatusToast');

  const params = new URLSearchParams(window.location.search);
  const txNumber = (params.get('tx') || 'RECEIPT').replace(/[^a-zA-Z0-9_-]/g, '');
  const txTo = params.get('to') || '';
  const txAmount = params.get('total') || '';

  // Allow custom asset override via ?qr=assets/icons/... if needed
  const customQrSrc = params.get('qr');
  if (qrImg && customQrSrc) {
    qrImg.src = customQrSrc;
  }

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    window.clearTimeout(showToast._t);
    showToast._t = window.setTimeout(() => {
      toastEl.hidden = true;
    }, 2200);
  }

  function goBack() {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      window.location.href = 'receipt.html';
    }
  }

  if (backBtn) backBtn.addEventListener('click', goBack);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') goBack();
  });

  async function getQrBlob() {
    if (!qrImg || !qrImg.src) return null;
    const response = await fetch(qrImg.src, { cache: 'no-store' });
    if (!response.ok) throw new Error('QR asset not found');
    return response.blob();
  }

  if (downloadBtn) {
    downloadBtn.addEventListener('click', async () => {
      const fileName = `telebirr-qr-${txNumber}.png`;
      try {
        const blob = await getQrBlob();
        if (!blob) return;
        const blobUrl = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = blobUrl;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(blobUrl), 1500);
        showToast('QR Code downloaded');
      } catch (_) {
        // Fallback direct link if opened over file:// protocol
        if (qrImg && qrImg.src) {
          const link = document.createElement('a');
          link.href = qrImg.src;
          link.download = fileName;
          document.body.appendChild(link);
          link.click();
          link.remove();
        }
      }
    });
  }

  if (shareBtn) {
    shareBtn.addEventListener('click', async () => {
      const summary = [
        'telebirr Payment QR Code',
        txTo ? `To: ${txTo}` : '',
        txAmount ? `Amount: ${txAmount} ETB` : '',
        txNumber ? `Transaction No: ${txNumber}` : '',
      ]
        .filter(Boolean)
        .join('\n');

      try {
        const blob = await getQrBlob();
        const fileName = `telebirr-qr-${txNumber}.png`;
        const file = blob ? new File([blob], fileName, { type: blob.type || 'image/png' }) : null;

        if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: 'Payment QR Code',
            text: summary,
            files: [file],
          });
          return;
        }
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }

      if (navigator.share) {
        try {
          await navigator.share({
            title: 'Payment QR Code',
            text: summary,
          });
          return;
        } catch (err) {
          if (err && err.name === 'AbortError') return;
        }
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(summary);
        showToast('QR details copied to clipboard');
      }
    });
  }
});
