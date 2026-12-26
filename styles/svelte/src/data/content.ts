export interface PolyTier {
  id: string;
  chipLabel: string;
  modelName: string;
  hardwareSpec: string;
  toksStd: number;
  toksRange: string;
  toksDflash?: number;
  contextWindow: string;
  vramPct: number;
  ramPct: number;
  nvmePct: number;
  activeExperts: number;
  totalExperts: number;
  sparseRatio: string;
  summary: string;
  traceLines: string[];
  curvePoints: number[]; // Normalized VRAM usage at 0K, 32K, 64K, 128K, 192K, 256K (0..100)
}

export const POLY_TIERS: PolyTier[] = [
  {
    id: 'vram-12gb',
    chipLabel: '12 GB · 125B 旗舰',
    modelName: 'Qwen3.8-Flash-Next (125B)',
    hardwareSpec: 'RTX 3060 12 GB + 64 GB RAM',
    toksStd: 45.5,
    toksRange: '45.5 tok/s',
    contextWindow: '128K',
    vramPct: 86,
    ramPct: 68,
    nvmePct: 18,
    activeExperts: 4,
    totalExperts: 16,
    sparseRatio: 'BasinKV 4.8× 稀疏压缩',
    summary: '消费级 12 GB 显卡协同 64 GB 内存跑满 125B Claude 级大脑，零云端 Token 费。',
    traceLines: [
      '[polystrata] detect GPU: NVIDIA RTX 3060 (12,288 MiB VRAM)',
      '[polystrata] mount 125B MoE graph -> hot experts pinned in VRAM (10.4 GiB)',
      '[polystrata] warm experts mapped to 64 GB DDR4 zero-copy ring buffer',
      '[basinkv] sparse attention sink + basin eviction enabled (128K ctx)',
      '[router] token #1024 -> experts [E02, E07, E11, E14] HIT VRAM (94.2%)',
      '[perf] sustained decode: 45.5 tok/s · cloud_cost=$0.00',
    ],
    curvePoints: [18, 32, 46, 63, 74, 82],
  },
  {
    id: 'vram-8gb',
    chipLabel: '8 GB · 128K',
    modelName: 'Qwen4-35B-A3B (MoE)',
    hardwareSpec: '8 GB VRAM + 32 GB RAM',
    toksStd: 88,
    toksRange: '82–94 tok/s @ 128K',
    contextWindow: '128K',
    vramPct: 79,
    ramPct: 44,
    nvmePct: 8,
    activeExperts: 3,
    totalExperts: 16,
    sparseRatio: 'BasinKV 6.1× 稀疏压缩',
    summary: '8 GB 轻薄/入门独显配合 BasinKV 稀疏长上下文，128K 长文依旧保持 82–94 tok/s 流畅输出。',
    traceLines: [
      '[polystrata] detect GPU: 8 GB Consumer VRAM + 32 GB System RAM',
      '[polystrata] load Qwen4-35B-A3B -> 3B active parameters resident in VRAM',
      '[basinkv] 128K long-context basin paging active (6.1x KV reduction)',
      '[router] dynamic prefetch queue depth=3 -> stall_rate=0.02%',
      '[perf] 128K window throughput: 82–94 tok/s · cloud_cost=$0.00',
    ],
    curvePoints: [14, 24, 35, 51, 64, 73],
  },
  {
    id: 'vram-24gb',
    chipLabel: '24 GB 4090 D · 256K',
    modelName: 'Qwen4-35B-A3B / DFlash2',
    hardwareSpec: 'RTX 4090 D 24 GB + 64 GB RAM',
    toksStd: 164,
    toksRange: '131–191 tok/s @ 256K',
    toksDflash: 399,
    contextWindow: '256K',
    vramPct: 72,
    ramPct: 31,
    nvmePct: 4,
    activeExperts: 5,
    totalExperts: 16,
    sparseRatio: 'BasinKV 256K + DFlash2 投机',
    summary: 'RTX 4090 D 24 GB 在 256K 超长上下文稳跑 131–191 tok/s；开启 DFlash2 峰值飙至 399 tok/s。',
    traceLines: [
      '[polystrata] detect GPU: RTX 4090 D (24,576 MiB VRAM)',
      '[basinkv] 256K ultra-long context basin active -> zero OOM wall',
      '[dflash2] speculative draft verifier armed (accept_len=4.6 tokens)',
      '[router] L1 expert cache hit 99.1% · PCIe overhead < 1.2%',
      '[perf] sustained 131–191 tok/s @ 256K · DFlash2 peak 399 tok/s',
    ],
    curvePoints: [12, 20, 29, 41, 52, 62],
  },
  {
    id: 'apple-m5',
    chipLabel: 'Apple M5 Ultra · 256K',
    modelName: 'Qwen4-35B-A3B Unified',
    hardwareSpec: 'Apple M5 Ultra · Unified Memory',
    toksStd: 105,
    toksRange: '105 tok/s @ 256K',
    contextWindow: '256K',
    vramPct: 66,
    ramPct: 66,
    nvmePct: 0,
    activeExperts: 4,
    totalExperts: 16,
    sparseRatio: 'Unified Zero-Copy BasinKV',
    summary: 'Apple Silicon 统一内存架构实现零 PCIe 拷贝调度，256K 长上下文全程稳跑 105 tok/s。',
    traceLines: [
      '[polystrata] detect Metal Backend: Apple M5 Ultra Unified Fabric',
      '[memory] zero-copy shared address space -> NVMe swap disabled (0%)',
      '[basinkv] Metal flash-basin kernel compiled for 256K sequence',
      '[router] active expert residency 100% unified pool',
      '[perf] sustained 105 tok/s @ 256K · whisper-quiet acoustics',
    ],
    curvePoints: [15, 23, 33, 45, 56, 65],
  },
];

