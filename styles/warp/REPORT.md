# LingerX 官方落地页交付报告 · 风格 #04：`Warp DESIGN.md`

- **设计系统来源**：`voltagent/awesome-design-md` → `design-md/warp/DESIGN.md`（完整副本见同目录 `DESIGN.md`）
- **源码工作区路径**：`lingerx-landing/04-warp/`（分支 `oldwinter53/lx-lp-04-warp`）
- **最终单文件产物**：`index.html`（`vite-plugin-singlefile` 自包含打包，约 247.6 KB，零外部 JS CDN 依赖）

---

## 1. Warp DESIGN.md 视觉基因 100% 忠实还原

| 设计维度 | `4-warp-DESIGN.md` 铁律 | 本页落地实现 |
|---|---|---|
| **暖炭黑基底** | 严禁纯黑 `#000000` 或冷蓝黑；固定暖炭黑 `#2b2622`、抬升层 `#383330`、发丝线 `#3f3a36` | 全站画布严格锚定 `#2b2622`，卡片与终端外壳为 `#383330`，深终端视口采用暖深炭 `#231f1c`，边框统一 `1px solid #3f3a36`，零卡片投影 |
| **克制象牙白主色** | 无彩色品牌强调色；`#f7f5f0` 同时作为主按钮填充与默认标题文字 | 主按钮 `#f7f5f0` + `#2b2622` 炭黑文字；仅在终端模拟内部保留低饱和暖调语法色（Diff 绿/红、RAM 琥珀、SSE 雾蓝） |
| **三阶字体张力** | `Inter`（64px/48px 负字距，weight 400–500）+ `Instrument Serif italic` 点睛 + `DM Mono` 终端代码 | 主标题克制 `400` 权重并配 `-1.6px` 负字距，关键宣传句以 `Instrument Serif` 斜体制造杂志级反差，全部命令行、哈希与遥测严格 `DM Mono` |
| **紧致建筑几何** | 按钮 `3px`、卡片 `4px`、大容器 `6px`，禁用大圆角泡泡按钮 | 全站按钮严格 `3px` 圆角、卡片与终端窗格 `4px`，仅状态圆点使用 `9999px` |

---

## 2. 核心动效与 4 大可交互动态组件

1. **Hero 活态双窗格 `LingerX × Herdr-Core` 指挥舱 + 暖光微粒场**：
   - 全屏 60fps Canvas 2D 暖炭微尘粒子与精密十字标尺光标光晕（自动遵循 `prefers-reduced-motion`）。
   - 左窗格内置 `Herdr-Core 对话`（含红绿代码 Diff 与 Wiki 命中流）、`Browser Open Kitchen 旁观`、`L1/L2 拓扑` 三视图切换，并提供真实可用的 **`Take Over 接管`** 交互式终端（支持 `status` / `airlock` / `memory` / `bench` / `help` / `clear`）。
   - 右窗格内置 Canvas 2D 实时 `tok/s` 示波器与 **24 GB 四级内存进程归因胶囊**，支持一键 **`一键安全减压`** 实时释放空闲 Worker 而不中断活跃 Agent。
2. **PolyStrata MoE + BasinKV 终端遥测与 64 专家调度图**：
   - 支持 4 档真实配置切换：`8 GB · Qwen4-35B-A3B (82–94 tok/s @ 128K)`、`RTX 3060 12 GB · 125B 旗舰 (45.5 tok/s)`、`RTX 4090 D 24 GB · 256K (131–191 tok/s)`、`Apple M5 Ultra (105 tok/s @ 256K)`。
   - Canvas 2D 实时渲染 64 路 MoE 专家 VRAM 热驻留、PCIe/UMA 异步预取总轨与 BasinKV 注意力池稀疏保留，并支持一键开启 **DFlash2 投机解码峰值 399 tok/s**。
