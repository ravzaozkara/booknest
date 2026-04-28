// home.js — fetches /api/stats and animates the four counters on the hero page.

(async function () {
  try {
    const res = await fetch('/api/stats');
    if (!res.ok) throw new Error('Failed to load stats');
    const stats = await res.json();

    document.querySelectorAll('[data-stat]').forEach((el) => {
      const key = el.dataset.stat;
      const target = stats[key] ?? 0;
      animateCount(el, target);
    });
  } catch (err) {
    console.error(err);
    document.querySelectorAll('[data-stat]').forEach((el) => (el.textContent = '—'));
  }
})();

// Animate a number from 0 to `target` over ~700ms with easing.
function animateCount(el, target) {
  if (target === 0) {
    el.textContent = '0';
    return;
  }
  const duration = 700;
  const start = performance.now();

  function step(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
    el.textContent = Math.round(eased * target).toLocaleString();
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}
