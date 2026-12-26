import './styles/main.css';
import { ED25519_FINGERPRINT, FAQ_ITEMS } from './data/lingerxData';
import { initHeroAtmosphere, initHeroMockupTabs } from './components/heroAtmosphere';
import { initPolyStrataWorkbench, renderPolyStrataSection } from './components/polyStrataWorkbench';
import { initPrivacyAirlock, renderPrivacyAirlockSection } from './components/privacyAirlock';
import { initMemoryAndKernel, renderMemoryAndKernelSections } from './components/memoryAndKernel';
import { initBenchmarksPanel, renderBenchmarksSection } from './components/benchmarksPanel';
import { initInstallerAndApproval, renderInstallerSection } from './components/installerAndApproval';
import { initChoreography } from './motion/choreography';

function renderBrandMark(): string {
  return `
    <svg width="26" height="26" viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <rect width="28" height="28" rx="8" fill="#0a0a0a" />
      <path d="M7.5 8.5V19.5H15.5" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
      <path d="M14.5 9.5L20.5 19.5M20.5 9.5L14.5 19.5" stroke="#00d4a4" stroke-width="2.4" stroke-linecap="round" />
    </svg>
  `;
}

function renderAppHtml(): string {
  return `
    <!-- Sticky Mintlify Black Promo Strip -->
    <div class="promo-banner">
      <div class="container promo-banner-inner">
        <span class="promo-dot"></span>
        <span><strong>LingerX v0.13.0</strong> Ed25519 签名桌面正式版发布 — 12 GB 显卡本地跑 125B 模型 · LoCoMo 95% 记忆 · 零云端 Token 费</span>
        <a href="#install" class="promo-link">Ed25519 验签安装 →</a>
      </div>
    </div>

    <!-- Sticky Marketing / Docs Hybrid Navbar -->
    <header class="site-nav" data-site-nav>
      <div class="container site-nav-inner">
        <a href="#top" class="brand-lockup" aria-label="LingerX 首页">
          ${renderBrandMark()}
          <span>LingerX</span>
          <span class="brand-version">v0.13.0</span>
        </a>

        <nav class="nav-links" aria-label="主导航">
          <a href="#polystrata" class="nav-link">本地大脑</a>
          <a href="#airlock" class="nav-link">隐私气闸</a>
          <a href="#memory-wiki" class="nav-link">记忆 Wiki</a>
          <a href="#kernel" class="nav-link">永不断电</a>
          <a href="#benchmarks" class="nav-link">实测基准</a>
          <a href="#install" class="nav-link">下载安装</a>
        </nav>

        <div class="nav-actions">
          <a href="#polystrata" class="search-pill" aria-label="跳转到工作台">
            <span>工作台 / 基准</span>
            <kbd class="search-kbd">⌘K</kbd>
          </a>
          <a
            href="https://github.com/oldwinter/linger"
            target="_blank"
            rel="noopener noreferrer"
            class="btn btn-secondary"
            style="min-height:36px;padding:7px 14px;"
          >GitHub</a>
          <a href="#install" class="btn btn-primary" style="min-height:36px;padding:7px 16px;" data-magnetic>
            立即安装
          </a>
          <button
            type="button"
            class="nav-mobile-toggle"
            aria-label="打开导航菜单"
            aria-expanded="false"
            data-mobile-menu-btn
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M4 7h16M4 12h16M4 17h16" stroke-linecap="round" />
            </svg>
          </button>
        </div>
      </div>
    </header>

    <!-- Mobile Navigation Drawer -->
    <div class="mobile-drawer" data-mobile-drawer>
      <a href="#polystrata" data-mobile-link>01 · PolyStrata + BasinKV 本地大脑</a>
      <a href="#airlock" data-mobile-link>02 · Privacy Airlock 隐私气闸</a>
      <a href="#memory-wiki" data-mobile-link>03 · 95% LoCoMo 个人记忆 Wiki</a>
      <a href="#kernel" data-mobile-link>04 · L1/L2 永不断电内核 &amp; Herdr-Core</a>
      <a href="#benchmarks" data-mobile-link>05 · 6 档消费级硬件实测基准</a>
      <a href="#install" data-mobile-link>06 · 全端一行安装 &amp; Ed25519 验签</a>
      <a href="https://github.com/oldwinter/linger" target="_blank" rel="noopener noreferrer" data-mobile-link>GitHub 开源仓库 (Modified Apache 2.0)</a>
    </div>

    <main id="top">
      <!-- BAND 1: ATMOSPHERIC SKY HERO (hero-band-sky) -->
      <section class="hero-sky">
        <canvas class="hero-canvas" data-hero-canvas aria-hidden="true"></canvas>

        <div class="container hero-inner">
          <div class="hero-eyebrow">
            <span class="promo-dot"></span>
            <span>Ed25519 签名正式版</span>
            <code>v0.13.0</code>
            <span>· Modified Apache 2.0 开源</span>
          </div>

          <h1 class="t-hero hero-title">
            你的 AI 团队，跑在你自己的电脑上，按你的规矩办事。
          </h1>

          <div class="hero-slogan-en">Your agents. Your machine. Your rules.</div>

          <p class="t-subtitle hero-subtitle">
            12 GB 消费级显卡原生驱动 125B 旗舰大脑、95% LoCoMo 本机 Markdown 记忆图谱、易失内存隐私气闸与 L1/L2 永不断电内核。零云端 Token 费，全程透明可控。
          </p>

          <div class="hero-cta-row">
            <a href="#install" class="btn btn-accent-green" data-magnetic>
              一行命令本地部署
            </a>
            <a href="#airlock" class="btn btn-primary" data-magnetic>
              体验 Privacy Airlock 气闸 →
            </a>
            <a
              href="https://github.com/oldwinter/linger"
              target="_blank"
              rel="noopener noreferrer"
              class="btn btn-secondary-hero"
            >
              查看 GitHub 源码
            </a>
          </div>

          <div class="hero-kpi-strip" aria-label="核心实测亮点">
            <div class="hero-kpi-item">
              <span class="hero-kpi-dot"></span>
              <span>RTX 3060 12 GB 跑 125B</span>
              <strong>45.5 tok/s</strong>
            </div>
            <div class="hero-kpi-item">
              <span class="hero-kpi-dot"></span>
              <span>4090 D 256K 峰值</span>
              <strong>399 tok/s</strong>
            </div>
            <div class="hero-kpi-item">
              <span class="hero-kpi-dot"></span>
              <span>LoCoMo 个人记忆</span>
              <strong>95.0%</strong>
            </div>
            <div class="hero-kpi-item">
              <span class="hero-kpi-dot"></span>
              <span>Air-Gap 出站流量</span>
              <strong>0 B</strong>
            </div>
          </div>

          <!-- Signature Mintlify Floating Hero Product Mockup -->
          <div class="hero-mockup-stage">
            <div class="hero-product-mockup" data-hero-mockup>
              <div class="mockup-chrome">
                <div class="mockup-dots"><span></span><span></span><span></span></div>
                <div class="mockup-url-bar">
                  <span style="color:var(--color-brand-green-deep);">●</span>
                  <span>lingerx://live-center/multi-agent-room</span>
                </div>
                <div class="mockup-live-pill">
                  <span>LOCAL ENGINE LIVE</span>
                </div>
              </div>

              <div class="mockup-grid">
                <div class="mockup-sidebar">
                  <div class="mockup-side-label">LIVE CENTER MODULES</div>
                  <button type="button" class="mockup-side-item is-active" data-mockup-mode="0">
                    <span>PolyStrata · 125B</span>
                    <span class="mockup-side-dot"></span>
                  </button>
                  <button type="button" class="mockup-side-item" data-mockup-mode="1">
                    <span>Privacy Airlock · 0 B</span>
                    <span class="mockup-side-dot"></span>
                  </button>
                  <button type="button" class="mockup-side-item" data-mockup-mode="2">
                    <span>Memory Wiki · 95%</span>
                    <span class="mockup-side-dot"></span>
                  </button>
                  <button type="button" class="mockup-side-item" data-mockup-mode="3">
                    <span>Herdr-Core · L1/L2</span>
                    <span class="mockup-side-dot"></span>
                  </button>
                  <div class="mockup-side-label" style="margin-top:10px;">CONNECTED AGENTS</div>
                  <div style="padding:4px 10px;font-family:var(--font-mono);font-size:11px;color:var(--color-steel);line-height:1.8;">
                    <div>• Claude Code (L1 Live)</div>
                    <div>• Codex Worker (L1 Live)</div>
                    <div>• Pi / Antigravity</div>
                  </div>
                </div>

                <div class="mockup-center">
                  <div class="mockup-stage-head">
                    <div class="t-h5" style="font-size:16px;" data-mockup-title>PolyStrata 125B 本地推理房间</div>
                    <span class="badge-mint-soft" data-mockup-badge>RTX 3060 12 GB · 45.5 tok/s</span>
                  </div>
                  <div class="mockup-agent-feed" data-mockup-feed></div>
                  <pre class="mockup-mini-code" data-mockup-code></pre>
                </div>

                <div class="mockup-toc">
                  <div class="t-micro-upper" style="color:var(--color-stone);">MACHINE TELEMETRY</div>
                  <div class="telemetry-stat">
                    <div class="telemetry-stat-label">LOCAL VRAM</div>
                    <div class="telemetry-stat-val">11.4 / 12.0 GB</div>
                  </div>
                  <div class="telemetry-stat">
                    <div class="telemetry-stat-label">AIRLOCK OUTBOUND</div>
                    <div class="telemetry-stat-val is-mint">0 B (Air-Gap)</div>
                  </div>
                  <div class="telemetry-stat">
                    <div class="telemetry-stat-label">SUPPLY CHAIN</div>
                    <div class="telemetry-stat-val is-mint">Ed25519 OK</div>
                  </div>
                  <div class="telemetry-stat">
                    <div class="telemetry-stat-label">CLOUD TOKEN COST</div>
                    <div class="telemetry-stat-val is-mint">$0.00 / mo</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Mintlify 6-up Trust / Capability Strip -->
      <div class="logo-wall-band">
        <div class="container">
          <div class="logo-wall-grid">
            <div class="logo-wall-item">
              <strong>PolyStrata</strong>
              <span>12 GB 跑 125B MoE</span>
            </div>
            <div class="logo-wall-item">
              <strong>BasinKV</strong>
              <span>128K–256K 稀疏卸载</span>
            </div>
            <div class="logo-wall-item">
              <strong>Memory Wiki</strong>
              <span>LoCoMo 95.0% 本地</span>
            </div>
            <div class="logo-wall-item">
              <strong>Privacy Airlock</strong>
              <span>RAM 脱敏 / 0 B 硬锁</span>
            </div>
            <div class="logo-wall-item">
              <strong>Herdr-Core</strong>
              <span>L1/L2 永不断电内核</span>
            </div>
            <div class="logo-wall-item">
              <strong>Ed25519</strong>
              <span>Fail-Closed 边缘验签</span>
            </div>
          </div>
        </div>
      </div>

      ${renderPolyStrataSection()}
      ${renderPrivacyAirlockSection()}
      ${renderMemoryAndKernelSections()}
      ${renderBenchmarksSection()}
      ${renderInstallerSection()}

      <!-- BAND 8: FAQ ACCORDION -->
      <section class="section-soft">
        <div class="container">
          <div class="section-header is-centered">
            <div class="section-kicker">
              <span class="hero-kpi-dot"></span>
              FAQ · 开发者常见问题
            </div>
            <h2 class="t-h1">关于本地算力、安全边界与升级机制</h2>
          </div>

          <div class="faq-list" data-faq-root>
            ${FAQ_ITEMS.map(
              (item, idx) => `
              <div class="faq-item ${idx === 0 ? 'is-open' : ''}" data-faq-item>
                <button type="button" class="faq-trigger" aria-expanded="${idx === 0 ? 'true' : 'false'}" data-faq-trigger>
                  <span>${item.q}</span>
                  <svg class="faq-chevron" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M6 9l6 6 6-6" stroke-linecap="round" stroke-linejoin="round" />
                  </svg>
                </button>
                <div class="faq-panel">${item.a}</div>
              </div>`
            ).join('')}
          </div>
        </div>
      </section>
    </main>

    <!-- 5-Column Mintlify Compliant Footer -->
    <footer class="site-footer">
      <div class="container">
        <div class="footer-grid">
          <div>
            <a href="#top" class="brand-lockup" style="margin-bottom:12px;">
              ${renderBrandMark()}
              <span>LingerX</span>
              <span class="brand-version">v0.13.0</span>
            </a>
            <p style="font-size:13px;line-height:1.6;color:var(--color-steel);max-width:300px;">
              Your agents. Your machine. Your rules.<br />
              跑在你自己电脑上的本地 AI 团队控制平面，开源、可验签、零云端锁死。
            </p>
            <div style="margin-top:12px;font-family:var(--font-mono);font-size:11px;color:var(--color-stone);word-break:break-all;">
              Ed25519 Key: ${ED25519_FINGERPRINT.slice(0, 24)}...
            </div>
          </div>

          <div>
            <div class="footer-col-title">核心架构</div>
            <div class="footer-links">
              <a href="#polystrata" class="footer-link">PolyStrata 125B 路由</a>
              <a href="#polystrata" class="footer-link">BasinKV 256K 卸载</a>
              <a href="#memory-wiki" class="footer-link">95% LoCoMo 记忆 Wiki</a>
              <a href="#kernel" class="footer-link">Herdr-Core 终端 Diff</a>
            </div>
          </div>

          <div>
            <div class="footer-col-title">安全与边界</div>
            <div class="footer-links">
              <a href="#airlock" class="footer-link">Privacy Airlock 气闸</a>
              <a href="#airlock" class="footer-link">Air-Gap 0 B 纯本地锁</a>
              <a href="#airlock" class="footer-link">Fill-Not-Reveal 金库</a>
              <a href="#install" class="footer-link">SHA-256 外发哈希锁</a>
            </div>
          </div>

          <div>
            <div class="footer-col-title">下载与平台</div>
            <div class="footer-links">
              <a href="#install" class="footer-link">macOS Apple Silicon (.dmg)</a>
              <a href="#install" class="footer-link">Windows x64 (免 WSL)</a>
              <a href="#install" class="footer-link">Linux x64 / Docker</a>
              <a href="#install" class="footer-link">Android .apk / TestFlight</a>
            </div>
          </div>

          <div>
            <div class="footer-col-title">开源与项目</div>
            <div class="footer-links">
              <a href="https://lingerx.oldwinter.top" target="_blank" rel="noopener noreferrer" class="footer-link">lingerx.oldwinter.top</a>
              <a href="https://github.com/oldwinter/linger" target="_blank" rel="noopener noreferrer" class="footer-link">GitHub: oldwinter/linger</a>
              <a href="https://github.com/voltagent/awesome-design-md/blob/main/design-md/mintlify/DESIGN.md" target="_blank" rel="noopener noreferrer" class="footer-link">Mintlify DESIGN.md</a>
              <a href="#benchmarks" class="footer-link">实测基准数据</a>
            </div>
          </div>
        </div>

        <div class="footer-bottom">
          <div>
            开源协议：<strong>Modified Apache 2.0</strong> · 上游 Linger 署名：<strong>© 2026 SIMPLEX AI TECHNOLOGIES PTE. LTD.</strong>
          </div>
          <div>
            Design System: <strong>Mintlify DESIGN.md</strong> (voltagent/awesome-design-md) · Ed25519 Fail-Closed Verified
          </div>
        </div>
      </div>
    </footer>
  `;
}

