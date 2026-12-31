import Lenis from 'lenis';

let lenis;

export function setSmoothScroll(enabled, onScroll) {
  if (!enabled) {
    lenis?.destroy();
    lenis = undefined;
    return;
  }
  if (lenis) return;
  lenis = new Lenis({
    autoRaf: true,
    lerp: .16,
    smoothKeyboard: true,
    syncTouch: false,
  });
  if (onScroll) {
    lenis.on('scroll', onScroll);
    onScroll();
  }
}

// Let only one mechanism move the viewport. Lenis reads the header offset
// from scroll-padding-top, even after the mobile menu closes.
document.addEventListener('click', event => {
  if (!lenis || event.defaultPrevented || event.button !== 0 ||
      event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
  const link = event.target.closest('a[href^="#"]');
  if (!link || link.target || link.hasAttribute('download')) return;
  const target = document.getElementById(link.hash.slice(1));
  if (!target) return;

  event.preventDefault();
  if (location.hash !== link.hash) history.pushState(null, '', link.hash);
  lenis.scrollTo(target, {
    duration: .62,
    easing: t => 1 - (1 - t) ** 3,
    onComplete() {
      // Continue keyboard navigation at the destination, including skip links.
      if (event.detail === 0) {
        target.tabIndex = -1;
        target.focus({ preventScroll: true });
      }
    },
  });
});

window.addEventListener('popstate', () => lenis?.reset());
