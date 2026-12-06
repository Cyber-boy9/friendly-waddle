document.addEventListener('DOMContentLoaded', () => {
  const logoImg = document.querySelector('.zemen-logo-img');

  if (logoImg) {
    logoImg.addEventListener('error', () => {
      if (!logoImg.dataset.fallbackUsed) {
        logoImg.dataset.fallbackUsed = '1';
        logoImg.src = 'assets/banners/zemenn.jpg';
      }
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (window.history.length > 1) {
        window.history.back();
      } else {
        window.location.href = 'receipt.html';
      }
    }
  });
});
