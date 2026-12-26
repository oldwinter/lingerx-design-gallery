# LingerX 官方落地页交付报告（#03 · Mintlify DESIGN.md）

## 1. 设计系统还原亮点（严格遵循 `3-mintlify-DESIGN.md`）

- **招牌双模态大气场（Dual-Mode Aesthetic）**：
  - **明亮大气层天空渐变 Hero（`hero-band-sky`）**：从天蓝 `#87a8c8` 过渡至柔奶油光晕 `#f5e9d8` 并自然汇入纯白 `#ffffff` 画布，叠加 HTML5 Canvas 多层缓慢流动体积云光与 `#00d4a4` 薄荷绿遥测粒子流。
  - **深邃开发者暗带反转（`hero-band-dark`）**：滚动至 Privacy Airlock 与 Installer 区域时，无缝转场进入 Mintlify 招牌森林青墨 `#1a3d4a` → `#2d5a4f` → `#0a0a0a` 深黑高密度工作区（配 `#1c1c1e` 代码面与 `#1f1f1f` 极细边框），顶部吸顶导航栏同步自动切换为暗色高对比形态。
  - **Mintlify 薄荷绿精准点睛（`#00d4a4` / `#00b48a` / `#7cebcb`）**：克制且精准地用于首屏主行动胶囊按钮、激活态指示点、实时路由粒子流、特色基准高亮条与 SHA-256 审批卡 2px 边框；营销主 CTA 严格采用纯黑全圆角胶囊（`#0a0a0a`, `9999px`），暗色带内翻转为纯白胶囊（`#ffffff`, `9999px`）。
  - **珊瑚橙节奏破壁卡（`#f55a3c` / `#cc3a1f`）**：忠实还原 Mintlify 标志性 `testimonial-card-feature` 视觉节奏，在纯白与深黑之间以高冲击力呈现 Linger Benchmark 55.6% (20/36) 真实工作流端到端实测结果。
- **排版、圆角与三栏密度纪律**：
  - 严格采用 `Inter`（Hero `72px / 600 / -2px` 紧密字距，全页零斜体）与 `Geist Mono`（代码块、命令行、遥测数值、类型标签）双字体分工。
  - 圆角严格收敛于 Mintlify 标尺：按钮/徽章全员 `9999px`，卡片与浮动产品视窗 `12px`，代码框/输入框 `8px`，内联代码 `4px`。
  - 在 PolyStrata + BasinKV 章节完整还原 Mintlify 极具辨识度的 **三栏开发者工作台（左栏硬件导航 Sidebar / 中栏 Live Tabs + 粒子画布 + SVG 曲线 / 右栏 Sticky Live Telemetry TOC）**。

## 2. 核心动效与 4 大可交互组件清单

1. **Hero 大气层云光 Canvas + 3D 透视浮动 Live Center 视窗**：
   - 多层体积云与 `#00d4a4` 粒子连线随指针产生微视差；桌面端浮动 `hero-product-mockup` 具备轻微 3D 透视倾斜与滚动视差；内部 4 个模块（PolyStrata 125B / Privacy Airlock / Memory Wiki / Herdr-Core）支持真实点击切换。
2. **交互组件 #1 · PolyStrata + BasinKV 实时路由工作台**：
   - 左侧栏与顶部 Mintlify Segmented Tabs 双向联动，支持切换 `RTX 3060 12 GB (125B · 45.5 tok/s)`、`消费级 8 GB (82–94 tok/s @ 128K)`、`RTX 4090 D 24 GB (131–191 tok/s @ 256K / DFlash2 峰值 399 tok/s)`、`Apple M5 Ultra (105 tok/s @ 256K)`。
   - 实时 HTML5 Canvas 贝塞尔粒子流动态模拟 GPU VRAM / System RAM / NVMe SSD 三级专家调度，同步重绘 8K→256K BasinKV 稀疏保持曲线与右栏遥测读数。
3. **交互组件 #2 · Privacy Airlock 隐私气闸交互剧场**：
   - 内置 3 组含密钥、内网 IP 与项目代号的真实敏感提示词，实时演示纯易失 RAM 双向脱敏与 SSE 返回流毫秒级原词还原。
   - 一键切换 **Air-Gap 0 B 纯本地硬锁**，视觉切断出站网络边界并将 Network Activity 五类边界流量审计（Model API / Browser / MCP / Update / Telemetry）同步清零为 `0 B`；附带 Browser Open Kitchen 一键 `Take Over` 人工接管切换。
