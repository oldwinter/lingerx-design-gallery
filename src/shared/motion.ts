export interface CanvasLoopFrame {
  /** Accumulated active animation time in milliseconds (frozen while paused/offscreen/hidden). */
  elapsedMs: number;
  /** Clamped frame delta in milliseconds (0 on static frames, <= 50ms when animating). */
  dtMs: number;
  /** True when painting a static frame (reduced motion, manual pause, resize, or interactive redraw while paused). */
  isStatic: boolean;
}

export interface CanvasLoopOptions {
  /** Optional resize callback executed immediately on mount and on viewport resize. */
  onResize?: () => void;
  /** Pause automatically when scrolled outside the viewport via IntersectionObserver. Defaults to true. */
  observeViewport?: boolean;
  /** Root margin passed to IntersectionObserver. Defaults to '80px'. */
  rootMargin?: string;
  /** Initial manual pause state (e.g. hero play/pause button). Defaults to false. */
  paused?: boolean;
  /** Initial elapsed time in ms for the initial/static frame. Defaults to 0. */
  initialTimeMs?: number;
  /** Optional dynamic predicate; when false, RAF stays paused until redraw()/sync(). */
  shouldRun?: () => boolean;
  /** Optional ResizeObserver in addition to window resize when onResize is provided. */
  useResizeObserver?: boolean;
  /**
   * Automatically repaint a crisp static frame (zero RAF) when controls inside the nearest
   * section/container fire click/change/input while the loop is paused or in reduced-motion.
   * Pass `false` to disable, or an explicit Element to scope.
   */
  interactiveRoot?: Element | false | null;
}

export interface CanvasLoopHandle {
  /** Immediately repaint one static frame (zero RAF scheduled). */
  redraw: () => void;
  /** Re-evaluate run conditions (visibility, viewport, reduced-motion, shouldRun). */
  sync: () => void;
  /** Update manual pause state without fighting visibility/offscreen state. */
  setPaused: (paused: boolean) => void;
  /** Current manual pause state. */
  isPaused: () => boolean;
  /** Whether an animation frame loop is currently active. */
  isRunning: () => boolean;
  /** Whether the user currently prefers reduced motion. */
  isReducedMotion: () => boolean;
  /** Whether the observed element is currently visible in the viewport and tab is foregrounded. */
  isVisible: () => boolean;
  /** Stop animation and detach all listeners/observers. */
  destroy: () => void;
}

export interface ManagedTimerHandle {
  setPaused: (paused: boolean) => void;
  sync: () => void;
  destroy: () => void;
}

export interface PausableTween {
  pause: () => unknown;
  play: () => unknown;
  kill: () => unknown;
}

export interface ManagedTweenHandle {
  setPaused: (paused: boolean) => void;
  sync: () => void;
  destroy: () => void;
}

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

export function subscribeReducedMotion(listener: (reduced: boolean) => void): () => void {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return () => {};
  }
  const mq = window.matchMedia(REDUCED_MOTION_QUERY);
  const handler = (event: MediaQueryListEvent) => listener(event.matches);
  if (typeof mq.addEventListener === 'function') {
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }
  mq.addListener(handler);
  return () => mq.removeListener(handler);
}

function isInitiallyNearViewport(element: Element, marginPx: number): boolean {
  if (typeof window === 'undefined' || typeof element.getBoundingClientRect !== 'function') {
    return true;
  }
  const rect = element.getBoundingClientRect();
  if (rect.width === 0 && rect.height === 0) {
    return false;
  }
  const vh = window.innerHeight || document.documentElement.clientHeight || 900;
  const vw = window.innerWidth || document.documentElement.clientWidth || 1440;
  return (
    rect.bottom >= -marginPx &&
    rect.top <= vh + marginPx &&
    rect.right >= -marginPx &&
    rect.left <= vw + marginPx
  );
}

function parseMarginPx(rootMargin: string): number {
  const m = rootMargin.match(/-?\d+/);
  return m ? Number(m[0]) : 80;
}

