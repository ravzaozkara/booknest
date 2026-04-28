// nav.js — shared across every page.
// 1) Highlights the current page link in the nav.
// 2) Toggles the mobile hamburger menu.

(function () {
  const path = window.location.pathname;
  let key = 'home';
  if (path.includes('library')) key = 'library';
  else if (path.includes('add')) key = 'add';
  else if (path.includes('book')) key = 'library'; // book detail belongs under Library
  else if (path.includes('about')) key = 'about';

  document.querySelectorAll('[data-nav]').forEach((a) => {
    if (a.dataset.nav === key) a.classList.add('active');
  });

  const toggle = document.querySelector('.nav-toggle');
  const links = document.querySelector('.nav-links');
  if (toggle && links) {
    toggle.addEventListener('click', () => {
      const open = links.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
    });
  }
})();
