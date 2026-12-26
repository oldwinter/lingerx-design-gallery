export interface HardwareProfile {
  id: string;
  label: string;
  shortLabel: string;
  gpu: string;
  ram: string;
  model: string;
  modelParams: string;
  tokBase: number;
  tokMax: number;
  dflashPeak?: number;
  contextK: number;
  vramUsedGb: number;
  vramTotalGb: number;
  ramPrefetchGb: number;
  hotExperts: number;
  warmExperts: number;
  totalExperts: number;
  basinCompression: string;
  summary: string;
  terminalCmd: string;
  logs: string[];
}

export const POLYSTRATA_PROFILES: HardwareProfile[] = [
  {
    id: 'nv-8g',
    label: '8 GB 显存 · 128K 长上下文',
    shortLabel: '8 GB · Qwen4-35B-A3B',
    gpu: '消费级 8 GB VRAM GPU',
    ram: '32 GB System RAM',
    model: 'Qwen4-35B-A3B',
    modelParams: '35B MoE (3B Active)',
    tokBase: 82,
    tokMax: 94,
    contextK: 128,
    vramUsedGb: 7.4,
    vramTotalGb: 8,
    ramPrefetchGb: 14.2,
    hotExperts: 16,
    warmExperts: 18,
    totalExperts: 64,
    basinCompression: 'BasinKV 稀疏卸载 · 128K KV 仅占 1.38 GB',
    summary:
      'BasinKV 将 128K 长上下文注意力池稀疏卸载，8 GB 消费级显卡稳定跑出 82–94 tok/s，全程零云端 Token 费。',
    terminalCmd:
      'lingerx serve Qwen4-35B-A3B --engine polystrata --kv basinkv --ctx 131072 --vram-budget 7.5G',
    logs: [
      '[polystrata] pin 16 hot experts -> VRAM (5.92 GB) | 48 cold experts -> pinned RAM',
      '[basinkv] sparse sink-retention active: 128K context compressed 6.8x (1.38 GB VRAM)',
      '[scheduler] PCIe prefetch hit-rate 98.4% | steady decode 88.6 tok/s (range 82–94 tok/s)',
      '[billing] cloud egress: 0 B · token cost: $0.00/1M',
    ],
  },
  {
    id: 'rtx-3060-12g',
    label: 'RTX 3060 12 GB · 跑 125B 旗舰',
    shortLabel: '12 GB · 125B 旗舰',
    gpu: 'NVIDIA RTX 3060 12 GB',
    ram: '64 GB DDR4/DDR5 RAM 协同',
    model: 'Qwen3.8-Flash-Next (125B)',
    modelParams: '125B Frontier MoE',
    tokBase: 45.5,
    tokMax: 45.5,
    contextK: 128,
    vramUsedGb: 11.2,
    vramTotalGb: 12,
    ramPrefetchGb: 41.8,
    hotExperts: 22,
    warmExperts: 24,
    totalExperts: 64,
    basinCompression: 'PolyStrata 三级权重分级 + 64 GB RAM 异步预取',
    summary:
      '普通 RTX 3060 12 GB 协同 64 GB 内存，直接驱动 125B Claude 级大模型达到 45.5 tok/s，彻底打破顶级模型云端垄断。',
    terminalCmd:
      'lingerx serve Qwen3.8-Flash-Next-125B --engine polystrata --ram-coop 64G --vram 12G',
    logs: [
      '[polystrata] 125B MoE mapped: 22 hot experts in RTX 3060 VRAM + 24 warm prefetch buffers',
      '[dma-ring] async host-to-device stream overlap 96.1% across 64 GB RAM tier',
      '[decode] Qwen3.8-Flash-Next 125B -> 45.5 tok/s sustained (Claude-tier local reasoning)',
      '[billing] local silicon only · 0 API keys · $0.00 marginal cost',
    ],
  },
  {
    id: 'rtx-4090d-24g',
    label: 'RTX 4090 D 24 GB · 256K + DFlash2',
    shortLabel: '24 GB 4090 D · 399 tok/s',
    gpu: 'NVIDIA RTX 4090 D 24 GB',
    ram: '64 GB System RAM',
    model: 'Qwen4-35B-A3B + DFlash2',
    modelParams: '35B MoE · 256K Context',
    tokBase: 131,
    tokMax: 191,
    dflashPeak: 399,
    contextK: 256,
    vramUsedGb: 21.8,
    vramTotalGb: 24,
    ramPrefetchGb: 12.6,
    hotExperts: 44,
    warmExperts: 14,
    totalExperts: 64,
    basinCompression: 'BasinKV 256K 全仓上下文 + DFlash2 投机解码峰值 399 tok/s',
    summary:
      'RTX 4090 D 24 GB 在 256K 超长上下文中直飙 131–191 tok/s，开启 DFlash2 投机解码峰值突破 399 tok/s。',
    terminalCmd:
      'lingerx serve Qwen4-35B-A3B --engine polystrata --kv basinkv --ctx 262144 --speculative dflash2',
    logs: [
      '[polystrata] 44/64 experts locked in 24 GB VRAM | tensor core utilization 94%',
      '[basinkv] 256K window active · sparse retrieval overhead < 0.9 ms/step',
      '[dflash2] draft acceptance 4.6x -> base 131–191 tok/s | burst peak 399.0 tok/s',
      '[thermal] zero cloud round-trip · sub-18ms time-to-first-token',
    ],
  },
  {
    id: 'm5-ultra',
    label: 'Apple M5 Ultra · 256K 统一内存',
    shortLabel: 'M5 Ultra · 105 tok/s',
    gpu: 'Apple M5 Ultra (Metal 4)',
    ram: 'Unified High-Bandwidth Memory',
    model: 'Qwen4-35B-A3B · 256K',
    modelParams: '35B MoE · Zero-Copy UMA',
    tokBase: 105,
    tokMax: 105,
    contextK: 256,
    vramUsedGb: 28.4,
    vramTotalGb: 64,
    ramPrefetchGb: 0,
    hotExperts: 54,
    warmExperts: 10,
    totalExperts: 64,
    basinCompression: 'Metal 统一内存零拷贝 + BasinKV 256K 原生驻留',
    summary:
      '在 Apple M5 Ultra 上利用统一内存零拷贝路径与 BasinKV，256K 全上下文稳定保持 105 tok/s，静音全天候待命。',
    terminalCmd:
      'lingerx serve Qwen4-35B-A3B --backend metal --kv basinkv --ctx 262144 --zero-copy',
    logs: [
      '[metal] unified memory zero-copy graph compiled · 54 hot experts resident',
      '[basinkv] 256K long-context KV cache pinned in UMA with sparse pruning',
      '[decode] Apple M5 Ultra steady throughput: 105.0 tok/s @ 256K context',
      '[power] whisper-quiet local daemon · zero cloud token spend',
    ],
  },
];