function observeElementVisibility(
  element: Element | null,
  observeViewport: boolean,
  rootMargin: string,
  onChange: (visible: boolean) => void
): { isVisible: () => boolean; destroy: () => void } {
  let pageHidden = typeof document !== 'undefined' ? document.hidden : false;
  let inView =
    !observeViewport || !element
      ? true
      : isInitiallyNearViewport(element, parseMarginPx(rootMargin));

  const compute = () => !pageHidden && inView;

  const emit = () => onChange(compute());

  const onVisibilityChange = () => {
    pageHidden = document.hidden;
    emit();
  };
  const onPageHide = () => {
    pageHidden = true;
    emit();
  };
  const onPageShow = () => {
    pageHidden = document.hidden;
    emit();
  };

  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', onVisibilityChange);
  }
  if (typeof window !== 'undefined') {
    window.addEventListener('pagehide', onPageHide);
    window.addEventListener('pageshow', onPageShow);
  }

  let io: IntersectionObserver | null = null;
  if (observeViewport && element && typeof IntersectionObserver !== 'undefined') {
    io = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        if (!entry) return;
        const nextInView = entry.isIntersecting;
        if (nextInView !== inView) {
          inView = nextInView;
          emit();
        }
      },
      { rootMargin, threshold: 0.01 }
    );
    io.observe(element);
  }

  return {
    isVisible: compute,
    destroy: () => {
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', onVisibilityChange);
      }
      if (typeof window !== 'undefined') {
        window.removeEventListener('pagehide', onPageHide);
        window.removeEventListener('pageshow', onPageShow);
      }
      io?.disconnect();
      io = null;
    },
  };
}

/**
 * Mounts an animation loop tied to a DOM element (typically a <canvas>) with:
 * - Zero RAF frames when `document.hidden`, scrolled offscreen, manually paused, or under `prefers-reduced-motion: reduce`
 * - Guaranteed synchronous initial static frame (0 RAF calls on reduced-motion or below-the-fold load)
 * - Automatic static-frame redraw on resize and interactive controls inside the enclosing section when paused/reduced
 * - Clamped delta time on resume so animations never jump after being paused offscreen or in a background tab
 */
export function mountCanvasLoop(
  element: Element,
  draw: (frame: CanvasLoopFrame) => void,
  options: CanvasLoopOptions = {}
): CanvasLoopHandle {
  const {
    onResize,
    observeViewport = true,
    rootMargin = '80px',
    paused: initialPaused = false,
    initialTimeMs = 0,
    shouldRun,
    useResizeObserver = false,
    interactiveRoot,
  } = options;

  let destroyed = false;
  let manualPaused = initialPaused;
  let reducedMotion = prefersReducedMotion();
  let elapsedMs = initialTimeMs;
  let rafId = 0;
  let lastTs: number | null = null;
  let queuedStaticRedraw = false;

  const paintStatic = () => {
    if (destroyed) return;
    draw({ elapsedMs, dtMs: 0, isStatic: true });
  };

  const stop = () => {
    if (rafId !== 0) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    lastTs = null;
  };

  const vis = observeElementVisibility(element, observeViewport, rootMargin, () => {
    sync();
  });

  const canRun = () =>
    !destroyed &&
    !manualPaused &&
    !reducedMotion &&
    vis.isVisible() &&
    (shouldRun ? shouldRun() : true);

  const tick = (now: number) => {
    rafId = 0;
    if (!canRun()) {
      lastTs = null;
      return;
    }
    const dtMs = lastTs === null ? 16.6667 : Math.min(50, Math.max(0, now - lastTs));
    lastTs = now;
    elapsedMs += dtMs;
    draw({ elapsedMs, dtMs, isStatic: false });
    if (canRun()) {
      rafId = requestAnimationFrame(tick);
    } else {
      lastTs = null;
    }
  };

  const sync = () => {
    if (canRun()) {
      if (rafId === 0) {
        lastTs = null;
        rafId = requestAnimationFrame(tick);
      }
    } else {
      stop();
    }
  };

  const redraw = () => {
    if (destroyed) return;
    paintStatic();
  };

  const scheduleStaticRedraw = () => {
    if (destroyed || rafId !== 0 || queuedStaticRedraw) return;
    queuedStaticRedraw = true;
    queueMicrotask(() => {
      queuedStaticRedraw = false;
      if (!destroyed && rafId === 0) {
        paintStatic();
      }
    });
  };

  const handleResize = () => {
    if (destroyed) return;
    onResize?.();
    if (rafId === 0) {
      paintStatic();
    }
  };

  const unsubReduced = subscribeReducedMotion((nextReduced) => {
    reducedMotion = nextReduced;
    if (reducedMotion) {
      stop();
      paintStatic();
    } else {
      sync();
    }
  });

  if (typeof window !== 'undefined') {
    window.addEventListener('resize', handleResize, { passive: true });
  }

  let ro: ResizeObserver | null = null;
  if (useResizeObserver && onResize && typeof ResizeObserver !== 'undefined') {
    ro = new ResizeObserver(() => {
      handleResize();
    });
    ro.observe(element);
  }

  const resolvedInteractiveRoot: Element | null =
    interactiveRoot === false
      ? null
      : interactiveRoot !== undefined
        ? interactiveRoot
        : element.closest('section, header, footer, [data-section], .hero') ||
          element.parentElement;

  if (resolvedInteractiveRoot) {
    resolvedInteractiveRoot.addEventListener('click', scheduleStaticRedraw, { passive: true });
    resolvedInteractiveRoot.addEventListener('change', scheduleStaticRedraw, { passive: true });
    resolvedInteractiveRoot.addEventListener('input', scheduleStaticRedraw, { passive: true });
  }

  // Initial layout & synchronous static frame (guarantees crisp paint with 0 RAF on reduced-motion/offscreen)
  onResize?.();
  paintStatic();
  sync();

  return {
    redraw,
    sync,
    setPaused: (nextPaused: boolean) => {
      manualPaused = nextPaused;
      if (manualPaused) {
        stop();
        paintStatic();
      } else {
        sync();
      }
    },
    isPaused: () => manualPaused,
    isRunning: () => rafId !== 0,
    isReducedMotion: () => reducedMotion,
    isVisible: () => vis.isVisible(),
    destroy: () => {
      if (destroyed) return;
      destroyed = true;
      stop();
      vis.destroy();
      unsubReduced();
      if (typeof window !== 'undefined') {
        window.removeEventListener('resize', handleResize);
      }
      ro?.disconnect();
      ro = null;
      if (resolvedInteractiveRoot) {
        resolvedInteractiveRoot.removeEventListener('click', scheduleStaticRedraw);
        resolvedInteractiveRoot.removeEventListener('change', scheduleStaticRedraw);
        resolvedInteractiveRoot.removeEventListener('input', scheduleStaticRedraw);
      }
    },
  };
}

