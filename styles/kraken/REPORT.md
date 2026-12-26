# LingerX 官方产品落地页 — 05 · Kraken DESIGN.md 交付报告

- **设计系统来源**：`kraken`（`voltagent/awesome-design-md` → `design-md/kraken/DESIGN.md`）
- **产品版本与核验基准**：LingerX `v0.13.0`（Ed25519 签名桌面正式版 · Modified Apache 2.0）
- **工程路径**：`lingerx-landing/05-kraken/`（Vite + TypeScript + 本地 `gsap`/`ScrollTrigger` + Canvas 2D + `vite-plugin-singlefile`）
- **单文件产物**：`index.html`（`230.70 kB`，零外部 JS CDN 依赖，可离线直接打开）

---

## 1. Kraken DESIGN.md 核心规范还原清单

| 规范维度 | Kraken DESIGN.md 铁律 | 本页落地验证 |
|---|---|---|
| **主画布与中性阶** | 纯白画布 `#ffffff`、近黑正文 `#101114`、冷蓝灰 `#686b82` / `#9497a9`、分割线 `#dedee5` | 全站保持明亮纯净纯白金融基础设施气质，零廉价深黑紫赛博背景 |
| **Kraken 紫系阶梯** | 严格锁定 `#7132f5`（主 CTA/高亮）、`#5741d8`（深紫描边）、`#5b1ecf`（极深紫）、`rgba(133,91,251,0.16)`（16% 柔紫底） | 全部主按钮、流体算力波形、BasinKV 曲线、脱敏高亮均严格限定在定义阶梯内 |
| **语义正向绿** | `#149e61` + `rgba(20,158,97,0.16)` 底 + `#026b3f` 文字（6px 圆角徽章） | 用于 Ed25519 验签脉冲环、Air-Gap 0 B 安全锁、BasinKV 显存节省区与云端对标徽章 |
| **按钮圆角红线（Don't）** | 所有按钮最大 `12px` 圆角（White Button `10px`），**严禁 `9999px` 胶囊按钮** | Chromium 实测全站所有 `<button>` / `.btn` 最大 `border-radius = 12px`，`pillButtonViolations = 0` |
| **耳语级悬浮层次** | `rgba(0,0,0,0.03) 0px 4px 24px` + `rgba(16,24,40,0.04) 0px 1px 4px` + `1px solid #dedee5` | 所有卡片、遥测终端与白底按钮严格采用克制微阴影与精细边框 |
| **金融级双字体体系** | 粗体紧凑负字距标题（`700`, `-1px` / `-0.5px`）+ 清晰 UI 正文与 `tabular-nums` 等宽数字 | `Plus Jakarta Sans` / `IBM Plex Sans` + 中文黑体回退栈 + `IBM Plex Mono` |

---

## 2. 四大高震撼可交互组件与动效清单

1. **Hero 纯白极光网格 + Kraken 紫光流体算力波形画布 + 实时遥测终端**
   - 高 DPI Canvas 2D 实时渲染 60fps 精密网格与指针交互式 Kraken Purple 流体算力波纹及翡翠绿验签粒子。
   - 右侧金融级遥测终端实时呈现 `399 tok/s Peak (DFlash2)`、`95.0% LoCoMo`、`0 B Air-Gap`、`55.6% (20/36)` 与类订单簿状态流，底部配无缝滚动实时性能条。
2. **交互组件 #1 · PolyStrata MoE + BasinKV 机构级吞吐路由仪 (`#polystrata`)**
   - 支持切换 4 档真实硬件配置（`24 GB RTX 4090 D` / `12 GB 跑 125B RTX 3060` / `8 GB Qwen4-35B-A3B` / `Apple M5 Ultra`），触发 GSAP 数字滚动与 Canvas 2D GPU/RAM/SSD 三级专家迁移数据流。
   - 右侧交互式 SVG 曲线支持 `128K` / `256K` 切换，直观对比传统 Full KV Cache 与 BasinKV 稀疏卸载的显存占用与节省比例。
3. **交互组件 #2 · Privacy Airlock 金库级实时脱敏演练台 (`#airlock`)**
   - 支持 3 组真实高敏场景（生产密钥与数据库凭证 / 内网拓扑与 K8s 排障 / 客户机密与并购项目代号），单遍最长优先实体识别，分步演示易失 RAM 脱敏（0 B 落盘）与 SSE 原位还原。
   - 支持一键切换 **Air-Gap 0 B 四进程纯本地硬锁**，实时阻断外网出站并切换为 `OUTBOUND: 0 B` 本地闭环模式。