export interface AirlockScenario {
  id: string;
  label: string;
  tag: string;
  rawInput: string;
  entities: Array<{
    original: string;
    token: string;
    kind: string;
  }>;
  cloudPayload: string;
  cloudResponse: string;
  restoredOutput: string;
}

export const AIRLOCK_SCENARIOS: AirlockScenario[] = [
  {
    id: 'aws-db',
    label: '生产密钥 + 内网 DB IP',
    tag: 'SECRET / IPV4 / CODENAME',
    rawInput:
      '排查 Project-Helios 慢查询：用密钥 sk-live-9f84a2c7e10b 连接内网主库 10.24.198.42:5432，检查 billing_ledger 索引。',
    entities: [
      { original: 'Project-Helios', token: '<PROJ_7A>', kind: '项目代号' },
      { original: 'sk-live-9f84a2c7e10b', token: '<KEY_01>', kind: 'API 密钥' },
      { original: '10.24.198.42:5432', token: '<INT_IP_02>', kind: '内网地址' },
    ],
    cloudPayload:
      '排查 <PROJ_7A> 慢查询：用密钥 <KEY_01> 连接内网主库 <INT_IP_02>，检查 billing_ledger 索引。',
    cloudResponse:
      '建议在 <INT_IP_02> 上针对 <PROJ_7A> 执行 CONCURRENTLY 复合索引，并轮换受影响凭证 <KEY_01> 的只读作用域。',
    restoredOutput:
      '建议在 10.24.198.42:5432 上针对 Project-Helios 执行 CONCURRENTLY 复合索引，并轮换受影响凭证 sk-live-9f84a2c7e10b 的只读作用域。',
  },
  {
    id: 'sso-git',
    label: 'SSO Token + 内网 Git',
    tag: 'TOKEN / HOST / CLIENT',
    rawInput:
      '帮我将 Client-Meridian 的热修推送到内网仓库 git.corp.internal/core，鉴权使用 ghp_94xKm2Qv88Lp10Zr。',
    entities: [
      { original: 'Client-Meridian', token: '<CLIENT_09>', kind: '客户代号' },
      { original: 'git.corp.internal/core', token: '<HOST_04>', kind: '内网域名' },
      { original: 'ghp_94xKm2Qv88Lp10Zr', token: '<TOKEN_03>', kind: '访问令牌' },
    ],
    cloudPayload:
      '帮我将 <CLIENT_09> 的热修推送到内网仓库 <HOST_04>，鉴权使用 <TOKEN_03>。',
    cloudResponse:
      '已为 <CLIENT_09> 生成签名提交脚本；推送目标 <HOST_04> 将在本地经由 Fill-Not-Reveal 金库注入 <TOKEN_03>，不暴露明文。',
    restoredOutput:
      '已为 Client-Meridian 生成签名提交脚本；推送目标 git.corp.internal/core 将在本地经由 Fill-Not-Reveal 金库注入 ghp_94xKm2Qv88Lp10Zr，不暴露明文。',
  },
  {
    id: 'stripe-audit',
    label: 'Webhook 密钥 + 财务内网',
    tag: 'WEBHOOK / CIDR / AUDIT',
    rawInput:
      '核对 Q4-Apex-Audit 对账差异：使用 whsec_71aC90eF22bM 验证来自 172.16.4.88 的回调签名并导出摘要。',
    entities: [
      { original: 'Q4-Apex-Audit', token: '<AUDIT_12>', kind: '机密项目' },
      { original: 'whsec_71aC90eF22bM', token: '<SECRET_05>', kind: 'Webhook 密钥' },
      { original: '172.16.4.88', token: '<INT_IP_06>', kind: '财务节点' },
    ],
    cloudPayload:
      '核对 <AUDIT_12> 对账差异：使用 <SECRET_05> 验证来自 <INT_IP_06> 的回调签名并导出摘要。',
    cloudResponse:
      '已完成 <AUDIT_12> 验签逻辑生成：校验 <INT_IP_06> 时间戳防重放，使用 <SECRET_05> 计算 HMAC-SHA256 摘要。',
    restoredOutput:
      '已完成 Q4-Apex-Audit 验签逻辑生成：校验 172.16.4.88 时间戳防重放，使用 whsec_71aC90eF22bM 计算 HMAC-SHA256 摘要。',
  },
];

