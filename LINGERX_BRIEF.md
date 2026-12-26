# LingerX v0.13.0 官方产品落地页统一内容规范（LINGERX_BRIEF.md）

> 本文档为 `oldwinter/lingerx-design-gallery` 全部 **134 套 `DESIGN.md` 风格化落地页** 的唯一权威产品事实源（Single Source of Truth）。所有后续并行 Worker 均须严格遵循本文档的产品参数、语言纪律、4 大可交互组件清单与零报错验收红线，严禁编造虚假数据或偏离对应 `DESIGN.md` 视觉系统。

---

## 1. 品牌与定位（100% 核验事实）

- **产品名称与版本**：**LingerX**（`v0.13.0` Ed25519 签名桌面正式版）
- **开源协议**：Modified Apache 2.0
- **官方入口**：`https://lingerx.oldwinter.top` · `https://github.com/oldwinter/linger`
- **核心口号**：
  - 英文：`Your agents. Your machine. Your rules.`
  - 中文：**你的 AI 团队，跑在你自己的电脑上，按你的规矩办事。**
- **文案语言纪律**：
  - 主体文案使用**极具震撼力、克制精准、具专业说服力的简体中文**，杜绝机翻腔、堆砌形容词和空洞套话。
  - 严格保留核心英文产品与技术专有名词：`LingerX`、`PolyStrata`、`BasinKV`、`Privacy Airlock`、`Herdr-Core`、`Another Me`、`Memory Wiki`、`Live Center`、`Ed25519`、`Qwen4-35B-A3B`、`Inkling 2 Mini`、`Qwen3.8-Flash-Next`、`DFlash2`、`LoCoMo`、`SimplexAI`、`Linger Benchmark`。
- **页脚合规署名**：
  - 必须保留 Modified Apache 2.0 开源协议与上游 Linger（© 2026 SIMPLEX AI TECHNOLOGIES PTE. LTD.）署名。
  - 必须保留当前风格 `DESIGN.md` 来源署名（`voltagent/awesome-design-md` · `getdesign.md` 及对应风格 `slug`）。

---

## 2. 五大核心产品支柱（全部融入页面叙事与交互）

### 支柱 1：PolyStrata + BasinKV 本地旗舰大脑
- **消费级 12 GB 显卡跑 125B Claude 级模型**：`Qwen3.8-Flash-Next` 在 **RTX 3060 12 GB + 64 GB RAM** 协同下达 **45.5 tok/s**；热专家驻留 GPU VRAM、温专家协同系统 RAM、冷专家按需零阻塞调入 NVMe。
- **BasinKV 稀疏长上下文卸载**：
  - **Qwen4-35B-A3B** 在消费级 **8 GB 显存** 下飙至 **82–94 tok/s @ 128K**
  - **RTX 4090 D 24 GB** 飙至 **131–191 tok/s @ 256K**（开启 `DFlash2` 投机解码峰值 **399 tok/s**）
  - **Apple M5 Ultra** 稳定 **105 tok/s @ 256K**
- **经济性**：全本地推理，**零云端 Token 费（¥0.00）**。

### 支柱 2：95% LoCoMo 个人记忆 Wiki & 主动式 Another Me
- **核心理念**：告诉一个助手，全员都知道（跨 Claude Code / Codex / Pi / Antigravity 共享）。
- **本机纯文本知识图谱**：每夜自动将邮件、聊天与会议沉淀为本机纯文本 Markdown 知识图谱（可读、可 grep、可版本控制、永不锁定云厂商）。
- **LoCoMo 长程记忆基准第一**：
  - **LingerX Memory Wiki**：**95.0%**
  - Zep：`94.7%`
  - Mem0：`92.5%`
  - Hindsight：`92.0%`
  - GPT-4o-mini：`72.9%`
  - OpenAI Memory：`52.9%`
- **主动式 Another Me**：夜间 `Dreaming` 递归自学习规则 + **安静自动化契约**（无变化 0 Token 零打扰）+ `--on` 持续事件监听。