export interface AirlockReplacement {
  raw: string;
  token: string;
  category: string;
}

export interface AirlockPreset {
  id: string;
  label: string;
  latencyMs: string;
  rawLines: string[];
  replacements: AirlockReplacement[];
  cloudReplyTemplate: string[];
}

export const AIRLOCK_PRESETS: AirlockPreset[] = [
  {
    id: 'api-key',
    label: '1. 生产 API 密钥排查',
    latencyMs: '0.42 ms',
    rawLines: [
      '# 排查支付网关 502 异常',
      '请检查调用日志并帮我重构重试拦截器：',
      'STRIPE_LIVE_KEY=sk_live_9f8e7d6c5b4a3210lingerx',
      'WEBHOOK_SECRET=whsec_a41b9902f8c7e11d309a',
      '账号邮箱：ops-billing@acme-corp.internal',
      '要求：保持幂等键不变，输出 TypeScript 补丁。',
    ],
    replacements: [
      { raw: 'sk_live_9f8e7d6c5b4a3210lingerx', token: '⟦LX_KEY_01⟧', category: 'API_SECRET' },
      { raw: 'whsec_a41b9902f8c7e11d309a', token: '⟦LX_HOOK_02⟧', category: 'WEBHOOK_SECRET' },
      { raw: 'ops-billing@acme-corp.internal', token: '⟦LX_MAIL_03⟧', category: 'INTERNAL_EMAIL' },
    ],
    cloudReplyTemplate: [
      '// SSE 流式响应已由本机 RAM 气闸实时还原',
      'export async function retryGateway(req: Request) {',
      '  const key = process.env.STRIPE_LIVE_KEY ?? "sk_live_9f8e7d6c5b4a3210lingerx";',
      '  const sig = verifyWebhook("whsec_a41b9902f8c7e11d309a", req);',
      '  // 告警抄送回填: ops-billing@acme-corp.internal',
      '  return withIdempotency(req, { key, sig, maxRetries: 3 });',
      '}',
    ],
  },
  {
    id: 'intranet-ip',
    label: '2. 内网 10.24.8.19 拓扑运维',
    latencyMs: '0.36 ms',
    rawLines: [
      '# 内网数据库主从延迟诊断',
      '主库地址：10.24.8.19:5432（集群 pg-prod-shanghai）',
      '只读副本：10.24.8.23:5432，WAL 堆积 1.8 GB',
      '堡垒机跳转节点：bastion-02.corp.lan',
      '请生成只读 SQL 检查复制槽与长事务锁。',
    ],
    replacements: [
      { raw: '10.24.8.19:5432', token: '⟦LX_IP_01⟧', category: 'INTRANET_IP' },
      { raw: 'pg-prod-shanghai', token: '⟦LX_CLUSTER_02⟧', category: 'CLUSTER_ID' },
      { raw: '10.24.8.23:5432', token: '⟦LX_IP_03⟧', category: 'INTRANET_IP' },
      { raw: 'bastion-02.corp.lan', token: '⟦LX_HOST_04⟧', category: 'INTERNAL_HOST' },
    ],
    cloudReplyTemplate: [
      '-- SSE 流式响应已由本机 RAM 气闸实时还原',
      '-- 目标主库: 10.24.8.19:5432 (pg-prod-shanghai) / 副本: 10.24.8.23:5432',
      '-- 经由 bastion-02.corp.lan 只读执行:',
      'SELECT slot_name, pg_size_pretty(pg_wal_lsn_diff(pg_current_wal_lsn(), restart_lsn))',
      'FROM pg_replication_slots WHERE active = false;',
    ],
  },
  {
    id: 'codename',
    label: '3. 机密项目代号合同审阅',
    latencyMs: '0.49 ms',
    rawLines: [
      '# 并购条款风险速览',
      '标的方：星穹半导体（内部代号 Project-Helios-Q4）',
      '核心专利池编号：CN2026-99418-HL',
      '报价上限：RMB 4.82 亿，交割截止 2026-12-31',
      '请提炼 3 条排他期违约兜底条款。',
    ],
    replacements: [
      { raw: '星穹半导体', token: '⟦LX_ENTITY_01⟧', category: 'CLIENT_ENTITY' },
      { raw: 'Project-Helios-Q4', token: '⟦LX_CODENAME_02⟧', category: 'PROJECT_CODE' },
      { raw: 'CN2026-99418-HL', token: '⟦LX_PATENT_03⟧', category: 'PATENT_ID' },
      { raw: 'RMB 4.82 亿', token: '⟦LX_AMOUNT_04⟧', category: 'DEAL_VALUE' },
    ],
    cloudReplyTemplate: [
      '### 审阅意见（本机 RAM 已还原实体与金额）',
      '1. **排他锁定**：针对 星穹半导体（Project-Helios-Q4），明确排他期内不得向第三方披露核心专利 CN2026-99418-HL。',
      '2. **估值保护**：若尽调发现权属瑕疵，RMB 4.82 亿报价上限触发按比例扣减机制。',
      '3. **交割条件**：所有关键技术文件需于 2026-12-31 前完成托管验证。',
    ],
  },
];