export interface HardwareBenchRow {
  id: string;
  platform: 'mac' | 'nvidia';
  hardware: string;
  model: string;
  tokPerSec: number;
  simplexScore: number;
  equivalent: string;
  highlight?: boolean;
}

export const HARDWARE_BENCHMARKS: HardwareBenchRow[] = [
  {
    id: 'mac-16',
    platform: 'mac',
    hardware: 'Mac 16 GB',
    model: 'Spark-X2.6-4B Q4_K_M',
    tokPerSec: 41.0,
    simplexScore: 31.5,
    equivalent: '≈ Gemini 2.5 Pro',
  },
  {
    id: 'mac-24',
    platform: 'mac',
    hardware: 'Mac 24 GB',
    model: 'Inkling 2 Mini UD-IQ3_XXS',
    tokPerSec: 29.9,
    simplexScore: 53.4,
    equivalent: '≈ Claude Sonnet 4.6',
  },
  {
    id: 'mac-32',
    platform: 'mac',
    hardware: 'Mac 32 GB',
    model: 'Inkling 2 Mini UD-Q4_K_M',
    tokPerSec: 30.0,
    simplexScore: 54.2,
    equivalent: '≈ Claude Sonnet 4.6',
  },
  {
    id: 'nv-8',
    platform: 'nvidia',
    hardware: 'NVIDIA 8 GB + 32 GB',
    model: 'Inkling 2 Mini UD-Q3_K_XL',
    tokPerSec: 50.0,
    simplexScore: 53.9,
    equivalent: '≈ Claude Sonnet 4.6',
  },
  {
    id: 'nv-12',
    platform: 'nvidia',
    hardware: 'NVIDIA 12 GB + 32 GB',
    model: 'Inkling 2 Mini UD-Q3_K_XL',
    tokPerSec: 68.0,
    simplexScore: 53.9,
    equivalent: '≈ Claude Sonnet 4.6',
  },
  {
    id: 'nv-24',
    platform: 'nvidia',
    hardware: 'NVIDIA 24 GB + 64 GB',
    model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS',
    tokPerSec: 128.5,
    simplexScore: 58.8,
    equivalent: '≈ Claude Opus 4.6',
    highlight: true,
  },
];

