# LingerX 官方产品落地页 — Svelte Analysis (`02-svelte`) 交付报告

## 1. 设计系统还原亮点（严格忠于 `2-svelte-DESIGN.md`）
- **纸面秩序与精准克制色盘**：整页采用 `#ffffff` / `#fdfdfd` / `#fafafa` / `#f2f2f2` / `#ebebeb` 精装工程手册纸面色阶，零深色夜店背景、零紫色、零大面积色块底纹；Hero 区域唯一保留径向冷雾蓝灰渐变 `#ebf3f9`（40% / 30%）→ `#d6dee4` 并线性融白至 `#ffffff`；全站唯一焦橙红主色 `#d43008` 严格限定于文字 CTA、2px 激活底线、关键遥测曲线与链接，品牌烈焰橙 `#ff3e00` 专用于顶部几何徽标与 MoE 能量粒子。
- **标志性四重字体体系**：`DM Serif Display`（500 权重、配合 `Noto Serif SC` 中文衬线回退）呈现雕塑感大标题；`Georgia` 负责 18px/27px 书刊级长文叙述；`Fira Sans` 承担所有大写 13px UI 标签与导航控件；`Fira Mono` 承载 50px 行号槽代码区与哈希指纹。全页严格维持 `400/500` 字重，杜绝粗重黑体堆砌。
- **物理触感芯片控件（Raised Tactile Chips）**：放弃臃肿实心填充胶囊按钮，忠实实现 Svelte 标志性的 `button-cta-text`（无填充焦橙文字 + 动态展开底线与位移箭头）、`button-raised`（1px 左上浅边 + 2px 右下硬边与按压下沉回弹）、`search-input`（56px 药丸搜索框 + `⌘K` 真实命令面板）、`definition-badge`（`#262626` 深墨徽章词条行）及 `50px` `#fafafa` 编辑器行号槽。

## 2. 核心动效与 4 大可交互组件清单
1. **Hero 雾蓝纸面 + PolyStrata 实时 MoE 路由画布（Canvas 2D, 60fps）**：致敬 Svelte 经典传送带工程插画，绘制 VRAM / RAM / NVMe 三级物理轨道与 18 组专家芯片，支持鼠标悬停高亮与点击“发射推理脉冲”触发焦橙光束粒子热迁移。
2. **交互组件 #1 — PolyStrata MoE + BasinKV 编译器式实时路由实验室**：
   - 支持切换 `12 GB · 125B 旗舰`（45.5 tok/s）、`8 GB · 128K`（82–94 tok/s）、`24 GB 4090 D · 256K`（131–191 tok/s）与 `Apple M5 Ultra · 256K`（105 tok/s）。
   - 支持切换 `STD / DFLASH2` 投机加速（24 GB 档位峰值 399 tok/s）与“触发 256K 脉冲”，实时驱动左侧 16 专家 Canvas 热迁移、decode 波形与右侧 SVG `BasinKV` 稀疏上下文显存曲线（`stroke-dashoffset` 描边绘制）及编译日志面板。
3. **交互组件 #2 — Privacy Airlock 实时双栏脱敏 Diff 检验台**：
   - 复刻 Svelte Playground 双栏 + 42px 标签栏 + 50px 行号槽结构，内置 3 组敏感场景（API 密钥、内网 `10.24.8.19` 拓扑、机密项目代号），支持逐词扫描脱敏动画、SSE 本机还原视图与 5 类边界流量审计表。
   - 内置物理机械 **AIR-GAP 0 B 纯本地硬锁开关**：拨动即刻动画断开中枢 SVG 电路桥，切入四进程纯本地 0 B 锁定状态；另含 Browser Open Kitchen 一键人工接管（Take Over）演示。
4. **Memory Wiki（LoCoMo 95%）& L1/L2 不断电守护 + Herdr-Core + 四级进程归因**：
   - 可点击 SVG Markdown 知识图谱实时查阅纯文本笔记 + `--on` 安静自动化契约模拟。
   - 支持模拟 L1 桌面壳热升级 / L2 异常重启续跑（4 路代理零断线）、Herdr-Core WebGL 终端与代码 Diff 视图，以及 24 GB 内存四级归因一键安全减压。
