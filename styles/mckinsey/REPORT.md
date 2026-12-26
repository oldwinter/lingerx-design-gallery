# LingerX 官方产品落地页 — McKinsey Analysis (`01-mckinsey`) 交付报告

## 1. 设计系统还原要点（严格忠于 `DESIGN.md`）
- **权威色盘与极性交替**：以纯白纸面 `#ffffff`、柔灰 `#f7f7f7` / `#fafafa` 与全出血深海军蓝 `#051c2c` 章节交替构建出版物级节奏；行动高亮严格锁定麦肯锡电光蓝 `#2251ff`（按压 `#1c44dc`、浅底 `#d9e8fc`、悬停 `#f1f3fd`、状态蓝 `#1e32e6`），警示红 `#d51f31` 用于 Air-Gap 熔断与篡改拦截；数据辅色青 `#00a9f4` 与淡蓝 `#aae6f0` 仅限 Canvas/SVG 数据可视化与图解内部，绝不污染页面 Chrome，全程零霓虹紫与杂色渐变。
- **零圆角锐利建筑感（Zero-Radius Chrome）**：导航栏、警示条、所有按钮、选项卡、信息卡片、终端框、表格与审批卡严格采用 `0px` 直角；仅硬件筛选标签使用 `2px` (`rounded.xs`)，并以 McKinsey 标志性 `48px` 实心圆形径向箭头按钮 (`button-icon-radial`, `rounded.full`) 作为全页唯一视觉圆点。
- **重量反置排印体系（Weight Inversion）**：超大展示级标题严格采用 `font-weight: 300`（`display-xl` / `display` / `display-md`），中级小标题 `500`，仅全大写紧凑眉标（Eyebrow）使用 `700` 粗体；通过 `Plus Jakarta Sans` + `Inter` + `Noto Sans SC` + `JetBrains Mono` 实现中英文与技术数据混排的咨询巨头报告质感。
- **扁平深度哲学**：摒弃冗余投影与渐变边框，纯粹依靠 `1px` 分割线（`#e6e6e6` / `#d0d0d0`）、全出血深海蓝带与高对比度纸面建立空间层级。

## 2. 核心动效与 4 大可交互动态组件清单
1. **Hero 全出血深海蓝建筑等高线 Canvas 2D 画布 + 刀锋揭幕动效**：
   - 实时渲染高精密电光蓝 (`#2251ff`) 与青色 (`#00a9f4`) 建筑等高线、64px 模数坐标网格及直角 Token 脉冲，响应鼠标视差与滚动视差；首屏 0 秒完整可见，叠加刀锋 `clip-path` 标题揭幕与 KPI 数字滚动；顶部配备 `3px` 电光蓝滚动进度轴，并完整尊重 `prefers-reduced-motion`。
2. **交互组件 #1 — PolyStrata MoE + BasinKV 实时路由演示台 (`#polystrata`)**：
   - 支持切换 `8 GB 显存` / `12 GB 125B (RTX 3060)` / `24 GB 4090 D (256K)` / `Apple M5 Ultra` 4 档真实配置；左侧 Canvas 2D 实时动画呈现热专家（GPU）/ 温专家（RAM）/ 冷专家（NVMe）专家矩阵与令牌流，右侧 SVG 实时重绘并描边动画展示 `BasinKV` 稀疏卸载曲线 vs 标准全量 KV Cache 曲线。
3. **交互组件 #2 — Privacy Airlock 隐私气闸实景沙盒 (`#airlock`)**：
   - 内置 `密钥审计指令`、`内网排障指令 (10.24.8.19:5432)`、`客户并购简报 (Project Obsidian)` 3 组预设；支持一键合上 **Air-Gap 0 B 纯本地硬锁**（所有公网连线即刻变为 `#d51f31` 红线归零 `0 B`，切换至本机四进程离线闭环），并同步刷新五类 Network Activity 审计表；额外提供 `Browser Open Kitchen` 一键 `Take Over` 人工接管切换与 L1/L2 内核 `24 GB 四级归因一键安全减压` 演示。
