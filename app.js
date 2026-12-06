document.addEventListener('DOMContentLoaded', () => {
  syncWalletBalance();
  initBalanceToggles();
  initLanguageDropdown();
  initNotificationNavigation();
  initCashInOutModal();
  initSendMoneyModal();
  initSearchNavigation();
  initLoopingBannerCarousel({
    autoPlayMs: 3500,
    swipeThresholdPx: 45,
  });
  handleServiceQueryParam();
});

/**
 * Navigates to dedicated search.html when the top search button is tapped.
 */
function initSearchNavigation() {
  const searchBtn = document.getElementById('searchBtn');
  if (!searchBtn) return;

  searchBtn.addEventListener('click', () => {
    window.location.href = 'search.html';
  });
}

/**
 * Highlights or triggers a service card if navigated back via ?service=<id>.
 */
function handleServiceQueryParam() {
  const params = new URLSearchParams(window.location.search);
  const serviceId = params.get('service');
  if (!serviceId) return;

  const targetCard = document.querySelector(`.service-card[data-service="${serviceId}"]`);
  if (!targetCard) return;

  const scrollViewport = document.getElementById('scrollViewport');
  if (scrollViewport) {
    targetCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  targetCard.classList.add('is-highlighted');
  window.setTimeout(() => {
    targetCard.classList.remove('is-highlighted');
  }, 1200);
}

/**
 * Applies a given visibility state to a target balance element and its toggle button.
 */
function applyTargetVisibility(btn, target, isVisible) {
  const rawVal = window.TelebirrWallet && target.id === 'main-balance'
    ? window.TelebirrWallet.loadState().balance.toFixed(2)
    : target.dataset.value;

  if (rawVal !== undefined) {
    target.dataset.value = rawVal;
  }

  if (isVisible) {
    target.textContent = rawVal ?? target.textContent;
    target.classList.add('is-revealed');
    btn.classList.add('is-open');
  } else {
    target.textContent = '******';
    target.classList.remove('is-revealed');
    btn.classList.remove('is-open');
  }
}

/**
 * Toggles masked/revealed balances, swaps closed/open eye icons, and persists state.
 */
function initBalanceToggles() {
  const savedVisible = window.TelebirrWallet
    ? window.TelebirrWallet.loadState().balanceVisible
    : false;

  document.querySelectorAll('.eye-toggle').forEach((btn) => {
    const target = document.getElementById(btn.dataset.target);
    if (!target) return;

    // Restore saved visibility on load
    applyTargetVisibility(btn, target, savedVisible);

    btn.addEventListener('click', () => {
      const nextVisible = target.textContent.includes('*');
      applyTargetVisibility(btn, target, nextVisible);

      if (window.TelebirrWallet) {
        window.TelebirrWallet.setBalanceVisible(nextVisible);
      }
    });
  });
}

/**
 * Opens the Cash In/Out choice modal ("Deposit Cash" / "Withdraw Cash") with dimmed backdrop.
 */
function initCashInOutModal() {
  const cashCard = document.querySelector('.service-card[data-service="cash-in-out"]');
  const modal = document.getElementById('cashInOutModal');
  const backdrop = document.getElementById('cashInOutBackdrop');

  if (!cashCard || !modal || !backdrop) return;

  const options = Array.from(modal.querySelectorAll('.cash-modal-option'));

  function openCashModal() {
    modal.hidden = false;
    backdrop.hidden = false;
  }

  function closeCashModal() {
    modal.hidden = true;
    backdrop.hidden = true;
  }

  cashCard.addEventListener('click', (e) => {
    e.stopPropagation();
    openCashModal();
  });

  options.forEach((opt) => {
    opt.addEventListener('click', () => {
      const target = opt.dataset.cashTarget;
      closeCashModal();
      document.dispatchEvent(
        new CustomEvent('telebirr:cashInOutSelect', {
          detail: { target },
        })
      );
      // Ready to route later, e.g.:
      // window.location.href = `cash-${target}.html`;
    });
  });

  backdrop.addEventListener('click', closeCashModal);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.hidden) {
      closeCashModal();
    }
  });
}

