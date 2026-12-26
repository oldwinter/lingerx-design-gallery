import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface CmdItem {
  title: string;
  tag: string;
  href: string;
}

const CMD_ITEMS: CmdItem[] = [
  { title: 'PolyStrata 125B & BasinKV 路由实验室', tag: '#polystrata', href: '#polystrata' },
  { title: 'Privacy Airlock 实时脱敏与 Air-Gap 0 B 开关', tag: '#airlock', href: '#airlock' },
  { title: 'Memory Wiki (95% LoCoMo) & Another Me', tag: '#memory-wiki', href: '#memory-wiki' },
  { title: 'L1/L2 不断电守护 · Herdr-Core · 四级进程归因', tag: '#daemon', href: '#daemon' },
  { title: '实测硬件档位基准表 & Linger Benchmark 55.6%', tag: '#benchmarks', href: '#benchmarks' },
  { title: '一行安装代码台 · LINGERX_DRY_RUN=1 · SHA-256 审批卡', tag: '#install', href: '#install' },
];

export function initMotionAndNav(): void {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Scroll progress 2px hairline + Scroll-spy active nav-link
  const progressBar = document.getElementById('scroll-progress-bar');
  const navLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>('.primary-nav .nav-link'));
  const sections = navLinks
    .map((link) => {
      const id = link.dataset.section;
      return id ? { id, link, el: document.getElementById(id) } : null;
    })
    .filter((item): item is { id: string; link: HTMLAnchorElement; el: HTMLElement } => Boolean(item && item.el));

  function updateScrollUi() {
    const doc = document.documentElement;
    const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
    const pct = Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100));
    if (progressBar) {
      progressBar.style.width = `${pct.toFixed(2)}%`;
    }

    const probeY = window.scrollY + 140;
    let currentId = sections[0]?.id ?? '';
    for (const s of sections) {
      if (s.el.offsetTop <= probeY) {
        currentId = s.id;
      }
    }
    sections.forEach((s) => {
      s.link.classList.toggle('nav-link-active', s.id === currentId);
    });
  }

  window.addEventListener('scroll', updateScrollUi, { passive: true });
  updateScrollUi();

  // 2. GSAP Mechanical Entrance & ScrollTrigger (NEVER leave elements stuck at opacity: 0!)
  if (!reducedMotion) {
    // Subtle springy y-settle for hero items while keeping opacity crisp and visible immediately
    gsap.from('.hero-reveal', {
      y: 14,
      duration: 0.62,
      stagger: 0.06,
      ease: 'power3.out',
      clearProps: 'transform',
    });

    // Subtle mechanical settle on scroll sections (transform-only / gentle opacity from 0.85 -> 1 so nothing ever hides)
    document.querySelectorAll<HTMLElement>('.scroll-reveal').forEach((el) => {
      gsap.from(el, {
        y: 18,
        duration: 0.58,
        ease: 'power2.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: el,
          start: 'top 90%',
          once: true,
        },
      });
    });

    // Number roll-up for proof strip (only when triggered, fallback already shows true numbers!)
    document.querySelectorAll<HTMLElement>('[data-count-to]').forEach((numEl) => {
      const target = Number(numEl.dataset.countTo);
      const decimals = Number(numEl.dataset.decimals || '0');
      const suffix = numEl.dataset.suffix || '';
      if (Number.isNaN(target)) return;

      const obj = { val: target * 0.72 };
      ScrollTrigger.create({
        trigger: numEl,
        start: 'top 92%',
        once: true,
        onEnter: () => {
          gsap.to(obj, {
            val: target,
            duration: 0.75,
            ease: 'power2.out',
            onUpdate: () => {
              numEl.textContent = `${obj.val.toFixed(decimals)}${suffix}`;
            },
          });
        },
      });
    });
  }

  // 3. Reading scale toggle ("A" raised button in top nav)
  const scaleBtn = document.getElementById('reading-scale-toggle');
  scaleBtn?.addEventListener('click', () => {
    const compact = document.documentElement.classList.toggle('compact-scale');
    scaleBtn.setAttribute('aria-pressed', String(compact));
  });

  // 4. Mobile Nav Drawer
  const mobileBtn = document.getElementById('mobile-menu-toggle');
  const mobileDrawer = document.getElementById('mobile-nav-drawer');
  mobileBtn?.addEventListener('click', () => {
    if (!mobileDrawer) return;
    const isHidden = mobileDrawer.hidden;
    mobileDrawer.hidden = !isHidden;
    mobileBtn.setAttribute('aria-expanded', String(isHidden));
  });

  mobileDrawer?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      mobileDrawer.hidden = true;
      mobileBtn?.setAttribute('aria-expanded', 'false');
    });
  });

  // 5. Command Palette (⌘K / Ctrl+K or click search-input)
  const cmdTrigger = document.getElementById('cmd-palette-trigger');
  const cmdModal = document.getElementById('cmd-modal');
  const cmdInput = document.getElementById('cmd-modal-input') as HTMLInputElement | null;
  const cmdClose = document.getElementById('cmd-modal-close');
  const cmdResults = document.getElementById('cmd-modal-results');

  function renderCmdResults(query: string) {
    if (!cmdResults) return;
    const q = query.trim().toLowerCase();
    const filtered = CMD_ITEMS.filter(
      (item) => !q || item.title.toLowerCase().includes(q) || item.tag.toLowerCase().includes(q)
    );
    cmdResults.innerHTML = filtered
      .map(
        (item) => `
          <button type="button" class="cmd-result-item" data-href="${item.href}">
            <span class="cmd-result-title">${item.title}</span>
            <span class="cmd-result-tag">${item.tag}</span>
          </button>
        `
      )
      .join('');

    cmdResults.querySelectorAll<HTMLButtonElement>('.cmd-result-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        const href = btn.dataset.href;
        closeCmdModal();
        if (href) {
          const target = document.querySelector(href);
          target?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
        }
      });
    });
  }

  function openCmdModal() {
    if (!cmdModal || !cmdInput) return;
    cmdModal.hidden = false;
    cmdInput.value = '';
    renderCmdResults('');
    cmdInput.focus();
  }

  function closeCmdModal() {
    if (!cmdModal) return;
    cmdModal.hidden = true;
  }

  cmdTrigger?.addEventListener('click', openCmdModal);
  cmdClose?.addEventListener('click', closeCmdModal);
  cmdModal?.addEventListener('click', (e) => {
    if (e.target === cmdModal) closeCmdModal();
  });
  cmdInput?.addEventListener('input', () => {
    renderCmdResults(cmdInput.value);
  });

  window.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (cmdModal?.hidden) openCmdModal();
      else closeCmdModal();
    } else if (e.key === 'Escape' && cmdModal && !cmdModal.hidden) {
      closeCmdModal();
    }
  });
}
