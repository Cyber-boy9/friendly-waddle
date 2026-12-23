document.addEventListener('DOMContentLoaded', () => {
  initReceiverInfo();
  initBackAndNote();
  initBuiltInKeypad();
  initPinModal();
});

async function sendOwnerTransferSms(payload) {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 12000);

  try {
    const response = await fetch('/api/sms/transaction', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    const result = await response.json().catch(() => ({}));
    if (response.ok && result.accepted) return 'accepted';
    if (result.code === 'SMS_NOT_CONFIGURED') return 'not-configured';
    return 'failed';
  } catch {
    return 'unknown';
  } finally {
    window.clearTimeout(timeout);
  }
}

function generateFallbackTransactionId() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return Array.from({ length: 10 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
}

function initReceiverInfo() {
  const nameEl = document.getElementById('receiverName');
  const phoneEl = document.getElementById('receiverPhone');
  const params = new URLSearchParams(window.location.search);

  const phoneParam = params.get('phone');
  const nameParam = params.get('name');

  if (phoneEl && phoneParam) {
    phoneEl.textContent = phoneParam.replace(/^\+/, '');
  }

  if (nameEl) {
    if (nameParam && nameParam.trim()) {
      nameEl.textContent = nameParam.trim();
    } else if (phoneParam && window.TelebirrWallet) {
      nameEl.textContent = window.TelebirrWallet.lookupContactName(phoneParam);
    } else if (phoneParam) {
      nameEl.textContent = 'telebirr User';
    }
  }
}

function initBackAndNote() {
  const backBtn = document.getElementById('amountBackBtn');
  const addNoteBtn = document.getElementById('addNoteBtn');
  const noteWrap = document.getElementById('noteInputWrap');
  const noteInput = document.getElementById('noteInput');

  if (backBtn) {
    backBtn.addEventListener('click', () => {
      if (window.history.length > 1) {
        window.history.back();
      } else {
        window.location.href = 'send-individual.html';
      }
    });
  }

  if (addNoteBtn && noteWrap && noteInput) {
    addNoteBtn.addEventListener('click', () => {
      noteWrap.hidden = false;
      addNoteBtn.hidden = true;
      noteInput.focus();
    });
  }
}

function initBuiltInKeypad() {
  const keypadDock = document.getElementById('keypadDock');
  const hideKeypadBtn = document.getElementById('hideKeypadBtn');
  const amountFieldTrigger = document.getElementById('amountFieldTrigger');
  const blankReopenZone = document.getElementById('blankReopenZone');
  const amountDisplay = document.getElementById('amountDisplay');
  const backspaceKey = document.getElementById('backspaceKey');
  const okKey = document.getElementById('okKey');

  if (!keypadDock || !amountDisplay || !okKey) return;

  let rawAmount = '';

  function showKeypad() {
    keypadDock.classList.remove('is-hidden');
    amountDisplay.focus({ preventScroll: true });
  }

  function hideKeypad() {
    keypadDock.classList.add('is-hidden');
    amountDisplay.blur();
  }

  function normalizeAmount(value) {
    const commaCount = (value.match(/,/g) || []).length;
    const normalizedValue = value.includes('.')
      ? value.replace(/,/g, '')
      : commaCount === 1
        ? value.replace(',', '.')
        : value.replace(/,/g, '');
    const normalized = normalizedValue.replace(/[^\d.]/g, '');
    const decimalIndex = normalized.indexOf('.');
    const integerPart = (decimalIndex === -1 ? normalized : normalized.slice(0, decimalIndex))
      .replace(/\D/g, '')
      .slice(0, 10);

    if (decimalIndex === -1 || integerPart.length >= 10) return integerPart;

    const maxDecimalPlaces = Math.min(2, 9 - integerPart.length);
    const fractionalPart = normalized.slice(decimalIndex + 1).replace(/\D/g, '').slice(0, maxDecimalPlaces);
    return `${integerPart}.${fractionalPart}`;
  }

  function syncAmountUI() {
    amountDisplay.value = rawAmount;
    amountDisplay.setSelectionRange(rawAmount.length, rawAmount.length);
    const numericVal = parseFloat(rawAmount);
    const isValid = !Number.isNaN(numericVal) && numericVal > 0;
    okKey.disabled = !isValid;
  }

  amountDisplay.addEventListener('input', () => {
    rawAmount = normalizeAmount(amountDisplay.value);
    syncAmountUI();
  });

  if (hideKeypadBtn) {
    hideKeypadBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      hideKeypad();
    });
  }

  if (amountFieldTrigger) {
    amountFieldTrigger.addEventListener('click', showKeypad);
  }

  if (blankReopenZone) {
    blankReopenZone.addEventListener('click', showKeypad);
  }

  document.querySelectorAll('.keypad-grid .key-btn[data-key]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.key;

      if (key === '.') {
        if (rawAmount.includes('.')) return;
        rawAmount = rawAmount === '' ? '0.' : `${rawAmount}.`;
        syncAmountUI();
        return;
      }

      // Limit decimal precision to 2 places (santim)
      const parts = rawAmount.split('.');
      if (parts.length === 2 && parts[1].length >= 2) return;

      // Cap overall length
      if (rawAmount.length >= 10) return;

      // Prevent leading duplicate zeros like "00"
      if (rawAmount === '0' && key === '0') return;
      if (rawAmount === '0' && key !== '.') {
        rawAmount = key;
        syncAmountUI();
        return;
      }

      rawAmount += key;
      syncAmountUI();
    });
  });

  if (backspaceKey) {
    backspaceKey.addEventListener('click', () => {
      rawAmount = rawAmount.slice(0, -1);
      syncAmountUI();
    });
  }

  const loadingBackdrop = document.getElementById('sendLoadingBackdrop');
  const loadingModal = document.getElementById('sendLoadingModal');
  const sheetBackdrop = document.getElementById('confirmSheetBackdrop');
  const confirmSheet = document.getElementById('confirmSheet');
  const closeSheetBtn = document.getElementById('closeSheetBtn');
  const confirmSendBtn = document.getElementById('confirmSendBtn');
  const errorEl = document.getElementById('sheetErrorMsg');

  function getFeeAmount(originalNum) {
    if (originalNum <= 0) return 0;
    return window.TelebirrWallet ? window.TelebirrWallet.SERVICE_FEE_ETB : 2.0;
  }

  function getCurrentBalance() {
    return window.TelebirrWallet ? window.TelebirrWallet.loadState().balance : 3000.0;
  }

  function openConfirmationSheet(originalNum) {
    const feeNum = getFeeAmount(originalNum);
    const totalNum = Number((originalNum + feeNum).toFixed(2));
    const currentBalance = getCurrentBalance();
    const hasEnoughBalance = totalNum <= currentBalance;

    const receiverName = document.getElementById('receiverName')?.textContent.trim() || 'Receiver';
    const titleEl = document.getElementById('sheetRecipientTitle');
    const totalEl = document.getElementById('sheetTotalAmount');
    const origEl = document.getElementById('sheetOriginalAmount');
    const feeEl = document.getElementById('sheetServiceFee');
    const availEl = document.getElementById('sheetAvailableBalance');

    if (titleEl) titleEl.textContent = `Send Money to ${receiverName}`;
    if (totalEl) totalEl.textContent = totalNum.toFixed(2);
    if (origEl) origEl.textContent = `${originalNum.toFixed(2)}ETB`;
    if (feeEl) feeEl.textContent = `${feeNum.toFixed(2)}ETB`;
    if (availEl) availEl.textContent = `(Available Balance:${currentBalance.toFixed(2)}ETB)`;

    if (errorEl) {
      errorEl.hidden = hasEnoughBalance;
      errorEl.textContent = 'Insufficient balance';
    }
    if (confirmSendBtn) {
      confirmSendBtn.disabled = !hasEnoughBalance;
    }

    if (sheetBackdrop) sheetBackdrop.hidden = false;
    if (confirmSheet) confirmSheet.hidden = false;
  }

  function closeConfirmationSheet() {
    if (sheetBackdrop) sheetBackdrop.hidden = true;
    if (confirmSheet) confirmSheet.hidden = true;
  }

  if (closeSheetBtn) closeSheetBtn.addEventListener('click', closeConfirmationSheet);
  if (sheetBackdrop) sheetBackdrop.addEventListener('click', closeConfirmationSheet);

  if (confirmSendBtn) {
    confirmSendBtn.addEventListener('click', () => {
      if (confirmSendBtn.disabled) return;
      const originalNum = parseFloat(rawAmount || '0');
      const totalNum = Number((originalNum + getFeeAmount(originalNum)).toFixed(2));
      const currentBalance = getCurrentBalance();

      if (totalNum > currentBalance) {
        if (errorEl) {
          errorEl.hidden = false;
          errorEl.textContent = 'Insufficient balance';
        }
        confirmSendBtn.disabled = true;
        return;
      }

      closeConfirmationSheet();
      window.dispatchEvent(
        new CustomEvent('telebirr:openPinForTransfer', {
          detail: {
            originalAmount: originalNum,
            totalAmount: totalNum.toFixed(2),
          },
        })
      );
    });
  }

  okKey.addEventListener('click', () => {
    if (okKey.disabled) return;
    const originalNum = parseFloat(rawAmount);
    if (Number.isNaN(originalNum) || originalNum <= 0) return;

    okKey.disabled = true;
    if (loadingBackdrop) loadingBackdrop.hidden = false;
    if (loadingModal) loadingModal.hidden = false;

    window.setTimeout(() => {
      if (loadingBackdrop) loadingBackdrop.hidden = true;
      if (loadingModal) loadingModal.hidden = true;
      syncAmountUI();
      openConfirmationSheet(originalNum);
    }, 1800);
  });

  syncAmountUI();
}