export interface NetworkAuditRow {
  category: string;
  endpoint: string;
  airlockBytes: string;
  airgapBytes: string;
  policy: string;
}

export const NETWORK_AUDIT_ROWS: NetworkAuditRow[] = [
  {
    category: '1. LLM 云端路由',
    endpoint: 'api.anthropic.com / openai',
    airlockBytes: '4.2 KB (仅脱敏密文)',
    airgapBytes: '0 B (硬锁阻断)',
    policy: 'RAM 双向脱敏 · 零原词',
  },
  {
    category: '2. MCP / 外部工具',
    endpoint: 'api.github.com (已审批)',
    airlockBytes: '1.1 KB (SHA-256 锁定)',
    airgapBytes: '0 B (硬锁阻断)',
    policy: '载荷哈希审批闸放行',
  },
  {
    category: '3. Browser Open Kitchen',
    endpoint: 'chromium-sandbox (可视)',
    airlockBytes: '实时旁观 · 可 Take Over',
    airgapBytes: '0 B (仅本地页)',
    policy: 'Fill-Not-Reveal 凭据隔离',
  },
  {
    category: '4. Update Ed25519 验签',
    endpoint: 'lingerx.oldwinter.top',
    airlockBytes: '512 B (仅签名清单)',
    airgapBytes: '0 B (离线跳过)',
    policy: 'Fail-Closed 公钥指纹锁',
  },
  {
    category: '5. Local Loopback',
    endpoint: '127.0.0.1 (PolyStrata / Wiki)',
    airlockBytes: '18.4 MB/s (纯本机)',
    airgapBytes: '18.4 MB/s (纯本机)',
    policy: '4 进程永不出境',
  },
];