4. **交互组件 #3 — 动态硬件档位 & LoCoMo 95% 基准可视化面板 (`#benchmarks`)**：
   - 使用 McKinsey `tag` / `tag-checked` 控件筛选 `全部档位 (6)` / `Apple Mac (3)` / `NVIDIA 显卡 (3)`，平滑展开全部 6 档消费级硬件实测吞吐与 SimplexAI 评分横向柱图；并列展示 `LoCoMo 95.0%` 长期记忆榜首对比与 `Linger Benchmark` 36 项真实工作流（支持切换 `完成率 %` 与 `通过任务数 X/36`）。
5. **交互组件 #4 — 一键安装指挥台 & SHA-256 载荷哈希锁审批卡 (`#install`)**：
   - 支持切换 `macOS` / `Windows (x64)` / `Linux (x64)` / `Mobile`，真实剪贴板复制安装命令与固定 Ed25519 公钥指纹；点击可逐行播放 `LINGERX_DRY_RUN=1` 预检终端动画（展示 Cloudflare Worker Fail-Closed Ed25519 验签与 SHA-256 校验通过）；右侧外发审批卡支持「核验放行」「模拟 1-bit 载荷篡改触发红线熔断」与「重置」。

## 3. 实机浏览器 QA 结果（Playwright + Chromium 1259）
- **构建产物**：`tsc --noEmit && vite build` 零错误零警告，输出自包含单文件 `dist/index.html`（235.39 KB，gzip 79.84 KB），零外部 JS CDN 依赖。
- **控制台与资源健康**：`console.error = 0`、`pageerror = 0`、本地与页面资源 `404 = 0`。
- **可见性与视口溢出**：
  - 桌面端 `1440×900`：`scrollWidth <= innerWidth`（零横向溢出），`stuckOpacityZeroCount = 0`。
  - 移动端 `390×844`：`scrollWidth <= innerWidth`（零横向溢出），无断行孤字或元素叠压。
- **交互自动化实测**：全部 5 项交互链路（PolyStrata 档位切换、Kernel 四级内存一键减压、Privacy Airlock 预设与 Air-Gap 0 B 硬锁、硬件基准筛选与工作流指标切换、Windows 安装切换 + Dry Run 预检 + SHA-256 篡改熔断与审批放行）均验证 DOM 真实变更通过。
- **人工视觉审阅**：逐张审阅了全部 6 张真实渲染 PNG，并在第二轮微调中补齐了内联 SVG Favicon（消除 `/favicon.ico` 404）、增加了粘性导航 `scroll-margin-top: 74px` 避免锚点遮挡标题、优化了移动端首屏字号与中文 `text-wrap: balance` 断行后重新构建并复检通过。

## 4. 交付文件清单
- `index.html` — 单文件自包含可双击/本地服务直接运行的完整页面
- `dist/index.html` — 生产构建原始输出目录
- `DESIGN.md` — 完整复制自 `_design-mds/1-mckinsey-DESIGN.md`（保留原署名与协议行）
- `screenshots/01-hero-desktop.png` — 1440×900 首屏
- `screenshots/02-polystrata-desktop.png` — 1440×900 PolyStrata + BasinKV 路由控制台
- `screenshots/03-airlock-desktop.png` — 1440×900 Privacy Airlock 隐私气闸（Air-Gap 0 B 锁定态）
- `screenshots/04-benchmarks-install-desktop.png` — 1440×900 一键安装指挥台 + Dry Run + SHA-256 审批卡
- `screenshots/05-fullpage-desktop.png` — 1440 全页长图
- `screenshots/06-mobile-hero.png` — 390×844 移动端首屏
- `demo.mp4` — 1440×900 H.264 实机交互演示录屏（含 Hero 视差、滚动转场、4 大交互组件点击演示）
- `REPORT.md` — 本交付与 QA 报告
