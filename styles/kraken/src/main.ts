import './styles/kraken-tokens.css';
import './styles/main.css';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import { initHeroCanvas } from './components/heroCanvas';
import { initPolystrataRouter } from './components/polystrataRouter';
import { initAirlockLab } from './components/airlockLab';
import { initArchitectureSuite } from './components/architectureSuite';
import { initMarketBenchmarks } from './components/marketBenchmarks';
import { initInstallVerify } from './components/installVerify';

gsap.registerPlugin(ScrollTrigger);

function initMotionSystem(): void {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) return;

  // Hero elements are ALWAYS immediately visible (opacity: 1 at 0s) — subtle crisp Y settle only
  gsap.from('.hero-terminal', {
    y: 14,
    duration: 0.7,
    ease: 'power3.out',
    clearProps: 'transform',
  });

  // Scroll-linked subtle elevation entrance (never leaves elements stuck at opacity: 0)
  gsap.utils.toArray<HTMLElement>('.gs-reveal').forEach((el) => {
    gsap.fromTo(
      el,
      { y: 18, opacity: 0.92 },
      {
        y: 0,
        opacity: 1,
        duration: 0.55,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: el,
          start: 'top 92%',
          once: true,
        },
      },
    );
  });

  gsap.utils.toArray<HTMLElement>('.gs-stagger').forEach((container) => {
    const children = Array.from(container.children);
    gsap.fromTo(
      children,
      { y: 16, opacity: 0.92 },
      {
        y: 0,
        opacity: 1,
        duration: 0.5,
        stagger: 0.07,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: container,
          start: 'top 92%',
          once: true,
        },
      },
    );
  });
}

function bootstrap(): void {
  initHeroCanvas();
  initPolystrataRouter();
  initAirlockLab();
  initArchitectureSuite();
  initMarketBenchmarks();
  initInstallVerify();
  initMotionSystem();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}
