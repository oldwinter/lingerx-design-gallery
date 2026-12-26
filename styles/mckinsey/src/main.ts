import './styles/tokens.css';
import './styles/main.css';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import { initHeroCanvas } from './components/heroCanvas';
import { initPolyStrataDemo } from './components/polystrataDemo';
import { initKernelDemo } from './components/kernelDemo';
import { initAirlockDemo } from './components/airlockDemo';
import { initBenchmarksDemo } from './components/benchmarksDemo';
import { initInstallAndApprovalDemo } from './components/installApprovalDemo';

gsap.registerPlugin(ScrollTrigger);

function initNavigation(): void {
  const toggle = document.getElementById('mobileMenuToggle');
  const drawer = document.getElementById('mobileDrawer');

  toggle?.addEventListener('click', () => {
    const open = drawer?.classList.toggle('is-open') ?? false;
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  drawer?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      drawer.classList.remove('is-open');
      toggle?.setAttribute('aria-expanded', 'false');
    });
  });

  // Scroll Progress Rail
  const progressFill = document.getElementById('scrollProgressFill');
  const updateProgress = () => {
    if (!progressFill) return;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    progressFill.style.transform = `scaleX(${ratio.toFixed(4)})`;
  };
  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();

  // Active nav highlighting
  const sections = Array.from(document.querySelectorAll<HTMLElement>('main section[id]'));
  const navLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>('.nav-links .nav-link'));
  if (sections.length && navLinks.length) {
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            navLinks.forEach((a) => {
              a.classList.toggle('is-active', a.getAttribute('href') === `#${id}`);
            });
          }
        }
      },
      { rootMargin: '-30% 0px -55% 0px' },
    );
    sections.forEach((s) => io.observe(s));
  }
}

function initChoreography(): void {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) return;

  // Hero: 0s immediate visibility, razor-sharp blade-wipe & architectural settle (never trapped at opacity: 0)
  gsap.from('.hero-headline', {
    clipPath: 'inset(0 100% 0 0)',
    duration: 0.85,
    ease: 'power3.out',
    clearProps: 'clipPath',
  });

  gsap.from('.hero-reveal', {
    y: 16,
    duration: 0.65,
    stagger: 0.06,
    ease: 'power3.out',
    clearProps: 'transform',
  });

  // Hero KPI Counter Roll (starts visibly populated, animates crisp numeric sweep)
  document.querySelectorAll<HTMLElement>('[data-counter-target]').forEach((el) => {
    const target = Number(el.dataset.counterTarget ?? '0');
    const decimals = Number(el.dataset.counterDecimals ?? '0');
    const suffix = el.dataset.counterSuffix ?? '';
    if (target === 0) return;

    const state = { val: target * 0.25 };
    gsap.to(state, {
      val: target,
      duration: 1.05,
      ease: 'power2.out',
      onUpdate: () => {
        el.textContent = `${state.val.toFixed(decimals)}${suffix}`;
      },
      onComplete: () => {
        el.textContent = `${target.toFixed(decimals)}${suffix}`;
      },
    });
  });

  // Scroll-triggered architectural reveals (transform-only so zero elements can ever get stuck at opacity: 0)
  document.querySelectorAll<HTMLElement>('.gs-reveal').forEach((el) => {
    gsap.from(el, {
      y: 22,
      duration: 0.6,
      ease: 'power3.out',
      clearProps: 'transform',
      scrollTrigger: {
        trigger: el,
        start: 'top 92%',
        once: true,
      },
    });
  });

  // Subtle parallax on Hero Canvas
  const heroCanvas = document.getElementById('heroCanvas');
  if (heroCanvas) {
    gsap.to(heroCanvas, {
      y: 48,
      ease: 'none',
      scrollTrigger: {
        trigger: '.hero-band',
        start: 'top top',
        end: 'bottom top',
        scrub: true,
      },
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const heroCanvas = document.getElementById('heroCanvas') as HTMLCanvasElement | null;
  if (heroCanvas) initHeroCanvas(heroCanvas);

  initNavigation();
  initPolyStrataDemo();
  initKernelDemo();
  initAirlockDemo();
  initBenchmarksDemo();
  initInstallAndApprovalDemo();
  initChoreography();
});
