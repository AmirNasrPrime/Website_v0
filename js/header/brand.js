/* Animate the phrase into the wordmark beside the wing symbol. */
export function initBrandMeaning() {
  const meaning = document.querySelector('.hero__meaning');
  if (!meaning) return;

  const initials = Array.from(meaning.querySelectorAll('.hero__initial'));
  const brand = meaning.closest('.nav__brand');
  const row = brand?.closest('.nav__in');
  const symbol = brand?.querySelector('.nav__symbol');
  // Measure the complete phrase independently of the current animation frame.
  // A hidden copy also works while the real header is showing the static logo.
  const probe = meaning.cloneNode(true);
  probe.classList.remove('is-animated', 'is-paused');
  probe.classList.add('nav__meaning--measure');
  probe.setAttribute('aria-hidden', 'true');
  brand?.append(probe);
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let inView = true;
  let hasSpace = false;
  let frame = 0;

  function syncPlayback() {
    meaning.classList.toggle('is-paused', document.hidden || !inView || !hasSpace);
  }

  function fitsHeader() {
    if (!brand || !row || !symbol) return true;
    const style = getComputedStyle(row);
    const children = [...row.children].filter(child => getComputedStyle(child).display !== 'none');
    const occupied = children.filter(child => child !== brand)
      .reduce((width, child) => width + Math.max(child.scrollWidth, child.getBoundingClientRect().width), 0);
    const available = row.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight)
      - occupied - (parseFloat(style.columnGap) || 0) * (children.length - 1);
    const gap = parseFloat(getComputedStyle(brand).columnGap) || 0;
    const required = probe.getBoundingClientRect().width + parseFloat(getComputedStyle(symbol).width) + gap;
    return required <= available - 2;
  }

  function prepare() {
    hasSpace = fitsHeader();
    brand?.classList.toggle('has-meaning-space', hasSpace);
    if (brand) brand.dataset.brandLayout = hasSpace ? 'animated' : 'static';
    meaning.classList.remove('is-animated');
    if (!hasSpace) { syncPlayback(); return; }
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
    if (row) new ResizeObserver(schedule).observe(row);
    schedule();
  });
  window.addEventListener('resize', schedule);
  motion.addEventListener('change', schedule);
  document.addEventListener('visibilitychange', syncPlayback);
  new IntersectionObserver(entries => {
    inView = entries[0].isIntersecting;
    syncPlayback();
  }).observe(meaning);
}
