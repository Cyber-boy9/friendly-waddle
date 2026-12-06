document.addEventListener('DOMContentLoaded', () => {
  renderPaymentCategories();
  initPaymentAccordion();
  initPaymentAdCarousel({
    autoPlayMs: 3500,
    swipeThresholdPx: 45,
  });
  initPaymentTopAndBottomNav();
});

/**
 * Repeatable category data structure.
 * Swap any `icon` path to match your files inside `assets/`.
 */
const PAYMENT_CATEGORIES = [
  {
    id: 'utility',
    title: 'Utility',
    defaultOpen: true,
    afterBanner: false,
    items: [
      { id: 'ethio-telecom', label: 'Pay Ethio telecom...', icon: 'assets/payments/ethio-telecom.png' },
      { id: 'electric-utility', label: 'Electric Utility', icon: 'assets/payments/electric-utility.png' },
      { id: 'addis-ababa-water', label: 'Addis Ababa ...', icon: 'assets/payments/aawsa.png' },
      { id: 'derash-water', label: 'Water Utility by...', icon: 'assets/payments/derash.png' },
      { id: 'we-water', label: 'Water Utility by...', icon: 'assets/payments/we-water.png' },
      { id: 'wm-general', label: 'W M GENERAL...', icon: 'assets/payments/wm-general.png' },
      { id: 'c-water', label: 'Water utility by...', icon: 'assets/payments/c-water.png' },
      { id: 'ethiopian-electric', label: 'Ethiopian Electric ...', icon: 'assets/payments/eep.png' },
      { id: 'websprix', label: 'WebSprix', icon: 'assets/payments/websprix.png' },
      { id: 'palaba-water', label: 'Water utility by...', icon: 'assets/payments/palaba.png' },
    ],
  },
  {
    id: 'tax-gov',
    title: 'Tax and Goverment Service',
    defaultOpen: false,
    afterBanner: false,
    items: [
      { id: 'tax-1', label: 'Service 1', icon: 'assets/payments/placeholder-1.png' },
      { id: 'tax-2', label: 'Service 2', icon: 'assets/payments/placeholder-2.png' },
      { id: 'tax-3', label: 'Service 3', icon: 'assets/payments/placeholder-3.png' },
      { id: 'tax-4', label: 'Service 4', icon: 'assets/payments/placeholder-4.png' },
    ],
  },
  {
    id: 'mesob',
    title: 'MESOB One-stop Service Center',
    defaultOpen: false,
    afterBanner: false,
    items: [
      { id: 'mesob-1', label: 'Service 1', icon: 'assets/payments/placeholder-1.png' },
      { id: 'mesob-2', label: 'Service 2', icon: 'assets/payments/placeholder-2.png' },
      { id: 'mesob-3', label: 'Service 3', icon: 'assets/payments/placeholder-3.png' },
      { id: 'mesob-4', label: 'Service 4', icon: 'assets/payments/placeholder-4.png' },
    ],
  },
  {
    id: 'transport',
    title: 'Transport Service',
    defaultOpen: false,
    afterBanner: false,
    items: [
      { id: 'transport-1', label: 'Service 1', icon: 'assets/payments/placeholder-1.png' },
      { id: 'transport-2', label: 'Service 2', icon: 'assets/payments/placeholder-2.png' },
      { id: 'transport-3', label: 'Service 3', icon: 'assets/payments/placeholder-3.png' },
      { id: 'transport-4', label: 'Service 4', icon: 'assets/payments/placeholder-4.png' },
    ],
  },
  {
    id: 'entertainment',
    title: 'Entertainment Service',
    defaultOpen: false,
    afterBanner: false,
    items: [
      { id: 'ent-1', label: 'Service 1', icon: 'assets/payments/placeholder-1.png' },
      { id: 'ent-2', label: 'Service 2', icon: 'assets/payments/placeholder-2.png' },
      { id: 'ent-3', label: 'Service 3', icon: 'assets/payments/placeholder-3.png' },
      { id: 'ent-4', label: 'Service 4', icon: 'assets/payments/placeholder-4.png' },
    ],
  },
  {
    id: 'ecommerce',
    title: 'E-commerce',
    defaultOpen: false,
    afterBanner: false,
    items: [
      { id: 'ecom-1', label: 'Service 1', icon: 'assets/payments/placeholder-1.png' },
      { id: 'ecom-2', label: 'Service 2', icon: 'assets/payments/placeholder-2.png' },
      { id: 'ecom-3', label: 'Service 3', icon: 'assets/payments/placeholder-3.png' },
      { id: 'ecom-4', label: 'Service 4', icon: 'assets/payments/placeholder-4.png' },
    ],
  },
  {
    id: 'events',
    title: 'Event and Ticketing',
    defaultOpen: false,
    afterBanner: false,
    items: [
      { id: 'evt-1', label: 'Service 1', icon: 'assets/payments/placeholder-1.png' },
      { id: 'evt-2', label: 'Service 2', icon: 'assets/payments/placeholder-2.png' },
      { id: 'evt-3', label: 'Service 3', icon: 'assets/payments/placeholder-3.png' },
      { id: 'evt-4', label: 'Service 4', icon: 'assets/payments/placeholder-4.png' },
    ],
  },
  {
    id: 'education',
    title: 'Education fee',
    defaultOpen: false,
    afterBanner: false,
    items: [
      { id: 'edu-1', label: 'Service 1', icon: 'assets/payments/placeholder-1.png' },
      { id: 'edu-2', label: 'Service 2', icon: 'assets/payments/placeholder-2.png' },
      { id: 'edu-3', label: 'Service 3', icon: 'assets/payments/placeholder-3.png' },
      { id: 'edu-4', label: 'Service 4', icon: 'assets/payments/placeholder-4.png' },
    ],
  },
  {
    id: 'fundraising',
    title: 'Fundraising',
    defaultOpen: false,
    afterBanner: false,
    items: [
      { id: 'fund-1', label: 'Service 1', icon: 'assets/payments/placeholder-1.png' },
      { id: 'fund-2', label: 'Service 2', icon: 'assets/payments/placeholder-2.png' },
      { id: 'fund-3', label: 'Service 3', icon: 'assets/payments/placeholder-3.png' },
      { id: 'fund-4', label: 'Service 4', icon: 'assets/payments/placeholder-4.png' },
    ],
  },
  {
    id: 'traffic-penalty',
    title: 'Traffic Penalty',
    defaultOpen: false,
    afterBanner: false,
    items: [
      { id: 'tp-1', label: 'Service 1', icon: 'assets/payments/placeholder-1.png' },
      { id: 'tp-2', label: 'Service 2', icon: 'assets/payments/placeholder-2.png' },
      { id: 'tp-3', label: 'Service 3', icon: 'assets/payments/placeholder-3.png' },
      { id: 'tp-4', label: 'Service 4', icon: 'assets/payments/placeholder-4.png' },
    ],
  },
  {
    id: 'insurance',
    title: 'Insurance',
    defaultOpen: false,
    afterBanner: true,
    items: [
      { id: 'ins-1', label: 'Service 1', icon: 'assets/payments/placeholder-1.png' },
      { id: 'ins-2', label: 'Service 2', icon: 'assets/payments/placeholder-2.png' },
      { id: 'ins-3', label: 'Service 3', icon: 'assets/payments/placeholder-3.png' },
      { id: 'ins-4', label: 'Service 4', icon: 'assets/payments/placeholder-4.png' },
    ],
  },
  {
    id: 'non-gov',
    title: 'Non Government Service',
    defaultOpen: false,
    afterBanner: false,
    items: [
      { id: 'ngov-1', label: 'Service 1', icon: 'assets/payments/placeholder-1.png' },
      { id: 'ngov-2', label: 'Service 2', icon: 'assets/payments/placeholder-2.png' },
      { id: 'ngov-3', label: 'Service 3', icon: 'assets/payments/placeholder-3.png' },
      { id: 'ngov-4', label: 'Service 4', icon: 'assets/payments/placeholder-4.png' },
    ],
  },
  {
    id: 'agriculture',
    title: 'Agriculture & Livestock',
    defaultOpen: false,
    afterBanner: false,
    items: [
      { id: 'agri-1', label: 'Service 1', icon: 'assets/payments/placeholder-1.png' },
      { id: 'agri-2', label: 'Service 2', icon: 'assets/payments/placeholder-2.png' },
      { id: 'agri-3', label: 'Service 3', icon: 'assets/payments/placeholder-3.png' },
      { id: 'agri-4', label: 'Service 4', icon: 'assets/payments/placeholder-4.png' },
    ],
  },
  {
    id: 'medical-health',
    title: 'Medical and Health Services',
    defaultOpen: false,
    afterBanner: false,
    items: [
      { id: 'med-1', label: 'Service 1', icon: 'assets/payments/placeholder-1.png' },
      { id: 'med-2', label: 'Service 2', icon: 'assets/payments/placeholder-2.png' },
      { id: 'med-3', label: 'Service 3', icon: 'assets/payments/placeholder-3.png' },
      { id: 'med-4', label: 'Service 4', icon: 'assets/payments/placeholder-4.png' },
    ],
  },
];