export interface ScoreBar {
  name: string;
  score: number;
  note?: string;
  isLingerX?: boolean;
}

export const LOCOMO_SCORES: ScoreBar[] = [
  { name: 'LingerX Memory Wiki', score: 95.0, note: '本机纯文本 Markdown 图谱', isLingerX: true },
  { name: 'Zep', score: 94.7 },
  { name: 'Mem0', score: 92.5 },
  { name: 'Hindsight', score: 92.0 },
  { name: 'GPT-4o-mini', score: 72.9 },
  { name: 'OpenAI Memory', score: 52.9 },
];

export const LINGER_WORKFLOW_SCORES: ScoreBar[] = [
  {
    name: 'Inkling 2 Mini (本地 RTX 5060 8 GB)',
    score: 55.6,
    note: '20 / 36 项端到端真实任务通过',
    isLingerX: true,
  },
  { name: 'GPT-5.6-Sol (云端)', score: 41.7, note: '15 / 36' },
  { name: 'GPT-5.6-Luna (云端)', score: 22.2, note: '8 / 36' },
];

export interface InstallPlatform {
  id: 'macos' | 'windows' | 'linux' | 'mobile';
  label: string;
  badge: string;
  command: string;
  dryRunCommand: string;
  artifact: string;
  notes: string;
  dryRunLines: string[];
}

export const ED25519_FINGERPRINT =
  'a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c';

export const INSTALL_PLATFORMS: InstallPlatform[] = [
  {
    id: 'macos',
    label: 'macOS',
    badge: 'Apple Silicon · .dmg',
    command: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    dryRunCommand: 'LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    artifact: 'LingerX-0.13.0-arm64.dmg',
    notes: '免 sudo · 升级完整保留 ~/.lingerx · Metal 4 原生加速',
    dryRunLines: [
      '$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
      '[dry-run] arch=darwin-arm64 · target=~/Applications/LingerX.app (no sudo required)',
      '[edge-verify] GET https://lingerx.oldwinter.top/releases/v0.13.0/manifest.sig (Fail-Closed)',
      `[ed25519] pinned key matched: ${ED25519_FINGERPRINT}`,
      '[sha256] LingerX-0.13.0-arm64.dmg digest OK · existing ~/.lingerx state preserved',
      '[dry-run] PASS · 0 files written · ready to install v0.13.0',
    ],
  },
  {
    id: 'windows',
    label: 'Windows',
    badge: 'x64 · setup.exe / portable.zip',
    command: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    dryRunCommand:
      'powershell -c "$env:LINGERX_DRY_RUN=1; irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    artifact: 'LingerX-0.13.0-x64-setup.exe',
    notes: '免 UAC 提权 · 内置 PowerShell & Git Bash（无需 WSL）· 升级保留 ~/.lingerx',
    dryRunLines: [
      'PS> $env:LINGERX_DRY_RUN=1; irm https://lingerx.oldwinter.top/install.ps1 | iex',
      '[dry-run] arch=win32-x64 · user-scope install (no UAC prompt · no WSL required)',
      '[runtime] bundled PowerShell 7 & Git Bash bridge detected · CUDA 12.x ready',
      `[ed25519] pinned key matched: ${ED25519_FINGERPRINT}`,
      '[sha256] LingerX-0.13.0-x64-setup.exe verified · %USERPROFILE%\\.lingerx preserved',
      '[dry-run] PASS · 0 files modified · Fail-Closed supply chain intact',
    ],
  },
  {
    id: 'linux',
    label: 'Linux',
    badge: 'x64 · .tar.gz / Docker Compose',
    command: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    dryRunCommand: 'LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    artifact: 'lingerx-0.13.0-linux-x64.tar.gz',
    notes: '免 root · 支持 systemd 用户守护 & Docker Compose 无头部署',
    dryRunLines: [
      '$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
      '[dry-run] arch=linux-x64 · install prefix ~/.local/bin (no sudo required)',
      '[edge-verify] Cloudflare Worker Ed25519 signature verified (Fail-Closed)',
      `[ed25519] pinned key matched: ${ED25519_FINGERPRINT}`,
      '[sha256] lingerx-0.13.0-linux-x64.tar.gz verified · ~/.lingerx untouched',
      '[dry-run] PASS · 0 bytes written · ready for local or Docker Compose run',
    ],
  },
  {
    id: 'mobile',
    label: 'Mobile',
    badge: 'Android .apk · iOS TestFlight',
    command: 'lingerx pair --qr --tailnet-only --verify-ed25519',
    dryRunCommand: 'lingerx pair --dry-run --check-mobile-bridge',
    artifact: 'LingerX-0.13.0-arm64.apk · iOS TestFlight',
    notes: '端到端加密连接本机 LingerX 内核 · 随时在手机审批 SHA-256 载荷锁与接管会话',
    dryRunLines: [
      '$ lingerx pair --dry-run --check-mobile-bridge',
      '[mobile] Android .apk (Ed25519 signed) & iOS TestFlight channel online',
      '[tunnel] point-to-point encrypted session · zero central relay storage',
      `[ed25519] device trust root: ${ED25519_FINGERPRINT}`,
      '[approval] SHA-256 payload hash-lock push approvals enabled on mobile',
      '[dry-run] PASS · pair QR ready on desktop Live Center (⌘.)',
    ],
  },
];

