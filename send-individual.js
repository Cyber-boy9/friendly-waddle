document.addEventListener('DOMContentLoaded', () => {
  initSendBackNavigation();
  initSendBannerCarousel({
    autoPlayMs: 3500,
    swipeThresholdPx: 45,
  });
  initPhoneForm();
  initRecentReceivers();
});

function initSendBackNavigation() {
  const backBtn = document.getElementById('sendBackBtn');
  if (!backBtn) return;

  const goBack = () => {
    const namePrompt = document.getElementById('receiverNameModal');
    if (namePrompt && !namePrompt.hidden) return;

    if (window.history.length > 1) {
      window.history.back();
    } else {
      window.location.href = 'index.html';
    }
  };

  backBtn.addEventListener('click', goBack);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') goBack();
  });
}

function initPhoneForm() {
  const mobileInput = document.getElementById('mobileInput');
  const nextBtn = document.getElementById('sendNextBtn');
  const pasteBtn = document.getElementById('pasteNumberBtn');
  const matchedNameEl = document.getElementById('matchedContactName');
  const loadingBackdrop = document.getElementById('sendLoadingBackdrop');
  const loadingModal = document.getElementById('sendLoadingModal');
  const nameBackdrop = document.getElementById('receiverNameBackdrop');
  const nameModal = document.getElementById('receiverNameModal');
  const nameForm = document.getElementById('receiverNameForm');
  const nameInput = document.getElementById('receiverNameInput');
  const nameError = document.getElementById('receiverNameError');
  const cancelNameBtn = document.getElementById('cancelReceiverNameBtn');

  if (!mobileInput || !nextBtn) return;

  let isProcessing = false;
  let pendingPhone = '';

  if (matchedNameEl) {
    matchedNameEl.textContent = '';
  }

  function syncNextState() {
    // Ethiopian mobile numbers after +251 are 9 digits (e.g. 9XXXXXXXX or 7XXXXXXXX)
    const digits = mobileInput.value.replace(/\D/g, '').slice(0, 9);
    mobileInput.value = digits;
    const isValid = digits.length >= 9;
    nextBtn.disabled = !isValid || isProcessing;
    nextBtn.classList.toggle('is-ready', isValid);
  }

  function showLoading() {
    isProcessing = true;
    nextBtn.disabled = true;
    if (loadingBackdrop) loadingBackdrop.hidden = false;
    if (loadingModal) loadingModal.hidden = false;
  }

  function hideLoading() {
    isProcessing = false;
    if (loadingBackdrop) loadingBackdrop.hidden = true;
    if (loadingModal) loadingModal.hidden = true;
    syncNextState();
  }

  function closeNamePrompt() {
    if (nameBackdrop) nameBackdrop.hidden = true;
    if (nameModal) nameModal.hidden = true;
    if (nameError) nameError.hidden = true;
  }

  function openNamePrompt(phone) {
    pendingPhone = phone;
    if (nameInput) nameInput.value = '';
    if (nameError) nameError.hidden = true;
    if (nameBackdrop) nameBackdrop.hidden = false;
    if (nameModal) nameModal.hidden = false;
    if (nameInput) nameInput.focus();
  }

  function continueToAmount(phone, receiverName) {
    if (!phone || !receiverName || isProcessing) return;
    isProcessing = true;
    showLoading();

    window.setTimeout(() => {
      hideLoading();
      document.dispatchEvent(
        new CustomEvent('telebirr:sendIndividualVerified', {
          detail: { phone: `+${phone}`, name: receiverName },
        })
      );
      window.location.href = `send-amount.html?phone=${encodeURIComponent(phone)}&name=${encodeURIComponent(receiverName)}`;
    }, 1800);
  }

  mobileInput.addEventListener('input', syncNextState);

  if (pasteBtn && navigator.clipboard && navigator.clipboard.readText) {
    pasteBtn.addEventListener('click', async () => {
      try {
        const text = await navigator.clipboard.readText();
        const cleaned = text.replace(/\D/g, '').replace(/^251/, '').slice(0, 9);
        mobileInput.value = cleaned;
        syncNextState();
        mobileInput.focus();
      } catch (_) {
        mobileInput.focus();
      }
    });
  }

  nextBtn.addEventListener('click', () => {
    if (nextBtn.disabled || isProcessing) return;

    const fullNumber = `251${mobileInput.value}`;
    const receiverName = window.TelebirrWallet
      ? window.TelebirrWallet.lookupContactName(mobileInput.value)
      : 'telebirr User';

    if (receiverName === 'telebirr User') {
      openNamePrompt(fullNumber);
      return;
    }

    continueToAmount(fullNumber, receiverName);
  });

  if (nameForm) {
    nameForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const receiverName = nameInput ? nameInput.value.trim() : '';
      if (!receiverName) {
        if (nameError) nameError.hidden = false;
        if (nameInput) nameInput.focus();
        return;
      }

      closeNamePrompt();
      continueToAmount(pendingPhone, receiverName);
    });
  }

  if (cancelNameBtn) {
    cancelNameBtn.addEventListener('click', closeNamePrompt);
  }
  if (nameBackdrop) {
    nameBackdrop.addEventListener('click', closeNamePrompt);
  }
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && nameModal && !nameModal.hidden) {
      closeNamePrompt();
    }
  });

  syncNextState();
}

