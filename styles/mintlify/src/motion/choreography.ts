import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Mintlify Dual-Mode Scroll Choreography & Micro-Physics
 * Safety invariant: Hero above-the-fold is NEVER initialized at opacity: 0.
 * All below-the-fold reveals use safe y-lift with guaranteed completion.
 */
export function initChoreography(): () => void {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ctx = gsap.context(() => {
    const navEl = document.querySelector<HTMLElement>('[data-site-nav]');
    const darkZones = Array.from(document.querySelectorAll<HTMLElement>('[data-dark-zone]'));

    // Smooth dual-mode adaptive navbar (light sky/canvas <-> dark obsidian bands)
    if (navEl && darkZones.length > 0) {
      darkZones.forEach((zone) => {
        ScrollTrigger.create({
          trigger: zone,
          start: 'top 64px',
          end: 'bottom 64px',
          onEnter: () => navEl.classList.add('is-dark-zone'),
          onLeave: () => navEl.classList.remove('is-dark-zone'),
          onEnterBack: () => navEl.classList.add('is-dark-zone'),
          onLeaveBack: () => navEl.classList.remove('is-dark-zone'),
        });
      });
    }

    // Active section sync for top nav links & right telemetry TOC
    const sectionIds = ['polystrata', 'airlock', 'memory-wiki', 'kernel', 'benchmarks', 'install'];
    sectionIds.forEach((id) => {
      const sec = document.getElementById(id);
      if (!sec) return;
      ScrollTrigger.create({
        trigger: sec,
        start: 'top 42%',
        end: 'bottom 42%',
        onToggle: (self) => {
          if (!self.isActive) return;
          document.querySelectorAll<HTMLAnchorElement>('.nav-link').forEach((link) => {
            link.classList.toggle('is-active', link.getAttribute('href') === `#${id}`);
          });
          document.querySelectorAll<HTMLAnchorElement>('.doc-toc-item').forEach((link) => {
            link.classList.toggle('is-active', link.getAttribute('href') === `#${id}`);
          });
        },
      });
    });

    if (reducedMotion) return;

    // Gentle scroll-linked floating lift on below-the-fold cards (always stays >= 0.85 opacity so nothing ever disappears)
    const revealSelectors = [
      '.docs-workbench',
      '.airlock-pipeline',
      '.memory-grid',
      '.kernel-card',
      '.bench-chart-card',
      '.install-layout',
    ];
    revealSelectors.forEach((sel) => {
      document.querySelectorAll<HTMLElement>(sel).forEach((el) => {
        gsap.fromTo(
          el,
          { y: 20, opacity: 0.92 },
          {
            y: 0,
            opacity: 1,
            duration: 0.55,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: el,
              start: 'top 90%',
              once: true,
            },
          }
        );
      });
    });

    // Subtle hero mockup parallax float on scroll
    const mockup = document.querySelector<HTMLElement>('[data-hero-mockup]');
    if (mockup) {
      gsap.to(mockup, {
        y: -18,
        ease: 'none',
        scrollTrigger: {
          trigger: '.hero-sky',
          start: 'top top',
          end: 'bottom top',
          scrub: 0.6,
        },
      });
    }
  });

  // Magnetic subtle hover on primary accent pill buttons (desktop pointer only)
  const cleanups: Array<() => void> = [];
  if (!reducedMotion && window.matchMedia('(pointer: fine)').matches) {
    document.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((btn) => {
      const onMove = (e: MouseEvent) => {
        const rect = btn.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.14;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.14;
        btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      };
      const onLeave = () => {
        btn.style.transform = '';
      };
      btn.addEventListener('mousemove', onMove);
      btn.addEventListener('mouseleave', onLeave);
      cleanups.push(() => {
        btn.removeEventListener('mousemove', onMove);
        btn.removeEventListener('mouseleave', onLeave);
      });
    });
  }

  return () => {
    ctx.revert();
    cleanups.forEach((fn) => fn());
  };
}