4. **交互组件 #3 · Kraken 风格实测硬件行情板 & LoCoMo 95% 对比仪 (`#benchmarks`)**
   - 6 档真实 Mac / NVIDIA 实测硬件数据支持平台筛选（`全部 6` / `Apple Silicon 3` / `NVIDIA RTX 3`）与双维度排序（`tok/s` / `SimplexAI 分数`），切换时触发 GSAP 数字动画与电光紫速度条。
   - 下方双栏柱状图展示 **LoCoMo 95.0%**（领先 Zep 94.7%、Mem0 92.5%、Hindsight 92.0%、GPT-4o-mini 72.9%、OpenAI Memory 52.9%）与 **Linger Benchmark 36 项工作流 55.6% (20/36)**。
5. **交互组件 #4 · 全端原生下载 + Ed25519 Fail-Closed 实时验签台 + SHA-256 审批卡 (`#install`)**
   - 12px 圆角 OS 切换（`macOS` / `Windows` / `Linux` / `Mobile`）、一键复制反馈、点击运行 `LINGERX_DRY_RUN=1` 四步动画验签（含固定公钥指纹 `a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c` 与翡翠绿脉冲环）。
   - 右侧 **SHA-256 载荷哈希锁审批卡** 支持切换待审动作、一键批准验签放行（`HASH MATCHED · 已放行`）与模拟 1 字节篡改触发 `FAIL-CLOSED · 已熔断`。
6. **补充架构微交互 (`#architecture`)**
   - L1/L2 永不断电内核支持点击「模拟桌面壳热升级」演示 `0ms DROP` 保持 4 个 Agent 在线；24 GB 四级进程归因支持「一键安全减压」安全释放 7.4 GB 内存防 OOM。

---

## 3. 实机无头 Chromium QA 与视觉抽查结果

- **构建校验**：`npm run build`（`tsc --noEmit && vite build`）零警告零错误，单文件 `dist/index.html` 体积 `230.70 kB`。
- **运行时健康**：
  - `consoleErrors`: **0**
  - `pageErrors`: **0**
  - `local404s`: **0**
- **布局与规范红线**：
  - 桌面端 `1440×900` 水平溢出：`0 px`
  - 移动端 `390×844` 水平溢出：`0 px`
  - 全站按钮最大圆角：`12 px`（`0` 违规胶囊按钮）
  - 首屏 0 秒可见性：`true`（支持 `prefers-reduced-motion`）
- **交互实测验证**：
  - PolyStrata 切换 `12 GB 跑 125B` → `45.5 tok/s`，`128K` 节省 `87.3%`；切换 `24 GB 4090 D` → `191 tok/s`。
  - Privacy Airlock 场景 2 还原 `prod-k8s-core.internal` 通过，Air-Gap 切换输出 `OUTBOUND: 0 B`。
  - 硬件行情板筛选：`NVIDIA = 3 行`、`Mac = 3 行`、`全部 = 6 行`。
  - 下载验签台：`Windows` 命令匹配 `install.ps1`，`LINGERX_DRY_RUN=1` 达 `VERIFIED · 100% PASS`，SHA-256 审批卡篡改熔断与批准放行均通过。
- **人工逐张视觉审图修复**：
  - 第一轮审图定位并修复了 6 处细节：添加内联 SVG favicon 消除 404；修复 PolyStrata Canvas 右上角 `tok/s` 贴边与绿点重叠；升级 Airlock 高亮为单遍最长优先正则避免 IP 嵌套破坏 DB URI；为 `.section` 添加 `scroll-margin-top: 74px` 防止吸顶导航遮挡标题；移动端允许长按钮自动换行彻底消除 41px 溢出。第二轮全部 6 张截图逐一复查通过。

---

## 4. 交付文件清单

位于 `C:\Users\Administrator\Documents\LingerX-DesignMD-Showdown-20261226\05-kraken\`：

- `index.html`（单文件自包含离线可运行版本）
- `dist/index.html`（Vite 单文件构建产物）
- `DESIGN.md`（从 `_design-mds\5-kraken-DESIGN.md` 完整复制）
- `REPORT.md`（本交付报告）
- `demo.mp4`（1280×720 H.264 交互演示录屏）
- `screenshots/01-hero-desktop.png`
- `screenshots/02-polystrata-desktop.png`
- `screenshots/03-airlock-desktop.png`
- `screenshots/04-benchmarks-install-desktop.png`
- `screenshots/05-fullpage-desktop.png`
- `screenshots/06-mobile-hero.png`