### 支柱 3：Privacy Airlock 隐私气闸与透明流量边界
- **纯易失 RAM 双向脱敏**：云端调用前在纯易失内存实时脱敏密钥（API Key）、内网 IP（如 `10.24.8.19`）与项目代号，**原词永不离机、永不落盘**，SSE 流式返回时毫秒级原位还原。
- **Air-Gapped 0 B 纯本地硬锁**：一键切换四进程纯本地离线模式，所有公网出站流量硬阻断归零 `0 B`。
- **五类边界透明审计**：`Network Activity` 按进程/目的五类实时审计。
- **凭据与操作安全**：`Fill-Not-Reveal` 凭据金库（代填不暴露明文给模型）、外发前 **SHA-256 载荷哈希锁**一键审批（1-bit 篡改即熔断）、`Browser Open Kitchen` 实时旁观 + 一键 `Take Over` 人工接管。

### 支柱 4：L1/L2 永不断电内核 · Herdr-Core 终端对话 · 四级进程归因
- **L1 桌面壳热升级保活**：更新桌面客户端不杀正在干活的 Claude Code / Codex / Pi / Antigravity。
- **L2 意外重启断点续跑**：异常重启后任务无缝恢复。
- **Herdr-Core**：内置 WebGL 分屏终端与结构化代码 Diff 对话视图。
- **24 GB 消费级内存四级进程归因**：精准透视内存开销 + 一键安全减压防 OOM（不杀活跃 Agent）。

### 支柱 5：全端原生下载 & Ed25519 Fail-Closed 可验真供应链
- **一行命令安装**：
  - macOS / Linux：`curl -fsSL https://lingerx.oldwinter.top/install.sh | sh`
  - Windows (x64)：`powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"`
  - 特性：支持 `LINGERX_DRY_RUN=1` 零副作用预检 · 免 `sudo` / 免 UAC · 强制 SHA-256 校验 · 升级保留 `~/.lingerx`
- **全平台原生包**：
  - macOS Apple Silicon (`.dmg`)
  - Windows x64 (`setup.exe` / `portable.zip`，内置 PowerShell & Git Bash，无需 WSL)
  - Linux x64 (`.tar.gz` / Docker Compose)
  - Android (`.apk`) + iOS TestFlight
- **Cloudflare Worker 边缘 Ed25519 验签（Fail-Closed）**：
  - 固定公钥指纹：`a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c`

---

## 3. 实测硬件档位基准表（100% 真实数据，严禁修改）

| 硬件档位 | 实测模型与量化 | 吞吐速度 | SimplexAI 评分 | 能力对标层级 |
|---|---|---:|---:|---|
| Mac 16 GB | `Spark-X2.6-4B Q4_K_M` | **41 tok/s** | **31.5** | `≈ Gemini 2.5 Pro` |
| Mac 24 GB | `Inkling 2 Mini UD-IQ3_XXS` | **29.9 tok/s** | **53.4** | `≈ Claude Sonnet 4.6` |
| Mac 32 GB | `Inkling 2 Mini UD-Q4_K_M` | **30 tok/s** | **54.2** | `≈ Claude Sonnet 4.6` |
| NVIDIA 8 GB + 32 GB | `Inkling 2 Mini UD-Q3_K_XL` | **50 tok/s** | **53.9** | `≈ Claude Sonnet 4.6` |
| NVIDIA 12 GB + 32 GB | `Inkling 2 Mini UD-Q3_K_XL` | **68 tok/s** | **53.9** | `≈ Claude Sonnet 4.6` |
| NVIDIA 24 GB + 64 GB | `Qwen3.8-Flash-Next GSQ-RCO IQ2_XS` | **128.5 tok/s** | **58.8** | `≈ Claude Opus 4.6` |

- **Linger Benchmark（36 项真实工作流端到端测试）**：
  - `Inkling 2 Mini (本地 RTX 5060 8 GB)`：**55.6% (20/36)**
  - `GPT-5.6-Sol`：**41.7%**
  - `GPT-5.6-Luna`：**22.2%**