function createAdBannerBlock() {
  const block = document.createElement('div');
  block.className = 'payment-ad-block';
  block.innerHTML = `
    <div class="payment-ad-viewport" id="paymentAdViewport">
      <div class="payment-ad-track" id="paymentAdTrack">
        <div class="payment-ad-slide" data-ad="fayda">
          <img src="assets/banners/fayda.jpg" alt="Link your telebirr with FAYDA" class="payment-ad-img" />
        </div>
        <div class="payment-ad-slide" data-ad="zemen">
          <img src="assets/banners/zemenn.jpg" alt="Zemen GEBEYA — Where Ethiopia Shops Digitally" class="payment-ad-img" />
        </div>
      </div>
    </div>
    <div class="payment-ad-dots" id="paymentAdDots" role="tablist" aria-label="Payment promotions">
      <button type="button" class="payment-ad-dot is-active" data-index="0" aria-label="Banner 1"></button>
      <button type="button" class="payment-ad-dot" data-index="1" aria-label="Banner 2"></button>
    </div>
  `;
  return block;
}

function renderPaymentCategories() {
  const container = document.getElementById('paymentAccordionList');
  if (!container) return;

  container.innerHTML = '';

  PAYMENT_CATEGORIES.forEach((cat) => {
    if (cat.afterBanner) {
      container.appendChild(createAdBannerBlock());
    }

    const group = document.createElement('section');
    group.className = `payment-group${cat.defaultOpen ? ' is-open' : ''}`;
    group.dataset.categoryId = cat.id;

    const tilesHtml = cat.items
      .map(
        (item) => `
        <button type="button" class="payment-tile" data-item-id="${item.id}">
          <div class="payment-tile-icon-wrap">
            <img src="${item.icon}" alt="${item.label}" class="payment-tile-img" />
          </div>
          <span class="payment-tile-label">${item.label}</span>
        </button>
      `
      )
      .join('');

    group.innerHTML = `
      <button type="button" class="payment-group-header" aria-expanded="${String(Boolean(cat.defaultOpen))}">
        <span class="payment-group-title">${cat.title}</span>
        <svg class="payment-chevron" viewBox="0 0 16 10" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <polyline points="2 2.5 8 7.5 14 2.5" />
        </svg>
      </button>
      <div class="payment-panel">
        <div class="payment-panel-inner">
          <div class="payment-tiles-grid">
            ${tilesHtml}
          </div>
        </div>
      </div>
    `;

    group.querySelectorAll('.payment-tile').forEach((tileBtn) => {
      tileBtn.addEventListener('click', () => {
        document.dispatchEvent(
          new CustomEvent('telebirr:paymentItemSelect', {
            detail: {
              categoryId: cat.id,
              itemId: tileBtn.dataset.itemId,
            },
          })
        );
      });
    });

    container.appendChild(group);
  });
}