3. **Privacy Airlock 实时终端气闸拦截器 + 五类透明边界审计**：
   - 3 组真实含密钥/内网 IP/项目代号的指令实时演绎 `Volatile RAM 识别 → 假名化外发 → SSE 流式还原`。
   - 支持一键拉下 **`Air-Gapped 0 B 纯本地硬锁`**，同步切断外发通道并将下方五类 Network Activity 流量审计表的云端字节数实时归零（`0 B`）。
4. **Memory Wiki / L1-L2 永不断电演练 · 动态硬件基准表 · 一行安装 + `LINGERX_DRY_RUN=1` + `⌘.` Live Center & SHA-256 审批卡**：
   - 本机纯文本 Markdown 记忆浏览（含夜间 Dreaming 规则与 `--on` 监听契约）+ L1 热升级 / L2 断点续跑日志演练。
   - 6 档 Mac / NVIDIA 实测基准表筛选 + LoCoMo 95.0% 与 Linger Benchmark 55.6% (20/36) 可视化榜单。
   - 4 平台（macOS / Windows / Linux / Mobile）安装命令切换、一键复制、实时流式 **`LINGERX_DRY_RUN=1` Ed25519 Fail-Closed 验签预检**（展示固定公钥指纹 `a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c`）。
   - 可点击的 **SHA-256 载荷哈希锁审批卡**（支持「模拟载荷篡改」即时触发 `HASH MISMATCH · 已阻断` 与「批准并签名放行」），并与全局 **`⌘.` / `Ctrl+.` Live Center 侧滑抽屉**双向同步。

---

## 3. 实机无头浏览器 QA 实测结果

在本地 HTTP 服务下使用 Chromium (`1440×900` 桌面端 & `390×844` 移动端) 对构建后的单文件 `dist/index.html` 实测验证：

- **构建校验**：`tsc --noEmit && vite build` 零错误通过，单文件 `dist/index.html` 完整内联全部 JS/CSS。
- **运行时健康**：`0` console errors、`0` pageerrors、`0` 本地资源 404。
- **双端零溢出**：桌面端 `1440 / 1440 px`（溢出 `0 px`），移动端 `390 / 390 px`（溢出 `0 px`）。
- **字体加载实证**：`Inter (400/500)`、`Instrument Serif (400 italic)`、`DM Mono (400/500)`、`Noto Sans SC (400/500)` 全部成功加载。
- **10 项交互自动化实测全绿**：Hero 内存一键减压、Hero Take Over 终端输入、PolyStrata DFlash2 399 tok/s 切换、Airlock 实体脱敏、Air-Gap 0 B 流量清零、硬件基准 NVIDIA 筛选、Windows `LINGERX_DRY_RUN=1` Ed25519 预检、SHA-256 篡改阻断、SHA-256 签名放行、`Ctrl+.` 唤起全局 Live Center 抽屉。
- **视觉自查与修复记录**：初版逐张查看 6 张 PNG 后，主动修复了 `/favicon.ico` 404（改内联 SVG 图标）、Hero 主标题中英文斜体断行、MoE Canvas 右下标签截断、正文反引号转 `DM Mono` 内联代码标签、五类网络审计卡片表头对齐及截图防 Toast 遮挡。

---

## 4. 交付文件清单（`04-warp/`）

- `index.html`（单文件自包含，双击或任意静态托管即开即用）
- `dist/index.html`
- `DESIGN.md`（源自 `_design-mds\4-warp-DESIGN.md`）
- `REPORT.md`（本报告）
- `demo.mp4`（H.264 实录演示视频，覆盖首屏互动、PolyStrata 399 tok/s、Airlock 0 B 硬锁、硬件基准筛选、DRY_RUN 验签、SHA-256 审批与 `⌘.` Live Center 抽屉）
- `screenshots/01-hero-desktop.png`
- `screenshots/02-polystrata-desktop.png`
- `screenshots/03-airlock-desktop.png`
- `screenshots/04-benchmarks-install-desktop.png`
- `screenshots/05-fullpage-desktop.png`
- `screenshots/06-mobile-hero.png`
