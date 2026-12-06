document.addEventListener('DOMContentLoaded', () => {
  const backBtn = document.getElementById('searchBackBtn');
  const searchInput = document.getElementById('searchInput');
  const clearBtn = document.getElementById('searchClearBtn');
  const resultsContainer = document.getElementById('searchResults');

  const SERVICES = [
    { id: 'send-money', label: 'Send Money', icon: 'assets/icons/Send.png' },
    { id: 'cash-in-out', label: 'Cash In/ Out', icon: 'assets/icons/cash.png' },
    { id: 'airtime-package', label: 'Airtime/ Buy Package', icon: 'assets/icons/package.png' },
    { id: 'zemen-gebeya', label: 'Zemen GEBEYA', icon: 'assets/icons/zemen.jpeg' },
    { id: 'dashen', label: 'Financial Service With Dashen', icon: 'assets/icons/dashen.jpeg' },
    { id: 'cbe', label: 'Financial Service With CBE', icon: 'assets/icons/cbe.jpeg' },
    { id: 'siinqee', label: 'Financial Service with Siinqee', icon: 'assets/icons/siinqee.jpeg' },
    { id: 'transfer-bank', label: 'Transfer to Bank', icon: 'assets/icons/transfer-bank.png' },
    { id: 'awash', label: 'Financial Service with Awash', icon: 'assets/icons/awash.jpeg' },
    { id: 'pay-merchant', label: 'Pay for Merchant', icon: 'assets/icons/merchant.jpg' },
    { id: 'teleev-charging', label: 'teleEV Charging', icon: 'assets/icons/charging.jpg' },
    { id: 'tolo-payment', label: 'TOLO Payment', icon: 'assets/icons/tolo.png' },
    { id: 'aa-traffic', label: 'AA Traffic Penalty Payment', icon: 'assets/icons/traffic.jpeg' },
    { id: 'aatma-parking', label: 'AATMA Parking Payment', icon: 'assets/icons/traffic.jpeg' },
    { id: 'device-financing', label: 'tele Device Financing', icon: 'assets/icons/financing.jpg' },
    { id: 'more', label: 'More', icon: 'assets/icons/more.png' }
  ];

  function renderResults(query) {
    const trimmed = query.trim().toLowerCase();
    if (clearBtn) {
      clearBtn.hidden = query.length === 0;
    }

    if (!trimmed) {
      resultsContainer.innerHTML = '';
      return;
    }

    const matches = SERVICES.filter((item) => item.label.toLowerCase().includes(trimmed));
    resultsContainer.innerHTML = '';

    matches.forEach((item) => {
      const row = document.createElement('button');
      row.type = 'button';
      row.className = 'search-result-item';

      const img = document.createElement('img');
      img.src = item.icon;
      img.alt = '';
      img.className = 'search-result-icon';

      const text = document.createElement('span');
      text.className = 'search-result-label';
      text.textContent = item.label;

      row.appendChild(img);
      row.appendChild(text);

      row.addEventListener('click', () => {
        window.location.href = `index.html?service=${encodeURIComponent(item.id)}`;
      });

      resultsContainer.appendChild(row);
    });
  }

  function goBack() {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      window.location.href = 'index.html';
    }
  }

  if (backBtn) {
    backBtn.addEventListener('click', goBack);
  }

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      renderResults(e.target.value);
    });

    window.requestAnimationFrame(() => {
      searchInput.focus();
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      searchInput.value = '';
      renderResults('');
      searchInput.focus();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      goBack();
    }
  });
});
