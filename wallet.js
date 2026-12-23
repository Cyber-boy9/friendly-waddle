(function () {
  const WALLET_KEY = 'telebirr_wallet_v1';
  const SERVICE_FEE_ETB = 2.0;
  const MAX_RECENTS = 5;

  const KNOWN_CONTACTS = {
    '925698084': 'Faven',
    '911000001': 'Adil',
    '911000002': 'Kalkidan',
    '911000003': 'Fasika',
    '931394233': 'Fasika',
    '911000004': 'Adisu',
    '914177184': 'Firafis',
    '913762646': 'Getachew',
    '980282731': 'Amanuel',
    '951816518': 'Ezana',
    '952636568': 'Meriyem',
    '963825398': 'Abebe',
  };

  function getDefaultState() {
    return {
      balance: 3000.0,
      balanceVisible: false, // Starts masked; persists whatever user selects
      recents: [], // Starts empty; max 5 items
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(WALLET_KEY);
      if (!raw) {
        const initial = getDefaultState();
        localStorage.setItem(WALLET_KEY, JSON.stringify(initial));
        return initial;
      }
      const parsed = JSON.parse(raw);
      return {
        balance: typeof parsed.balance === 'number' && !Number.isNaN(parsed.balance)
          ? parsed.balance
          : 3000.0,
        balanceVisible: typeof parsed.balanceVisible === 'boolean'
          ? parsed.balanceVisible
          : false,
        recents: Array.isArray(parsed.recents) ? parsed.recents.slice(0, MAX_RECENTS) : [],
      };
    } catch (_) {
      return getDefaultState();
    }
  }

  function saveState(state) {
    try {
      const current = loadState();
      localStorage.setItem(
        WALLET_KEY,
        JSON.stringify({
          balance: typeof state.balance === 'number' && !Number.isNaN(state.balance)
            ? Number(state.balance.toFixed(2))
            : current.balance,
          balanceVisible: typeof state.balanceVisible === 'boolean'
            ? state.balanceVisible
            : current.balanceVisible,
          recents: Array.isArray(state.recents)
            ? state.recents.slice(0, MAX_RECENTS)
            : current.recents,
        })
      );
    } catch (_) {}
  }

  function setBalanceVisible(isVisible) {
    const current = loadState();
    const next = {
      ...current,
      balanceVisible: Boolean(isVisible),
    };
    saveState(next);
    return next;
  }

  function normalizeLocalPhone(input) {
    const digits = String(input || '').replace(/\D/g, '');
    if (digits.startsWith('251') && digits.length >= 12) {
      return digits.slice(3, 12);
    }
    if (digits.startsWith('0') && digits.length >= 10) {
      return digits.slice(1, 10);
    }
    return digits.slice(0, 9);
  }

  function lookupContactName(phoneInput) {
    const local9 = normalizeLocalPhone(phoneInput);
    if (KNOWN_CONTACTS[local9]) {
      return KNOWN_CONTACTS[local9];
    }
    const state = loadState();
    const foundRecent = state.recents.find((r) => normalizeLocalPhone(r.phone) === local9);
    return foundRecent ? foundRecent.name : 'telebirr User';
  }

  function generateTransactionNumber(receiverName) {
    const name = String(receiverName || '').trim().toLowerCase();
    const prefixes = { amanuel: 'DL28', getachew: 'DL28', abebe: 'DL28', fasika: 'DL28' };
    const prefix = name === 'ezana' ? 'DL' : (prefixes[name] || '');
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let result = prefix;

    if (name === 'ezana') {
      result += `${Math.floor(Math.random() * 10)}${Math.floor(Math.random() * 10)}`;
    }

    while (result.length < 10) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }

  function recordTransfer({ name, phone, amount, fee = SERVICE_FEE_ETB }) {
    const amtNum = Number(amount);
    const feeNum = Number(fee);
    const totalNum = Number((amtNum + feeNum).toFixed(2));
    const state = loadState();

    if (totalNum > state.balance) {
      return { ok: false, reason: 'INSUFFICIENT_BALANCE', state };
    }

    const local9 = normalizeLocalPhone(phone);
    const fullPhone = `251${local9}`;
    const resolvedName = (name && name.trim()) || lookupContactName(local9);

    const nextBalance = Number((state.balance - totalNum).toFixed(2));

    // Remove existing entry for same phone if present, then prepend newest
    const filteredRecents = state.recents.filter(
      (item) => normalizeLocalPhone(item.phone) !== local9
    );
    filteredRecents.unshift({
      id: `${local9}-${Date.now()}`,
      name: resolvedName,
      phone: local9,
      fullPhone,
      lastAmount: amtNum.toFixed(2),
    });

    // Keep at most 5 recents (drop oldest beyond 5)
    const trimmedRecents = filteredRecents.slice(0, MAX_RECENTS);

    const nextState = {
      balance: nextBalance,
      balanceVisible: state.balanceVisible,
      recents: trimmedRecents,
    };
    saveState(nextState);

    return {
      ok: true,
      state: nextState,
      originalAmount: amtNum.toFixed(2),
      serviceFee: feeNum.toFixed(2),
      totalAmount: totalNum.toFixed(2),
      receiverName: resolvedName,
      receiverPhone: fullPhone,
    };
  }

  window.TelebirrWallet = {
    SERVICE_FEE_ETB,
    MAX_RECENTS,
    KNOWN_CONTACTS,
    loadState,
    saveState,
    setBalanceVisible,
    normalizeLocalPhone,
    lookupContactName,
    generateTransactionNumber,
    recordTransfer,
  };
})();