/**
 * Runs a periodic ambient callback (e.g. live telemetry ticker / auto-carousel) only while
 * the page is foregrounded, the target element is onscreen, and reduced motion is off.
 */
export function createVisibleInterval(
  element: Element | null,
  callback: () => void,
  intervalMs: number,
  options: { observeViewport?: boolean; rootMargin?: string; paused?: boolean } = {}
): ManagedTimerHandle {
  const { observeViewport = true, rootMargin = '80px', paused: initialPaused = false } = options;
  let destroyed = false;
  let manualPaused = initialPaused;
  let reducedMotion = prefersReducedMotion();
  let timerId: number | null = null;

  const stop = () => {
    if (timerId !== null) {
      window.clearInterval(timerId);
      timerId = null;
    }
  };

  const vis = observeElementVisibility(element, observeViewport, rootMargin, () => {
    sync();
  });

  const canRun = () => !destroyed && !manualPaused && !reducedMotion && vis.isVisible();

  const sync = () => {
    if (canRun()) {
      if (timerId === null) {
        timerId = window.setInterval(callback, intervalMs);
      }
    } else {
      stop();
    }
  };

  const unsubReduced = subscribeReducedMotion((nextReduced) => {
    reducedMotion = nextReduced;
    sync();
  });

  sync();

  return {
    setPaused: (nextPaused: boolean) => {
      manualPaused = nextPaused;
      sync();
    },
    sync,
    destroy: () => {
      if (destroyed) return;
      destroyed = true;
      stop();
      vis.destroy();
      unsubReduced();
    },
  };
}

/**
 * Binds an infinite GSAP tween (`repeat: -1`) to viewport + tab visibility + reduced motion
 * so background tabs, offscreen sections, and locked air-gap states burn zero GSAP ticker work.
 */
export function manageInfiniteTween(
  element: Element | null,
  tween: PausableTween,
  options: { observeViewport?: boolean; rootMargin?: string; paused?: boolean } = {}
): ManagedTweenHandle {
  const { observeViewport = true, rootMargin = '80px', paused: initialPaused = false } = options;
  let destroyed = false;
  let manualPaused = initialPaused;
  let reducedMotion = prefersReducedMotion();

  const vis = observeElementVisibility(element, observeViewport, rootMargin, () => {
    sync();
  });

  const canRun = () => !destroyed && !manualPaused && !reducedMotion && vis.isVisible();

  const sync = () => {
    if (canRun()) {
      tween.play();
    } else {
      tween.pause();
    }
  };

  const unsubReduced = subscribeReducedMotion((nextReduced) => {
    reducedMotion = nextReduced;
    sync();
  });

  sync();

  return {
    setPaused: (nextPaused: boolean) => {
      manualPaused = nextPaused;
      sync();
    },
    sync,
    destroy: () => {
      if (destroyed) return;
      destroyed = true;
      vis.destroy();
      unsubReduced();
      tween.kill();
    },
  };
}