function mountApp(): void {
  const app = document.getElementById('app');
  if (!app) return;

  app.innerHTML = renderAppHtml();

  // Initialize mobile menu drawer
  const mobileBtn = app.querySelector<HTMLButtonElement>('[data-mobile-menu-btn]');
  const mobileDrawer = app.querySelector<HTMLElement>('[data-mobile-drawer]');
  if (mobileBtn && mobileDrawer) {
    mobileBtn.addEventListener('click', () => {
      const open = mobileDrawer.classList.toggle('is-open');
      mobileBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    mobileDrawer.querySelectorAll<HTMLAnchorElement>('[data-mobile-link]').forEach((a) => {
      a.addEventListener('click', () => {
        mobileDrawer.classList.remove('is-open');
        mobileBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Initialize FAQ accordion
  app.querySelectorAll<HTMLElement>('[data-faq-item]').forEach((item) => {
    const trigger = item.querySelector<HTMLButtonElement>('[data-faq-trigger]');
    trigger?.addEventListener('click', () => {
      const isOpen = item.classList.toggle('is-open');
      trigger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });
  });

  // Initialize Hero atmospheric cloud canvas & floating mockup tabs
  const heroCanvas = app.querySelector<HTMLCanvasElement>('[data-hero-canvas]');
  const heroMockup = app.querySelector<HTMLElement>('[data-hero-mockup]');
  if (heroCanvas) {
    initHeroAtmosphere(heroCanvas, heroMockup);
  }
  if (heroMockup) {
    initHeroMockupTabs(heroMockup);
  }

  // Initialize 4 interactive components + Memory/Kernel + GSAP choreography
  initPolyStrataWorkbench(app);
  initPrivacyAirlock(app);
  initMemoryAndKernel(app);
  initBenchmarksPanel(app);
  initInstallerAndApproval(app);
  initChoreography();
}

mountApp();