---

## 4. 四大必做可交互动态组件（按当前风格 `DESIGN.md` 视觉基因演绎）

1. **PolyStrata MoE + BasinKV 实时路由演示台**（建议区块 `id="polystrata"`）：
   - 切换真实档位（`8 GB` / `12 GB 125B` / `24 GB 4090 D` / `Apple M5 Ultra`），实时驱动 Canvas/SVG 动画展示热/温/冷专家调度、BasinKV 128K–256K 稀疏显存曲线与 `tok/s` 跳动读数。
2. **Privacy Airlock 隐私气闸实景交互沙盒**（建议区块 `id="airlock"`）：
   - 3 组含真实敏感词（API Key、内网 IP `10.24.8.19`、机密项目代号）指令切换 + 实时易失 RAM 脱敏→云端占位符→SSE 还原演练 + **Air-Gap 0 B 纯本地硬锁**开关（开启后所有公网连线变红/断开并归零 `0 B`）。
3. **动态硬件档位 & LoCoMo 95% 基准可视化面板**（建议区块 `id="benchmarks"`）：
   - 筛选 `全部` / `Apple Mac` / `NVIDIA` 6 档真实硬件，触发平滑数值与柱图动画，并列展示 LoCoMo `95.0%` 与 Linger Benchmark `55.6% (20/36)` 对比。
4. **一键安装指挥台 & SHA-256 载荷哈希锁审批卡**（建议区块 `id="install"`）：
   - 切换 `macOS` / `Windows` / `Linux` / `Mobile` 真实复制安装命令 + 播放 **`LINGERX_DRY_RUN=1` 模拟校验终端动画**（含固定 Ed25519 公钥指纹校验）+ 可交互 **SHA-256 哈希锁外发审批卡**（支持批准放行与 1-bit 篡改熔断演示）。

---

## 5. 工程构建与 0 报错 / 0 溢出硬门禁红线

1. **目录结构**：
   - 源码放在 `styles/<slug>/src/`（含 `styles/<slug>/src/index.html` 与 `main.ts` / `style.css` 等）
   - 根目录统一构建：`node scripts/build-style.mjs <slug>` → 输出自包含单文件 `styles/<slug>/index.html` 并同步 `styles/<slug>/DESIGN.md`
   - 根目录统一质检：`node scripts/qa-style.mjs <slug>` → 产出 `styles/<slug>/screenshots/{hero,poly,airlock,mobile}.webp` 与 `styles/<slug>/qa.json`
2. **零外部 JS CDN**：
   - 全部逻辑与动画（本地 `gsap` + `ScrollTrigger` + Canvas/SVG）打包内联进 `styles/<slug>/index.html`，构建脚本强制校验外部 `<script src="http...">` 数量为 **0**。
   - 字体允许通过 Google Fonts `<link>` 加载，但 CSS 必须提供优雅的本地降级字体栈；内联 SVG Favicon（严禁产生 `/favicon.ico` 404）。
3. **无头 Chromium 验收红线（全部必须通过，否则 `qa-style.mjs` 返回非 0 退出码）**：
   - `consoleErrors === 0`
   - `pageErrors === 0`
   - `local404s === 0`
   - Desktop `1440×900`：`scrollWidth <= innerWidth`（`desktopOverflowPx === 0`）
   - Mobile `390×844`：`scrollWidth <= innerWidth`（`mobileOverflowPx === 0`）
   - 首屏 0 秒可见（`heroOpacity >= 0.9`），滚动全页后无主要 `<section>` 卡在 `opacity: 0`
   - 完整适配 `prefers-reduced-motion`
4. **元数据与画廊刷新**：
   - 每完成一套，填写 `styles/<slug>/meta.json`（风格标题、摘要、色板、极性、圆角、字体、分类、动效亮点），随后运行 `node scripts/rebuild-catalog.mjs` 更新根 `catalog.json` 与 `README.md`。