export interface WikiNode {
  id: string;
  label: string;
  sub: string;
  x: number;
  y: number;
  filePath: string;
  content: string;
}

export const WIKI_NODES: WikiNode[] = [
  {
    id: 'meetings',
    label: '会议纪要.md',
    sub: '每夜自动归档',
    x: 96,
    y: 72,
    filePath: '~/.lingerx/wiki/meetings/2026-12-25-q1-arch.md',
    content: `---
source: zoom-transcript + calendar
confidence: 0.98
updated: 2026-12-25T23:14:00+08:00
---
# Q1 推理底座架构评审

- 决议：全员开发机切换 **PolyStrata + BasinKV** 本地 125B 模式，取消月度云端 API 预算。
- 负责人：[[people/lin-core]] 负责 Windows portable.zip 打包验签。
- 规则提取 -> 已写入 [[rules/dreaming-pr-checklist.md]]。`,
  },
  {
    id: 'email',
    label: '邮件往来.md',
    sub: '实体与承诺抽取',
    x: 416,
    y: 72,
    filePath: '~/.lingerx/wiki/threads/vendor-ed25519-audit.md',
    content: `---
source: imap-local-sync
entities: [Cloudflare Worker, Ed25519]
---
# 供应链安全审计确认函

- 外部安全团队已复核公钥指纹 \`a567f3d3...fb151f2c\`。
- 确认 \`LINGERX_DRY_RUN=1\` 模式下零写入且 Fail-Closed。
- 关联上下文：所有接入助手（Claude Code / Codex / Pi）均已同步此结论。`,
  },
  {
    id: 'vault',
    label: 'Memory Wiki',
    sub: 'LoCoMo 95.0%',
    x: 256,
    y: 162,
    filePath: '~/.lingerx/wiki/INDEX.md',
    content: `# LingerX Personal Memory Wiki

> 告诉一个助手，全员都知道。全部记忆以可读纯文本 Markdown 存于本机目录，零专有数据库锁定。

- **LoCoMo 实测准确率**：\`95.0%\`（排名 #1）
- **今日已沉淀实体**：142 篇笔记 · 684 条双向链接
- **共享消费端**：Claude Code / Codex / Pi / Antigravity / Another Me`,
  },
  {
    id: 'chat',
    label: '即时聊天.md',
    sub: '偏好与习惯记忆',
    x: 96,
    y: 254,
    filePath: '~/.lingerx/wiki/preferences/code-review-style.md',
    content: `---
source: slack + desktop-chat
scope: global-agents
---
# 个人代码评审偏好

1. 严禁提交未验证的 mock 数据，所有 benchmark 须附硬件型号与实测 tok/s。
2. Windows 脚本优先原生 PowerShell / Git Bash，不强依赖 WSL。
3. 任何外发操作必须经过 **SHA-256 载荷哈希锁** 确认。`,
  },
  {
    id: 'dreaming',
    label: 'Dreaming 规则.md',
    sub: '夜间递归自学习',
    x: 416,
    y: 254,
    filePath: '~/.lingerx/wiki/rules/dreaming-overnight.md',
    content: `---
job: nightly-dreaming @ 02:30 local
tokens_cloud: 0 (PolyStrata local)
---
# 夜间 Dreaming 递归自学习摘要

- 合并 3 条重复部署排障经验 -> 生成自动化预检清单。
- 发现本周 4 次 CI 均因未锁定 hash 失败 -> 自动注册 \`--on ci-fail\` 监听守卫。
- 安静契约状态：未发现紧急事项，清晨无弹窗打扰（0 Token）。`,
  },
];