/**
 * Opens the Send Money choice modal ("To Individual" / "To Group") with dimmed backdrop.
 */
function initSendMoneyModal() {
  const sendCard = document.querySelector('.service-card[data-service="send-money"]');
  const modal = document.getElementById('sendMoneyModal');
  const backdrop = document.getElementById('sendMoneyBackdrop');

  if (!sendCard || !modal || !backdrop) return;

  const options = Array.from(modal.querySelectorAll('.send-modal-option'));

  function openSendModal() {
    modal.hidden = false;
    backdrop.hidden = false;
  }

  function closeSendModal() {
    modal.hidden = true;
    backdrop.hidden = true;
  }

  sendCard.addEventListener('click', (e) => {
    e.stopPropagation();
    openSendModal();
  });

  options.forEach((opt) => {
    opt.addEventListener('click', () => {
      const target = opt.dataset.sendTarget;
      closeSendModal();
      document.dispatchEvent(
        new CustomEvent('telebirr:sendMoneySelect', {
          detail: { target },
        })
      );
      if (target === 'individual') {
        window.location.href = 'send-individual.html';
      }
    });
  });

  backdrop.addEventListener('click', closeSendModal);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.hidden) {
      closeSendModal();
    }
  });
}

/**
 * Language dropdown popover toggle, selection, and Escape/backdrop dismiss.
 */
function initLanguageDropdown() {
  const langBtn = document.getElementById('langBtn');
  const langCodeLabel = document.getElementById('langCodeLabel');
  const langMenu = document.getElementById('langMenu');
  const langBackdrop = document.getElementById('langBackdrop');

  if (!langBtn || !langMenu || !langBackdrop) return;

  const options = Array.from(langMenu.querySelectorAll('.lang-option'));

  function openMenu() {
    langMenu.hidden = false;
    langBackdrop.hidden = false;
    langBtn.setAttribute('aria-expanded', 'true');
  }

  function closeMenu() {
    langMenu.hidden = true;
    langBackdrop.hidden = true;
    langBtn.setAttribute('aria-expanded', 'false');
  }

  langBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = !langMenu.hidden;
    if (isOpen) {
      closeMenu();
    } else {
      openMenu();
    }
  });

  options.forEach((option) => {
    option.addEventListener('click', () => {
      options.forEach((opt) => {
        const active = opt === option;
        opt.classList.toggle('is-selected', active);
        opt.setAttribute('aria-checked', String(active));
      });

      if (langCodeLabel && option.dataset.code) {
        langCodeLabel.textContent = option.dataset.code;
      }

      document.documentElement.lang = option.dataset.lang || 'en';
      document.dispatchEvent(
        new CustomEvent('telebirr:languageChange', {
          detail: {
            lang: option.dataset.lang,
            label: option.textContent.trim(),
            code: option.dataset.code,
          },
        })
      );

      closeMenu();
    });
  });

  langBackdrop.addEventListener('click', closeMenu);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !langMenu.hidden) {
      closeMenu();
    }
  });
}

/**
 * Looping swipeable + auto-advancing banner carousel with pagination dots.
 */