5. **交互组件 #3 — 动态硬件档位 & LoCoMo 95% / Linger Benchmark 排行榜**：
   - 100% 核验实机硬件基准（支持 `全部设备 (6)` / `Apple Mac (3)` / `NVIDIA GPU (3)` 筛选与弹性进度条展开），完整呈现 LoCoMo 95.0% 排名第一与 Linger Benchmark 55.6% (20/36) 对比。
6. **交互组件 #4 — 一行安装代码台 & SHA-256 载荷哈希锁审批卡**：
   - 支持 `macOS` / `Windows (x64)` / `Linux (x64)` / `Mobile` 切换、一键复制与流式运行 `LINGERX_DRY_RUN=1` 验签输出（固定公钥指纹 `a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c`）。
   - 右侧 SHA-256 审批卡基于真实 SHA-256 计算：编辑载荷或点击“模拟中间篡改测试”会实时重算摘要并立刻令已批准锁作废（防 TOCTOU）。
7. **全页 GSAP + ScrollTrigger 与无障碍**：顶部 2px 焦橙滚动进度条、导航 Scroll-Spy、弹性微落位（首屏 0ms 可见，永不卡死 `opacity: 0`）、`⌘K` 快速跳转面板、`A` 排印尺度切换、完整 `prefers-reduced-motion` 适配。

## 3. 实机无头浏览器 QA 自验结果
- **构建产物**：`tsc --noEmit && vite build` 零错误通过，单文件打包 `dist/index.html`（252.57 kB / gzip 86.68 kB），零外部 JS CDN 依赖。
- **控制台与资源健康**：`0` console errors、`0` pageerrors、`0` 本地资源 404（已内联 SVG Favicon）。
- **双端视口与溢出校验**：
  - Desktop `1440×900`：`scrollWidth = 1440 === clientWidth = 1440`（零水平溢出），`heroOpacity = 1`。
  - Mobile `390×844`：`scrollWidth = 390 === clientWidth = 390`（零水平溢出）。
- **交互实测全部通过**：
  - PolyStrata 切换 24 GB + DFlash2 实测读数：`399 tok/s (DFlash2 峰值)`。
  - Airlock 切换内网 IP 场景脱敏含 `⟦LX_IP_01⟧`，拨动 Air-Gap 开关进入 `AIR-GAPPED 0 B HARD LOCK`。
  - Benchmarks 筛选 NVIDIA GPU 精确返回 3 行。
  - 安装台运行 `LINGERX_DRY_RUN=1` 输出 `ED25519 PASS`；SHA-256 审批卡经批准（`已锁死放行`）后篡改触发实时重算并切换 `哈希已失效 · 需重审`。
- **视觉抽查修复记录**：首轮审图发现 1 条 `/favicon.ico` 404 控制台报错、Hero 底部 3 项数据换行不够紧凑及两处标题孤字换行；已立即补充内联 SVG Favicon、重构 Hero 元数据双行排版并应用 `text-wrap: balance`，二轮全量实测清零全部报错并重拍高清截图。

## 4. 交付文件清单
- 交付根目录：`C:\Users\Administrator\Documents\LingerX-DesignMD-Showdown-20261226\02-svelte\`
  - `index.html`（单文件自包含离线可开版本）
  - `dist/index.html`（完整构建目录副本）
  - `DESIGN.md`（从 `_design-mds\2-svelte-DESIGN.md` 完整复制并保留署名）
  - `REPORT.md`（本报告）
  - `demo.mp4`（1280×720 H.264 交互演示视频，时长 14.4s）
  - `screenshots/01-hero-desktop.png`
  - `screenshots/02-polystrata-desktop.png`
  - `screenshots/03-airlock-desktop.png`
  - `screenshots/04-benchmarks-install-desktop.png`
  - `screenshots/05-fullpage-desktop.png`
  - `screenshots/06-mobile-hero.png`
- 源码提交路径（工作区 git commit）：`lingerx-landing/02-svelte/`
