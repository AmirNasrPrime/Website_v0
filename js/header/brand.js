/* Keep the phrase's original size, then center the assembled wordmark beside the symbol. */
export function initBrandMeaning() {
  const meaning = document.querySelector('.hero__meaning');
  if (!meaning) return;

  const initials = Array.from(meaning.querySelectorAll('.hero__initial'));
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let inView = true;
  let frame = 0;

  function syncPlayback() {
    meaning.classList.toggle('is-paused', document.hidden || !inView);
  }

  function prepare() {
    meaning.classList.remove('is-animated');
    if (motion.matches) return;

    const root = meaning.getBoundingClientRect();
    const bounds = initials.map(initial => initial.getBoundingClientRect());
    const origin = bounds[0];
    const top = root.top + (root.height - origin.height) / 2;
    let x = origin.left;

    initials.forEach((initial, index) => {
      initial.style.setProperty('--initial-x', `${x - bounds[index].left}px`);
      initial.style.setProperty('--initial-y', `${top - bounds[index].top}px`);
      x += bounds[index].width;
    });
    meaning.style.setProperty('--suffix-x', `${x - root.left}px`);
    meaning.style.setProperty('--suffix-y', `${top - root.top}px`);
    syncPlayback();
    meaning.classList.add('is-animated');
  }

  function schedule() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(prepare);
  }

  // Fonts and responsive line breaks determine where the five letters begin.
  (document.fonts?.ready || Promise.resolve()).then(() => {
    new ResizeObserver(schedule).observe(meaning);
    schedule();
  });
  motion.addEventListener('change', schedule);
  document.addEventListener('visibilitychange', syncPlayback);
  new IntersectionObserver(entries => {
    inView = entries[0].isIntersecting;
    syncPlayback();
  }).observe(meaning);
}