export interface HardwareBenchmark {
  platform: 'mac' | 'nvidia';
  hardware: string;
  model: string;
  toks: number;
  simplex: number;
  equivalent: string;
}

export const HARDWARE_BENCHMARKS: HardwareBenchmark[] = [
  {
    platform: 'mac',
    hardware: 'Mac 16 GB',
    model: 'Spark-X2.6-4B Q4_K_M',
    toks: 41.0,
    simplex: 31.5,
    equivalent: '≈ Gemini 2.5 Pro',
  },
  {
    platform: 'mac',
    hardware: 'Mac 24 GB',
    model: 'Inkling 2 Mini UD-IQ3_XXS',
    toks: 29.9,
    simplex: 53.4,
    equivalent: '≈ Claude Sonnet 4.6',
  },
  {
    platform: 'mac',
    hardware: 'Mac 32 GB',
    model: 'Inkling 2 Mini UD-Q4_K_M',
    toks: 30.0,
    simplex: 54.2,
    equivalent: '≈ Claude Sonnet 4.6',
  },
  {
    platform: 'nvidia',
    hardware: 'NVIDIA 8 GB + 32 GB',
    model: 'Inkling 2 Mini UD-Q3_K_XL',
    toks: 50.0,
    simplex: 53.9,
    equivalent: '≈ Claude Sonnet 4.6',
  },
  {
    platform: 'nvidia',
    hardware: 'NVIDIA 12 GB + 32 GB',
    model: 'Inkling 2 Mini UD-Q3_K_XL',
    toks: 68.0,
    simplex: 53.9,
    equivalent: '≈ Claude Sonnet 4.6',
  },
  {
    platform: 'nvidia',
    hardware: 'NVIDIA 24 GB + 64 GB',
    model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS',
    toks: 128.5,
    simplex: 58.8,
    equivalent: '≈ Claude Opus 4.6',
  },
];

export const LOCOMO_SCORES = [
  { name: 'LingerX Memory Wiki', score: 95.0, highlight: true, note: '本机纯文本 Markdown' },
  { name: 'Zep', score: 94.7, highlight: false, note: '云端图谱记忆' },
  { name: 'Mem0', score: 92.5, highlight: false, note: '托管向量记忆' },
  { name: 'Hindsight', score: 92.0, highlight: false, note: '时间线记忆引擎' },
  { name: 'GPT-4o-mini', score: 72.9, highlight: false, note: '原生上下文窗口' },
  { name: 'OpenAI Memory', score: 52.9, highlight: false, note: '内置对话记忆' },
];

export const LINGER_BENCHMARK_SCORES = [
  {
    name: 'Inkling 2 Mini (本地 RTX 5060 8 GB)',
    score: 55.6,
    detail: '20 / 36 项通过 · $0 云端成本',
    highlight: true,
  },
  {
    name: 'GPT-5.6-Sol',
    score: 41.7,
    detail: '15 / 36 项通过 · 云端 API',
    highlight: false,
  },
  {
    name: 'GPT-5.6-Luna',
    score: 22.2,
    detail: '8 / 36 项通过 · 云端 API',
    highlight: false,
  },
];

export interface InstallPlatform {
  id: 'macos' | 'windows' | 'linux' | 'mobile';
  label: string;
  filename: string;
  pkgHint: string;
  command: string;
  notes: string[];
  dryRunLines: string[];
}

export const ED25519_FINGERPRINT =
  'a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c';

