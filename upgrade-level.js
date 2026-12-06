document.addEventListener('DOMContentLoaded', () => {
  const backBtn = document.getElementById('upgradeBackBtn');
  const nationalIdBtn = document.getElementById('nationalIdUpgradeBtn');
  const backdrop = document.getElementById('upgradeLoadingBackdrop');
  const modal = document.getElementById('upgradeLoadingModal');

  window.setTimeout(() => {
    if (backdrop) backdrop.classList.add('is-done');
    if (modal) modal.classList.add('is-done');

    window.setTimeout(() => {
      if (backdrop) backdrop.hidden = true;
      if (modal) modal.hidden = true;
    }, 220);
  }, 1600);

  const goBack = () => {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      window.location.href = 'receipt.html';
    }
  };

  if (backBtn) backBtn.addEventListener('click', goBack);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') goBack();
  });

  if (nationalIdBtn) {
    nationalIdBtn.addEventListener('click', () => {
      document.dispatchEvent(
        new CustomEvent('telebirr:nationalIdUpgradeSelect', {
          detail: { method: 'national-id' },
        })
      );
    });
  }
});
