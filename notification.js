document.addEventListener('DOMContentLoaded', () => {
  const backBtn = document.getElementById('notifBackBtn');
  const rows = document.querySelectorAll('.notif-row');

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

  rows.forEach((row) => {
    row.addEventListener('click', () => {
      const category = row.dataset.category || 'general';
      document.dispatchEvent(
        new CustomEvent('telebirr:openNotificationCategory', {
          detail: { category },
        })
      );
      // Ready to route to a detail view later, e.g.:
      // window.location.href = `notification-detail.html?type=${encodeURIComponent(category)}`;
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      goBack();
    }
  });
});
