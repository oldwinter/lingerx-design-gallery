# LingerX Design Gallery — 134 × `DESIGN.md` 全量视觉实验画廊

![Progress](https://img.shields.io/badge/Progress-5%20%2F%20134%20(3.7%25)-2251ff?style=flat-square)
![LingerX](https://img.shields.io/badge/LingerX-v0.13.0-051c2c?style=flat-square)
![License](https://img.shields.io/badge/License-Modified%20Apache%202.0-149e61?style=flat-square)

围绕同一份核验产品简报（**[LingerX v0.13.0](./LINGERX_BRIEF.md)**），将 [`voltagent/awesome-design-md`](https://github.com/voltagent/awesome-design-md) 全库 **134 套**世界级产品设计语言逐一演绎为自包含单文件、全交互、零外部 JS CDN 依赖的旗舰级官方落地页，并在根目录提供高密度“一眼筛选”可视化画廊与多屏实时对比台。

- **在线可视化筛选画廊（GitHub Pages）**：https://oldwinter.github.io/lingerx-design-gallery/
- **LingerX 产品事实源**：[LINGERX_BRIEF.md](./LINGERX_BRIEF.md)
- **原版 134 份 DESIGN.md 总库**：[`design-mds/`](./design-mds/)
- **43 批跨行业混排制作计划**：[`batches/manifest.json`](./batches/manifest.json)

![LingerX Design Gallery Preview](./gallery-preview.webp)

## 已上线成品清单（5 / 134）

| # | 风格 | 极性 / 圆角 | 核心色板 | 字体 | QA 状态 | 链接 |
|---|---|---|---|---|---|---|
| 01 | **McKinsey** (`mckinsey`) | `dual` / `sharp` | `#ffffff` `#051c2c` `#2251ff` `#00a9f4` `#f7f7f7` | Plus Jakarta Sans, Inter | PASS (0 err / 0 overflow) | [在线体验](https://oldwinter.github.io/lingerx-design-gallery/styles/mckinsey/) · [DESIGN.md](./styles/mckinsey/DESIGN.md) |
| 02 | **Svelte** (`svelte`) | `light` / `tight` | `#ffffff` `#ebf3f9` `#d43008` `#ff3e00` `#262626` | DM Serif Display, Georgia | PASS (0 err / 0 overflow) | [在线体验](https://oldwinter.github.io/lingerx-design-gallery/styles/svelte/) · [DESIGN.md](./styles/svelte/DESIGN.md) |
| 03 | **Mintlify** (`mintlify`) | `dual` / `pill` | `#87a8c8` `#f5e9d8` `#00d4a4` `#0a0a0a` `#f55a3c` | Inter, Geist Mono | PASS (0 err / 0 overflow) | [在线体验](https://oldwinter.github.io/lingerx-design-gallery/styles/mintlify/) · [DESIGN.md](./styles/mintlify/DESIGN.md) |
| 04 | **Warp** (`warp`) | `dark` / `tight` | `#2b2622` `#383330` `#f7f5f0` `#c9c0ad` `#3f3a36` | Inter, Instrument Serif | PASS (0 err / 0 overflow) | [在线体验](https://oldwinter.github.io/lingerx-design-gallery/styles/warp/) · [DESIGN.md](./styles/warp/DESIGN.md) |
| 05 | **Kraken** (`kraken`) | `light` / `rounded` | `#ffffff` `#101114` `#7132f5` `#149e61` `#dedee5` | Plus Jakarta Sans, IBM Plex Sans | PASS (0 err / 0 overflow) | [在线体验](https://oldwinter.github.io/lingerx-design-gallery/styles/kraken/) · [DESIGN.md](./styles/kraken/DESIGN.md) |

## 本地开发与批量构建指令

```bash
# 安装根目录共享工具链（vite / typescript / gsap / vite-plugin-singlefile / playwright / sharp）
npm install

# 构建单套风格为自包含单文件 styles/<slug>/index.html
node scripts/build-style.mjs <slug>

# 无头 Chromium 自动化质检 + 生成 4 张高清 WebP 截图与 qa.json
node scripts/qa-style.mjs <slug>

# 重新扫描 134 份 DESIGN.md 与已完成成品，刷新 catalog.json 与本 README.md
node scripts/rebuild-catalog.mjs

# 重新生成剩余风格的 43 批跨行业/跨极性混排队列
node scripts/generate-batches.mjs
```

## 仓库结构

```text
lingerx-design-gallery/
├── index.html              # 根目录旗舰“一眼筛选”可视化画廊（含全屏活页预览与 2-4 屏对比）
├── catalog.json            # 全量 134 套元数据与构建/QA 状态索引（由 scripts/rebuild-catalog.mjs 生成）
├── LINGERX_BRIEF.md        # LingerX v0.13.0 唯一权威产品文案与 4 大交互组件验收规范
├── design-mds/<slug>/      # 全部 134 份原版 DESIGN.md（完整保留署名与协议头）
├── styles/<slug>/          # 每套已完成落地页：index.html、DESIGN.md、REPORT.md、meta.json、qa.json、screenshots/*.webp、src/
├── batches/manifest.json   # 43 批 × 3 套跨行业/跨明暗轮转排期清单
└── scripts/                # 共享单文件打包、无头 Chromium 质检、目录索引与批次生成脚本
```

---

*LingerX 开源遵循 Modified Apache 2.0 协议，致敬上游 Linger（© 2026 SIMPLEX AI TECHNOLOGIES PTE. LTD.）；全部 134 份 `DESIGN.md` 源自 [`voltagent/awesome-design-md`](https://github.com/voltagent/awesome-design-md)（getdesign.md）。*