function initLoopingBannerCarousel({ autoPlayMs = 3500, swipeThresholdPx = 45 }) {
  const viewport = document.getElementById('bannerViewport');
  const track = document.getElementById('bannerTrack');
  const dots = Array.from(document.querySelectorAll('#bannerDots .banner-dot'));

  if (!viewport || !track) return;

  const originalSlides = Array.from(track.children);
  const slideCount = originalSlides.length;
  if (slideCount < 2) return;

  // Clone first and last slides for seamless infinite looping in both directions
  const firstClone = originalSlides[0].cloneNode(true);
  const lastClone = originalSlides[slideCount - 1].cloneNode(true);
  firstClone.setAttribute('aria-hidden', 'true');
  lastClone.setAttribute('aria-hidden', 'true');

  track.appendChild(firstClone);
  track.insertBefore(lastClone, originalSlides[0]);

  const allSlides = Array.from(track.children);
  let virtualIndex = 1; // Starts at first real slide (index 1 after prepended lastClone)
  let startX = 0;
  let currentDeltaX = 0;
  let isDragging = false;
  let autoTimer = null;

  function getSlideStepWidth() {
    const firstSlide = allSlides[0];
    if (!firstSlide) return viewport.clientWidth;
    const styles = window.getComputedStyle(firstSlide);
    const marginRight = parseFloat(styles.marginRight) || 0;
    return firstSlide.getBoundingClientRect().width + marginRight;
  }

  function setPosition(index, animate = true) {
    if (!animate) {
      track.classList.add('is-dragging');
    } else {
      track.classList.remove('is-dragging');
    }

    const offset = -(index * getSlideStepWidth());
    track.style.transform = `translate3d(${offset}px, 0, 0)`;

    if (!animate) {
      track.getBoundingClientRect();
      track.classList.remove('is-dragging');
    }

    updateDots(index);
  }

  function updateDots(currentVirtualIndex) {
    let realIndex = (currentVirtualIndex - 1) % slideCount;
    if (realIndex < 0) realIndex += slideCount;

    dots.forEach((dot, idx) => {
      dot.classList.toggle('is-active', idx === realIndex);
    });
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
      const targetRealIdx = Number(dot.dataset.index);
      virtualIndex = targetRealIdx + 1;
      setPosition(virtualIndex, true);
      restartAutoPlay();
    });
  });

  function onPointerDown(e) {
    stopAutoPlay();
    isDragging = true;
    startX = e.touches ? e.touches[0].clientX : e.clientX;
    currentDeltaX = 0;
    track.classList.add('is-dragging');
  }

  function onPointerMove(e) {
    if (!isDragging) return;
    const x = e.touches ? e.touches[0].clientX : e.clientX;
    currentDeltaX = x - startX;
    const baseOffset = -(virtualIndex * getSlideStepWidth());
    track.style.transform = `translate3d(${baseOffset + currentDeltaX}px, 0, 0)`;
  }

  function onPointerUp() {
    if (!isDragging) return;
    isDragging = false;
    track.classList.remove('is-dragging');

    if (currentDeltaX <= -swipeThresholdPx) {
      goToNext();
    } else if (currentDeltaX >= swipeThresholdPx) {
      goToPrev();
    } else {
      setPosition(virtualIndex, true);
    }

    currentDeltaX = 0;
    restartAutoPlay();
  }

  viewport.addEventListener('touchstart', onPointerDown, { passive: true });
  viewport.addEventListener('touchmove', onPointerMove, { passive: true });
  viewport.addEventListener('touchend', onPointerUp);

  viewport.addEventListener('mousedown', onPointerDown);
  window.addEventListener('mousemove', onPointerMove);
  window.addEventListener('mouseup', onPointerUp);

  function startAutoPlay() {
    stopAutoPlay();
    autoTimer = window.setInterval(goToNext, autoPlayMs);
  }

  function stopAutoPlay() {
    if (autoTimer) {
      clearInterval(autoTimer);
      autoTimer = null;
    }
  }

  function restartAutoPlay() {
    startAutoPlay();
  }

  window.addEventListener('resize', () => {
    setPosition(virtualIndex, false);
  });

  setPosition(virtualIndex, false);
  startAutoPlay();
}

function initNotificationNavigation() {
  const notifBtn = document.getElementById('notifBtn');
  if (!notifBtn) return;

  notifBtn.addEventListener('click', () => {
    window.location.href = 'notification.html';
  });
}

function syncWalletBalance() {
  if (!window.TelebirrWallet) return;
  const state = window.TelebirrWallet.loadState();
  const mainBalEl = document.getElementById('main-balance');
  if (!mainBalEl) return;

  const formatted = state.balance.toFixed(2);
  mainBalEl.dataset.value = formatted;

  if (state.balanceVisible) {
    mainBalEl.textContent = formatted;
    mainBalEl.classList.add('is-revealed');
  } else {
    mainBalEl.textContent = '******';
    mainBalEl.classList.remove('is-revealed');
  }
}