/**
 * Tapping an open group collapses it; tapping any other group closes all others
 * and slides open the selected one.
 */
function initPaymentAccordion() {
  const container = document.getElementById('paymentAccordionList');
  if (!container) return;

  container.addEventListener('click', (e) => {
    const header = e.target.closest('.payment-group-header');
    if (!header) return;

    const group = header.closest('.payment-group');
    if (!group) return;

    const willOpen = !group.classList.contains('is-open');

    container.querySelectorAll('.payment-group').forEach((otherGroup) => {
      const isTarget = otherGroup === group;
      const nextState = isTarget ? willOpen : false;
      otherGroup.classList.toggle('is-open', nextState);
      const otherHeader = otherGroup.querySelector('.payment-group-header');
      if (otherHeader) {
        otherHeader.setAttribute('aria-expanded', String(nextState));
      }
    });
  });
}

function initPaymentAdCarousel({ autoPlayMs = 3500, swipeThresholdPx = 45 }) {
  const viewport = document.getElementById('paymentAdViewport');
  const track = document.getElementById('paymentAdTrack');
  const dots = Array.from(document.querySelectorAll('#paymentAdDots .payment-ad-dot'));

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

  track.querySelectorAll('.payment-ad-slide').forEach((slide) => {
    slide.style.cursor = 'pointer';
    slide.addEventListener('click', () => {
      if (movedDistance >= 10) return;
      if (slide.dataset.ad === 'fayda') {
        window.location.href = 'upgrade-level.html';
      } else if (slide.dataset.ad === 'zemen') {
        window.location.href = 'zemen-loading.html';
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

function initPaymentTopAndBottomNav() {
  const searchBtn = document.getElementById('paymentSearchBtn');
  if (searchBtn) {
    searchBtn.addEventListener('click', () => {
      window.location.href = 'search.html';
    });
  }

  document.querySelectorAll('.payment-bottom-nav .nav-item').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.nav;
      if (target === 'home') {
        window.location.href = 'index.html';
      } else if (target === 'payment') {
        document.getElementById('paymentScroll')?.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  });
}