4. **交互组件 #3 · 硬件档位 & LoCoMo 95% 交互基准面板**：
   - Mintlify 胶囊 Tab 自由切换 **6 档消费级硬件实测**（支持 `tok/s` 与 `SimplexAI` 分数切换 + 完整 Mintlify 对比表格）、**LoCoMo 记忆基准 (95.0%)** 与 **Linger Benchmark 36 项工作流 (55.6%)**。
5. **交互组件 #4 · 多平台一行安装器 + `LINGERX_DRY_RUN=1` 验签台 + SHA-256 审批卡**：
   - 支持 `macOS` / `Windows` / `Linux` / `Mobile` 切换、实时 `LINGERX_DRY_RUN=1` 命令拼接、一键复制、实时流式 Ed25519 Fail-Closed 验签控制台（锚定公钥指纹 `a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c`）。
   - 右侧提供可交互的 **SHA-256 载荷哈希锁审批卡**，支持「校验哈希并放行」「模拟载荷篡改（触发 Fail-Closed 红色熔断阻断）」「重置」三态闭环演示。
6. **补充工程交互**：L1 桌面壳热升级保活 / L2 断点续跑状态模拟器、Herdr-Core 结构化代码 Diff 视图、24 GB 内存四级进程归因与一键安全减压（21.4 GB → 14.2 GB）。

## 3. 实机无头浏览器 QA 与视觉自查结果

- **构建结果**：`tsc --noEmit && vite build` 零错误通过，通过 `vite-plugin-singlefile` 生成完全离线自包含单文件 `dist/index.html`（`259.09 kB`，gzip `84.67 kB`，零外部 JS CDN 依赖）。
- **无头 Chromium 实测指标（`http://127.0.0.1` 真实加载构建产物）**：
  - `consoleErrors`: **0**
  - `pageErrors`: **0**
  - `local404s`: **0**
  - `1440×900` 桌面端水平溢出：`false`（`scrollWidth: 1440 === innerWidth: 1440`）
  - `390×844` 移动端水平溢出：`false`（`scrollWidth: 390 === innerWidth: 390`）
  - 首屏即时可见：`true`（`h1Opacity: 1`, `mockupOpacity: 1`，零 `opacity: 0` 卡死）
  - 交互实测全部通过：PolyStrata 切换 4090 D (`131–191 tok/s` / `399 tok/s`)、Airlock 开启 Air-Gap 归零 `0 B` 与 Take Over、24 GB 一键减压至 `14.2 GB`、Benchmarks 三表与指标切换、Windows `LINGERX_DRY_RUN=1` + Ed25519 验签 + SHA-256 篡改阻断与放行。
- **视觉人工抽查修复记录**：
  - 逐张检查 6 张 PNG 截图后，补齐内联 SVG favicon 消除浏览器默认 `/favicon.ico` 404；为 `section[id]` 增设 `scroll-margin-top: 72px`；修复暗色导航栏 `GitHub` 按钮文字对比度；优化移动端顶部公告条与 eyebrow 单行截断排版；修复安装器 Windows 长命令换行与 SHA-256 `TARGET` 行间距，并完成复测。

## 4. 交付文件清单

统一交付目录：`C:\Users\Administrator\Documents\LingerX-DesignMD-Showdown-20261226\03-mintlify\`

- `index.html` — 自包含单文件生产构建产物
- `dist/index.html` — Vite 完整构建输出目录
- `DESIGN.md` — 完整复制自 `_design-mds\3-mintlify-DESIGN.md`
- `screenshots/01-hero-desktop.png` — 1440×900 首屏大气层天空 Hero + 浮动 Live Center 视窗
- `screenshots/02-polystrata-desktop.png` — 1440×900 Mintlify 三栏 PolyStrata + BasinKV 实时路由台
- `screenshots/03-airlock-desktop.png` — 1440×900 深邃森林青墨暗带 Privacy Airlock & Air-Gap 0 B 状态
- `screenshots/04-benchmarks-install-desktop.png` — 1440px 硬件实测基准面板 + 多端安装器与 SHA-256 审批卡
- `screenshots/05-fullpage-desktop.png` — 1440px 整页长截图
- `screenshots/06-mobile-hero.png` — 390×844 移动端首屏截图（零溢出）
- `demo.mp4` — 14.52 秒 1280×720 H.264 (yuv420p) 完整滚动与交互演示视频
- `REPORT.md` — 本交付报告

源码提交路径（Git worktree）：`lingerx-landing/03-mintlify/`