function initRecentReceivers() {
  const listCard = document.getElementById('recentListCard');
  const emptyBox = document.getElementById('recentEmpty');
  const clearBtn = document.getElementById('clearRecentBtn');
  const mobileInput = document.getElementById('mobileInput');
  const nextBtn = document.getElementById('sendNextBtn');

  if (!listCard || !emptyBox) return;

  function getRecents() {
    if (!window.TelebirrWallet) return [];
    return window.TelebirrWallet.loadState().recents.slice(0, 5);
  }

  function renderRecents() {
    const recents = getRecents();
    listCard.innerHTML = '';

    if (!recents.length) {
      listCard.hidden = true;
      emptyBox.hidden = false;
      if (clearBtn) clearBtn.hidden = true;
      return;
    }

    listCard.hidden = false;
    emptyBox.hidden = true;
    if (clearBtn) clearBtn.hidden = false;

    recents.forEach((person) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'recent-item';

      btn.innerHTML = `
        <div class="recent-avatar" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="currentColor">
            <circle cx="12" cy="8.2" r="4.1" />
            <path d="M4.5 20.5c0-3.7 3.4-6.2 7.5-6.2s7.5 2.5 7.5 6.2v1H4.5v-1z" />
          </svg>
        </div>
        <span class="recent-name">${person.name}</span>
        <svg class="recent-chevron" viewBox="0 0 10 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M2 2L8 8L2 14" />
        </svg>
      `;

      btn.addEventListener('click', () => {
        if (mobileInput) {
          mobileInput.value = person.phone;
          mobileInput.dispatchEvent(new Event('input'));
        }
        if (nextBtn && !nextBtn.disabled) nextBtn.focus();
      });

      listCard.appendChild(btn);
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      if (window.TelebirrWallet) {
        const current = window.TelebirrWallet.loadState();
        window.TelebirrWallet.saveState({
          balance: current.balance,
          recents: [],
        });
      }
      renderRecents();
    });
  }

  renderRecents();
}

/**
 * Looping swipeable + auto-advancing banner carousel for Send Money to Individual.
 */
function initSendBannerCarousel({ autoPlayMs = 3500, swipeThresholdPx = 45 }) {
  const viewport = document.getElementById('sendBannerViewport');
  const track = document.getElementById('sendBannerTrack');
  const dots = Array.from(document.querySelectorAll('#sendBannerDots .send-banner-dot'));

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

  const allSlides = Array.from(track.children);
  let virtualIndex = 1;
  let startX = 0;
  let currentDeltaX = 0;
  let isDragging = false;
  let autoTimer = null;

  function getSlideWidth() {
    return viewport.getBoundingClientRect().width;
  }

  function setPosition(index, animate = true) {
    track.classList.toggle('is-dragging', !animate);
    const offset = -(index * getSlideWidth());
    track.style.transform = `translate3d(${offset}px, 0, 0)`;

    if (!animate) {
      track.getBoundingClientRect();
      track.classList.remove('is-dragging');
    }

    let realIndex = (index - 1) % slideCount;
    if (realIndex < 0) realIndex += slideCount;
    dots.forEach((dot, idx) => dot.classList.toggle('is-active', idx === realIndex));
  }

  function goToNext() {
    virtualIndex += 1;
    setPosition(virtualIndex, true);
  }

  function goToPrev() {
    virtualIndex -= 1;
    setPosition(virtualIndex, true);
  }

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
    track.classList.add('is-dragging');
  }

  function onPointerMove(e) {
    if (!isDragging) return;
    const x = e.touches ? e.touches[0].clientX : e.clientX;
    currentDeltaX = x - startX;
    const baseOffset = -(virtualIndex * getSlideWidth());
    track.style.transform = `translate3d(${baseOffset + currentDeltaX}px, 0, 0)`;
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

  function startAutoPlay() {
    if (autoTimer) clearInterval(autoTimer);
    autoTimer = window.setInterval(goToNext, autoPlayMs);
  }

  window.addEventListener('resize', () => setPosition(virtualIndex, false));

  setPosition(virtualIndex, false);
  startAutoPlay();
}
