import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export { gsap, ScrollTrigger };

/**
 * Fade + slide elements into view as they enter the viewport.
 * Returns a cleanup function for onDestroy.
 */
export function scrollReveal(
  selector: string,
  opts: { stagger?: number; y?: number; duration?: number; delay?: number; scale?: number } = {},
): () => void {
  const { stagger = 0.12, y = 48, duration = 1, delay = 0, scale = 0.97 } = opts;

  const ctx = gsap.context(() => {
    gsap.from(selector, {
      y,
      opacity: 0,
      scale,
      duration,
      delay,
      stagger,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: selector,
        start: 'top 88%',
        end: 'bottom 20%',
        toggleActions: 'play none none none',
      },
    });
  });

  return () => ctx.revert();
}

/**
 * Scale an element from small to full size as it scrolls into view,
 * then subtly fade as it scrolls past.
 */
export function scrollScale(
  el: HTMLElement,
  opts: { startScale?: number; endScale?: number } = {},
): () => void {
  const { startScale = 0.88, endScale = 1 } = opts;

  const ctx = gsap.context(() => {
    gsap.fromTo(
      el,
      { scale: startScale, opacity: 0.6 },
      {
        scale: endScale,
        opacity: 1,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 85%',
          end: 'top 30%',
          scrub: 1,
        },
      },
    );
  });

  return () => ctx.revert();
}

/**
 * Scrub-reveal individual words in a text block.
 * Each word starts at low opacity and scrubs to full opacity
 * sequentially as the user scrolls.
 */
export function scrubRevealWords(container: HTMLElement): () => void {
  const text = container.textContent?.trim() ?? '';
  const words = text.split(/\s+/);

  // Wrap each word in a span, preserving the container's existing style
  container.innerHTML = words
    .map((w) => `<span class="scrub-word" style="opacity:0.12;display:inline-block">${w}</span>`)
    .join(' ');

  const wordEls = container.querySelectorAll('.scrub-word');

  const ctx = gsap.context(() => {
    gsap.to(wordEls, {
      opacity: 1,
      stagger: 0.08,
      ease: 'none',
      scrollTrigger: {
        trigger: container,
        start: 'top 75%',
        end: 'bottom 40%',
        scrub: 1.2,
      },
    });
  });

  return () => ctx.revert();
}

/**
 * Parallax an element at a different rate than scroll.
 */
export function parallax(el: HTMLElement, speed: number = 0.3): () => void {
  const ctx = gsap.context(() => {
    gsap.to(el, {
      yPercent: -speed * 100,
      ease: 'none',
      scrollTrigger: {
        trigger: el,
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
      },
    });
  });

  return () => ctx.revert();
}

/**
 * Staggered card entrance with a subtle upward float.
 * Cards start translated and faded, then pop in sequentially.
 */
export function staggerCards(
  containerSelector: string,
  cardSelector: string,
): () => void {
  const ctx = gsap.context(() => {
    gsap.from(cardSelector, {
      y: 64,
      opacity: 0,
      scale: 0.94,
      duration: 0.8,
      stagger: 0.1,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: containerSelector,
        start: 'top 80%',
        toggleActions: 'play none none none',
      },
    });
  });

  return () => ctx.revert();
}