function initPinModal() {
  const pinBackdrop = document.getElementById('pinBackdrop');
  const pinModalLayer = document.getElementById('pinModalLayer');
  const closePinBtn = document.getElementById('closePinBtn');
  const pinTotalAmount = document.getElementById('pinTotalAmount');
  const pinBoxes = Array.from(document.querySelectorAll('#pinBoxes .pin-box'));
  const pinKeys = Array.from(document.querySelectorAll('.pin-keypad .pin-key[data-pin-key]'));
  const pinBackspaceBtn = document.getElementById('pinBackspaceBtn');
  const sheetTotalAmount = document.getElementById('sheetTotalAmount');
  const amountDisplay = document.getElementById('amountDisplay');
  const loadingBackdrop = document.getElementById('sendLoadingBackdrop');
  const loadingModal = document.getElementById('sendLoadingModal');

  if (!pinBackdrop || !pinModalLayer) return;

  let pinDigits = [];

  function renderPinBoxes() {
    pinBoxes.forEach((box, idx) => {
      box.classList.toggle('is-filled', idx < pinDigits.length);
    });
  }

  function openPinModal() {
    pinDigits = [];
    renderPinBoxes();
    if (pinTotalAmount && sheetTotalAmount) {
      pinTotalAmount.textContent = sheetTotalAmount.textContent.trim();
    }
    pinBackdrop.hidden = false;
    pinModalLayer.hidden = false;
  }

  function closePinModal() {
    pinDigits = [];
    renderPinBoxes();
    pinBackdrop.hidden = true;
    pinModalLayer.hidden = true;
  }

  window.addEventListener('telebirr:openPinForTransfer', openPinModal);

  if (closePinBtn) closePinBtn.addEventListener('click', closePinModal);
  if (pinBackdrop) pinBackdrop.addEventListener('click', closePinModal);

  pinKeys.forEach((keyBtn) => {
    keyBtn.addEventListener('click', () => {
      if (pinDigits.length >= 6) return;
      pinDigits.push(keyBtn.dataset.pinKey);
      renderPinBoxes();

      if (pinDigits.length === 6) {
        const originalNum = parseFloat(amountDisplay ? amountDisplay.value.trim() : '0');
        const receiverName = document.getElementById('receiverName')?.textContent.trim() || 'Receiver';
        const receiverPhone = document.getElementById('receiverPhone')?.textContent.trim() || '';

        window.setTimeout(() => {
          closePinModal();
          if (loadingBackdrop) loadingBackdrop.hidden = false;
          if (loadingModal) loadingModal.hidden = false;

          window.setTimeout(async () => {
            const txResult = window.TelebirrWallet
              ? window.TelebirrWallet.recordTransfer({
                  name: receiverName,
                  phone: receiverPhone,
                  amount: originalNum,
                })
              : {
                  ok: true,
                  totalAmount: (originalNum + 2).toFixed(2),
                  receiverName,
                };

            if (txResult.ok) {
              const transferName = txResult.receiverName || receiverName;
              const totalAmount = txResult.totalAmount || (pinTotalAmount ? pinTotalAmount.textContent.trim() : '0.00');
              const transactionId = window.TelebirrWallet
                ? window.TelebirrWallet.generateTransactionNumber(transferName)
                : generateFallbackTransactionId();
              const smsStatus = navigator.onLine
                ? await sendOwnerTransferSms({
                    amount: originalNum.toFixed(2),
                    total: totalAmount,
                    recipientName: transferName,
                    transactionId,
                  })
                : 'offline';
              if (loadingBackdrop) loadingBackdrop.hidden = true;
              if (loadingModal) loadingModal.hidden = true;
              const receiptParams = new URLSearchParams({
                name: transferName,
                total: totalAmount,
                tx: transactionId,
                sms: smsStatus,
              });
              window.location.href = `receipt.html?${receiptParams.toString()}`;
            } else {
              if (loadingBackdrop) loadingBackdrop.hidden = true;
              if (loadingModal) loadingModal.hidden = true;
            }
          }, 1800);
        }, 200);
      }
    });
  });

  if (pinBackspaceBtn) {
    pinBackspaceBtn.addEventListener('click', () => {
      if (!pinDigits.length) return;
      pinDigits.pop();
      renderPinBoxes();
    });
  }
}