export interface MemoryFile {
  path: string;
  updated: string;
  tokens: string;
  content: string[];
}

export const MEMORY_WIKI_FILES: MemoryFile[] = [
  {
    path: '~/.lingerx/wiki/rules/dreaming-learned.md',
    updated: '03:14 夜间 Dreaming 递归沉淀',
    tokens: '0 Token (无变更静默)',
    content: [
      '# 夜间自学习规则 · Dreaming v4',
      '- [规则 #14] 用户提到「发版前检查」时，自动串联 `LINGERX_DRY_RUN=1` 与 Ed25519 验签。',
      '- [规则 #19] 凡涉及内部仓库与客户代号的外发请求，强制经过 Privacy Airlock 内存脱敏。',
      '- [规则 #23] 凌晨 00:00–08:00 若邮件与监控无新增异常，严格遵守安静契约（0 Token，零推送）。',
      '- [同步范围] 已自动广播至 Claude Code · Codex · Pi · Antigravity 全员上下文。',
    ],
  },
  {
    path: '~/.lingerx/wiki/projects/polystrata-release.md',
    updated: '昨日 21:40 会议纪要自动归档',
    tokens: 'Plain Markdown · Git 可追踪',
    content: [
      '# Project · LingerX v0.13.0 发布主线',
      '- 目标显存档位：RTX 3060 12 GB 稳定 45.5 tok/s（125B）；RTX 4090 D 24 GB 256K 达 191 tok/s。',
      '- 供应链红线：Cloudflare Worker 边缘强制 Ed25519 验签，失败即阻断（Fail-Closed）。',
      '- 已知关联：[[people/infra-lead]] 负责验证 Windows 免 UAC 安装器与 Git Bash 内置链。',
      '- 检索命中率：LoCoMo 评测集实测 95.0%，全部以明文 Markdown 保存在本地磁盘。',
    ],
  },
  {
    path: '~/.lingerx/wiki/triggers/on-events.md',
    updated: '持续事件监听 (--on)',
    tokens: '安静契约 · 按需唤醒',
    content: [
      '# Another Me · 主动事件监听契约',
      'lingerx watch --on mail.urgent --quiet-if-unchanged',
      'lingerx watch --on ci.failed --agent codex --sandbox airlock',
      'lingerx watch --on calendar.ended --append ~/.lingerx/wiki/meetings/',
      '→ 状态：当前 3 条监听器在线 · 过去 6 小时无异常事件 · 消耗 0 云端 Token。',
    ],
  },
];