export const INSTALL_PLATFORMS: InstallPlatform[] = [
  {
    id: 'macos',
    label: 'macOS',
    filename: 'install-macos.sh',
    pkgHint: 'Apple Silicon .dmg · 免 sudo',
    command: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    notes: [
      '原生 Apple Silicon (.dmg) · 支持 M1–M5 Ultra 统一内存零拷贝',
      '支持 LINGERX_DRY_RUN=1 预检 · 免 sudo · 升级完整保留 ~/.lingerx',
    ],
    dryRunLines: [
      '$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
      '[dry-run] target: darwin-arm64 (Apple Silicon) · version: v0.13.0',
      '[verify] fetching manifest from Cloudflare Worker edge...',
      `[ed25519] pinned key: ${ED25519_FINGERPRINT}`,
      '[ed25519] signature VALID (Fail-Closed policy satisfied)',
      '[sha256] LingerX-0.13.0-arm64.dmg digest OK (e9c4...8a12)',
      '[check] user-space install -> ~/Applications/LingerX.app (no sudo needed)',
      '[check] existing ~/.lingerx detected -> preserve 100% untouched',
      '[dry-run] PASS · ready for live installation.',
    ],
  },
  {
    id: 'windows',
    label: 'Windows (x64)',
    filename: 'install-windows.ps1',
    pkgHint: 'setup.exe / portable.zip · 免 UAC · 无需 WSL',
    command: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    notes: [
      '内置 PowerShell 与 Git Bash 工具链，开箱即用无需安装 WSL',
      '提供 setup.exe 与便携版 portable.zip · 免 UAC 提权 · 强制 SHA-256 校验',
    ],
    dryRunLines: [
      'PS> $env:LINGERX_DRY_RUN="1"; irm https://lingerx.oldwinter.top/install.ps1 | iex',
      '[dry-run] target: windows-x64 · bundle: setup.exe + portable.zip',
      '[verify] Cloudflare Worker edge signature fetch...',
      `[ed25519] pinned key: ${ED25519_FINGERPRINT}`,
      '[ed25519] signature VALID (Fail-Closed policy satisfied)',
      '[sha256] LingerX-0.13.0-x64-setup.exe digest OK (4b7f...c209)',
      '[check] bundled PowerShell & Git Bash runtime verified (WSL not required)',
      '[check] per-user install %LOCALAPPDATA%\\LingerX (no UAC prompt) · preserve ~/.lingerx',
      '[dry-run] PASS · zero filesystem mutations performed.',
    ],
  },
  {
    id: 'linux',
    label: 'Linux (x64)',
    filename: 'install-linux.sh',
    pkgHint: '.tar.gz / Docker Compose · 免 root',
    command: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    notes: [
      '提供静态 .tar.gz 二进制与 Docker Compose 编排模板',
      '支持 LINGERX_DRY_RUN=1 预检 · 免 sudo · systemd 用户级 L1/L2 守护',
    ],
    dryRunLines: [
      '$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
      '[dry-run] target: linux-x86_64 (.tar.gz / docker-compose.yml)',
      '[verify] querying Cloudflare Worker Ed25519 manifest...',
      `[ed25519] pinned key: ${ED25519_FINGERPRINT}`,
      '[ed25519] signature VALID (Fail-Closed verified)',
      '[sha256] lingerx-0.13.0-linux-x64.tar.gz digest OK (71da...90fe)',
      '[check] user-space prefix ~/.local/bin (no sudo) · preserve ~/.lingerx',
      '[dry-run] PASS · ready for live installation.',
    ],
  },
  {
    id: 'mobile',
    label: 'Mobile (iOS / Android)',
    filename: 'mobile-companion.txt',
    pkgHint: 'Android .apk · iOS TestFlight',
    command: '# Android 原生安装包 (.apk) 与 iOS TestFlight 伴侣客户端\n# 官网下载验签页：https://lingerx.oldwinter.top\n# 开源仓库发行版：https://github.com/oldwinter/linger/releases/tag/v0.13.0',
    notes: [
      'Android 提供 Ed25519 签名 .apk 直装包；iOS 提供 TestFlight 原生伴侣',
      '与桌面端 Live Center 端到端加密配对，随时审批 SHA-256 外发请求',
    ],
    dryRunLines: [
      '$ lingerx verify --artifact lingerx-0.13.0-android.apk',
      '[verify] fetching release attestation from lingerx.oldwinter.top...',
      `[ed25519] pinned key: ${ED25519_FINGERPRINT}`,
      '[ed25519] Android .apk & iOS TestFlight build manifest VALID',
      '[sha256] lingerx-0.13.0-android.apk digest OK (c83a...51d7)',
      '[live-center] mobile approval channel ready for SHA-256 hash-lock',
      '[dry-run] PASS · supply chain verified.',
    ],
  },
];
