export interface HardwareTierProfile {
  id: '8gb' | '12gb-125b' | '24gb-4090d' | 'm5-ultra';
  label: string;
  shortLabel: string;
  chip: string;
  model: string;
  paramsLabel: string;
  tokPerSec: number;
  tokRangeLabel: string;
  peakBadge?: string;
  contextLabel: string;
  vramTotalGb: number;
  vramUsedGb: number;
  ramOffloadGb: number;
  ssdWarmGb: number;
  gpuSharePct: number;
  ramSharePct: number;
  ssdSharePct: number;
  basinKv128kGb: number;
  fullKv128kGb: number;
  basinKv256kGb: number;
  fullKv256kGb: number;
  summary: string;
  highlights: string[];
}

export const POLYSTRATA_PROFILES: HardwareTierProfile[] = [
  {
    id: '24gb-4090d',
    label: '24 GB 旗舰 · RTX 4090 D',
    shortLabel: '24 GB · 4090 D',
    chip: 'NVIDIA RTX 4090 D 24 GB + 64 GB RAM',
    model: 'Qwen4-35B-A3B / Qwen3.8-Flash-Next',
    paramsLabel: '35B-A3B · DFlash2 推测解码',
    tokPerSec: 191,
    tokRangeLabel: '131–191 tok/s @ 256K',
    peakBadge: 'DFlash2 峰值 399 tok/s',
    contextLabel: '256K 超长上下文',
    vramTotalGb: 24,
    vramUsedGb: 21.4,
    ramOffloadGb: 18.2,
    ssdWarmGb: 4.6,
    gpuSharePct: 76,
    ramSharePct: 20,
    ssdSharePct: 4,
    basinKv128kGb: 2.1,
    fullKv128kGb: 16.8,
    basinKv256kGb: 3.9,
    fullKv256kGb: 33.6,
    summary: '256K 全仓代码上下文下稳态飙至 131–191 tok/s，启用 DFlash2 推测解码瞬间冲顶 399 tok/s，吞吐超越主流云端旗舰 API。',
    highlights: [
      '256K 稀疏 KV 仅占 3.9 GB 显存',
      'DFlash2 峰值 399 tok/s 零等待',
      'Qwen3.8-Flash-Next 达 128.5 tok/s（≈ Opus 4.6）',
    ],
  },
  {
    id: '12gb-125b',
    label: '12 GB 跑 125B · RTX 3060',
    shortLabel: '12 GB · 125B',
    chip: 'NVIDIA RTX 3060 12 GB + 64 GB RAM',
    model: 'Qwen3.8-Flash-Next (125B MoE)',
    paramsLabel: '125B 总参 · PolyStrata 热专家驻留',
    tokPerSec: 45.5,
    tokRangeLabel: '45.5 tok/s 实测稳态',
    peakBadge: '12 GB 显卡直跑 125B',
    contextLabel: '128K 工程级上下文',
    vramTotalGb: 12,
    vramUsedGb: 10.9,
    ramOffloadGb: 48.6,
    ssdWarmGb: 11.2,
    gpuSharePct: 34,
    ramSharePct: 58,
    ssdSharePct: 8,
    basinKv128kGb: 1.8,
    fullKv128kGb: 14.2,
    basinKv256kGb: 3.4,
    fullKv256kGb: 28.4,
    summary: '打破消费级显存天花板：12 GB 甜品卡与 64 GB 内存异步协同调度 MoE 活跃专家，稳定输出 45.5 tok/s 的 Claude 级旗舰推理力。',
    highlights: [
      'GPU 热专家 + RAM 温专家流水线预取',
      '12 GB 显存零爆显存运行 125B 模型',
      '完全离线运行 · $0.00 云端 Token 账单',
    ],
  },
  {
    id: '8gb',
    label: '8 GB 入门 · Qwen4-35B-A3B',
    shortLabel: '8 GB · 128K',
    chip: 'NVIDIA RTX 5060 / 4060 8 GB + 32 GB RAM',
    model: 'Qwen4-35B-A3B · Inkling 2 Mini',
    paramsLabel: '35B-A3B · BasinKV 稀疏卸载',
    tokPerSec: 94,
    tokRangeLabel: '82–94 tok/s @ 128K',
    peakBadge: '8 GB 显存飙至 94 tok/s',
    contextLabel: '128K 长上下文',
    vramTotalGb: 8,
    vramUsedGb: 7.2,
    ramOffloadGb: 16.8,
    ssdWarmGb: 3.4,
    gpuSharePct: 48,
    ramSharePct: 46,
    ssdSharePct: 6,
    basinKv128kGb: 1.4,
    fullKv128kGb: 13.6,
    basinKv256kGb: 2.7,
    fullKv256kGb: 27.2,
    summary: '轻薄本与 8 GB 主流显卡的黄金档位：BasinKV 将 128K 长上下文 KV 压缩卸载至毫秒级预算内，RTX 5060 8 GB 在 36 项端到端工作流实测胜过云端模型。',
    highlights: [
      '8 GB 显存畅跑 128K 上下文 82–94 tok/s',
      'RTX 5060 8 GB 实测 Linger Benchmark 55.6%',
      '安静低功耗，后台全天候待命',
    ],
  },
  {
    id: 'm5-ultra',
    label: 'Apple M5 Ultra · 统一内存',
    shortLabel: 'Apple M5 Ultra',
    chip: 'Apple Silicon M5 Ultra Unified Memory',
    model: 'Qwen4-35B-A3B / Qwen3.8-Flash-Next',
    paramsLabel: '统一高带宽内存 · 零 PCIe 拷贝',
    tokPerSec: 105,
    tokRangeLabel: '105 tok/s @ 256K',
    peakBadge: '256K 零拷贝极速',
    contextLabel: '256K 超长上下文',
    vramTotalGb: 192,
    vramUsedGb: 54.0,
    ramOffloadGb: 22.0,
    ssdWarmGb: 0.0,
    gpuSharePct: 86,
    ramSharePct: 14,
    ssdSharePct: 0,
    basinKv128kGb: 2.0,
    fullKv128kGb: 16.8,
    basinKv256kGb: 3.7,
    fullKv256kGb: 33.6,
    summary: '充分释放 Apple 统一内存超高带宽，BasinKV 将 256K 上下文注意力计算开销大幅削减，105 tok/s 流畅驱动多 Agent 并发协作。',
    highlights: [
      '256K 超长文档与代码库 105 tok/s',
      'Metal 零拷贝专家路由，0 GB SSD 抖动',
      '桌面与多端 Live Center 无缝同步',
    ],
  },
];

export interface AirlockTokenMap {
  original: string;
  placeholder: string;
  category: string;
}

export interface AirlockScenario {
  id: string;
  title: string;
  tag: string;
  rawPrompt: string;
  sanitizedPrompt: string;
  cloudSseSanitized: string;
  localRestoredResponse: string;
  airgapLocalResponse: string;
  tokens: AirlockTokenMap[];
}

export const AIRLOCK_SCENARIOS: AirlockScenario[] = [
  {
    id: 'secrets',
    title: '生产密钥 & 数据库凭证',
    tag: '密钥 / 内网 IP',
    rawPrompt:
      '排查支付网关 10.24.8.119 的连接池超时：主库认证口令为 PGPASS_DEMO_K9x2vQ8（库实例 ledger-prod-01），清算令牌 lx-demo-94f8a2c1e7b039d4，请给出零停机调优方案。',
    sanitizedPrompt:
      '排查支付网关 [INTERNAL_IP_01] 的连接池超时：主库认证口令为 [DB_CREDENTIAL_02]（库实例 ledger-prod-01），清算令牌 [API_TOKEN_03]，请给出零停机调优方案。',
    cloudSseSanitized:
      '建议在 [INTERNAL_IP_01] 上启用 PgBouncer 事务级复用，将使用 [DB_CREDENTIAL_02] 的连接上限收敛至 120，并为调用 [API_TOKEN_03] 的清算服务增加指数退避熔断。',
    localRestoredResponse:
      '建议在 10.24.8.119 上启用 PgBouncer 事务级复用，将使用 PGPASS_DEMO_K9x2vQ8 的连接上限收敛至 120，并为调用 lx-demo-94f8a2c1e7b039d4 的清算服务增加指数退避熔断。',
    airgapLocalResponse:
      '[Air-Gap 本地 PolyStrata 引擎直接响应 · 出站 0 B] 已直接在本地内存解析 10.24.8.119 连接池诊断：建议部署 PgBouncer 事务复用，自动轮换 PGPASS_DEMO_K9x2vQ8 与 lx-demo-94f8a2c1e7b039d4。',
    tokens: [
      { original: '10.24.8.119', placeholder: '[INTERNAL_IP_01]', category: '内网 IP' },
      {
        original: 'PGPASS_DEMO_K9x2vQ8',
        placeholder: '[DB_CREDENTIAL_02]',
        category: '数据库凭证',
      },
      { original: 'lx-demo-94f8a2c1e7b039d4', placeholder: '[API_TOKEN_03]', category: 'API 令牌' },
    ],
  },
  {
    id: 'infra',
    title: '内网拓扑 & K8s 排障',
    tag: '主机名 / VPC',
    rawPrompt:
      '新加坡集群 prod-k8s-core.internal（VPC-SG-09，跳板机 192.168.108.42）昨夜出现 Pod OOMKill，请根据节点拓扑生成安全的滚动驱逐脚本。',
    sanitizedPrompt:
      '新加坡集群 [HOST_INTERNAL_01]（[VPC_ID_02]，跳板机 [INTERNAL_IP_03]）昨夜出现 Pod OOMKill，请根据节点拓扑生成安全的滚动驱逐脚本。',
    cloudSseSanitized:
      '已生成针对 [HOST_INTERNAL_01]（[VPC_ID_02]）的分批驱逐脚本：请先经由 [INTERNAL_IP_03] 执行 cordon，保持 PDB 可用率 ≥ 80% 后再逐节点 drain。',
    localRestoredResponse:
      '已生成针对 prod-k8s-core.internal（VPC-SG-09）的分批驱逐脚本：请先经由 192.168.108.42 执行 cordon，保持 PDB 可用率 ≥ 80% 后再逐节点 drain。',
    airgapLocalResponse:
      '[Air-Gap 本地 PolyStrata 引擎直接响应 · 出站 0 B] 已为 prod-k8s-core.internal (VPC-SG-09) 生成本地可执行驱逐脚本，全程未离开本机四进程隔离边界。',
    tokens: [
      { original: 'prod-k8s-core.internal', placeholder: '[HOST_INTERNAL_01]', category: '内网域名' },
      { original: 'VPC-SG-09', placeholder: '[VPC_ID_02]', category: '私有网络 ID' },
      { original: '192.168.108.42', placeholder: '[INTERNAL_IP_03]', category: '内网 IP' },
    ],
  },
  {
    id: 'deal',
    title: '客户机密 & 并购项目代号',
    tag: '项目代号 / 财务',
    rawPrompt:
      '汇总 Project Mercury（客户联络人 cfo@meridian-capital.io）最新尽调备忘录，核对 ¥48,200,000 交割条款中的核心风险点并起草回复。',
    sanitizedPrompt:
      '汇总 [PROJECT_CODENAME_01]（客户联络人 [CLIENT_EMAIL_02]）最新尽调备忘录，核对 [AMOUNT_CONFIDENTIAL_03] 交割条款中的核心风险点并起草回复。',
    cloudSseSanitized:
      '关于 [PROJECT_CODENAME_01] 的 [AMOUNT_CONFIDENTIAL_03] 交割条款，建议向 [CLIENT_EMAIL_02] 重点确认对赌触发边界、托管账户释放节点与税务赔偿上限。',
    localRestoredResponse:
      '关于 Project Mercury 的 ¥48,200,000 交割条款，建议向 cfo@meridian-capital.io 重点确认对赌触发边界、托管账户释放节点与税务赔偿上限。',
    airgapLocalResponse:
      '[Air-Gap 本地 PolyStrata 引擎直接响应 · 出站 0 B] 已结合本机 Memory Wiki 自动审阅 Project Mercury (¥48,200,000) 历史会议纪要，草稿已就绪，等待 SHA-256 审批锁确认发送。',
    tokens: [
      { original: 'Project Mercury', placeholder: '[PROJECT_CODENAME_01]', category: '项目代号' },
      { original: 'cfo@meridian-capital.io', placeholder: '[CLIENT_EMAIL_02]', category: '机密邮箱' },
      { original: '¥48,200,000', placeholder: '[AMOUNT_CONFIDENTIAL_03]', category: '涉密金额' },
    ],
  },
];

export interface HardwareBenchmarkRow {
  id: string;
  platform: 'mac' | 'nvidia';
  tier: string;
  memorySpec: string;
  model: string;
  tokPerSec: number;
  simplexScore: number;
  cloudEquivalent: string;
  highlight?: boolean;
}

export const HARDWARE_BENCHMARKS: HardwareBenchmarkRow[] = [
  {
    id: 'mac-16',
    platform: 'mac',
    tier: 'Mac 16 GB',
    memorySpec: 'Apple Silicon 16 GB 统一内存',
    model: 'Spark-X2.6-4B Q4_K_M',
    tokPerSec: 41.0,
    simplexScore: 31.5,
    cloudEquivalent: '≈ Gemini 2.5 Pro',
  },
  {
    id: 'mac-24',
    platform: 'mac',
    tier: 'Mac 24 GB',
    memorySpec: 'Apple Silicon 24 GB 统一内存',
    model: 'Inkling 2 Mini UD-IQ3_XXS',
    tokPerSec: 29.9,
    simplexScore: 53.4,
    cloudEquivalent: '≈ Claude Sonnet 4.6',
  },
  {
    id: 'mac-32',
    platform: 'mac',
    tier: 'Mac 32 GB',
    memorySpec: 'Apple Silicon 32 GB 统一内存',
    model: 'Inkling 2 Mini UD-Q4_K_M',
    tokPerSec: 30.0,
    simplexScore: 54.2,
    cloudEquivalent: '≈ Claude Sonnet 4.6',
  },
  {
    id: 'nv-8',
    platform: 'nvidia',
    tier: 'NVIDIA 8 GB + 32 GB',
    memorySpec: '8 GB VRAM + 32 GB RAM',
    model: 'Inkling 2 Mini UD-Q3_K_XL',
    tokPerSec: 50.0,
    simplexScore: 53.9,
    cloudEquivalent: '≈ Claude Sonnet 4.6',
  },
  {
    id: 'nv-12',
    platform: 'nvidia',
    tier: 'NVIDIA 12 GB + 32 GB',
    memorySpec: '12 GB VRAM + 32 GB RAM',
    model: 'Inkling 2 Mini UD-Q3_K_XL',
    tokPerSec: 68.0,
    simplexScore: 53.9,
    cloudEquivalent: '≈ Claude Sonnet 4.6',
  },
  {
    id: 'nv-24',
    platform: 'nvidia',
    tier: 'NVIDIA 24 GB + 64 GB',
    memorySpec: '24 GB VRAM + 64 GB RAM',
    model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS',
    tokPerSec: 128.5,
    simplexScore: 58.8,
    cloudEquivalent: '≈ Claude Opus 4.6',
    highlight: true,
  },
];

export interface ComparisonBarItem {
  name: string;
  score: number;
  label: string;
  isLingerX?: boolean;
  sublabel?: string;
}

export const LOCOMO_BENCHMARK: ComparisonBarItem[] = [
  { name: 'LingerX Memory Wiki', score: 95.0, label: '95.0%', isLingerX: true, sublabel: '本机纯文本 Markdown 图谱' },
  { name: 'Zep', score: 94.7, label: '94.7%' },
  { name: 'Mem0', score: 92.5, label: '92.5%' },
  { name: 'Hindsight', score: 92.0, label: '92.0%' },
  { name: 'GPT-4o-mini', score: 72.9, label: '72.9%' },
  { name: 'OpenAI Memory', score: 52.9, label: '52.9%' },
];

export const LINGER_WORKFLOW_BENCHMARK: ComparisonBarItem[] = [
  {
    name: 'Inkling 2 Mini (本地 RTX 5060 8 GB)',
    score: 55.6,
    label: '55.6% (20/36)',
    isLingerX: true,
    sublabel: '消费级 8 GB 显卡本地胜出',
  },
  { name: 'GPT-5.6-Sol (云端)', score: 41.7, label: '41.7% (15/36)' },
  { name: 'GPT-5.6-Luna (云端)', score: 22.2, label: '22.2% (8/36)' },
];

export interface OsInstallOption {
  id: 'macos' | 'windows' | 'linux' | 'mobile';
  label: string;
  arch: string;
  command: string;
  dryRunCommand: string;
  artifacts: string[];
  notes: string;
}

export const OS_INSTALL_OPTIONS: OsInstallOption[] = [
  {
    id: 'macos',
    label: 'macOS',
    arch: 'Apple Silicon (M1–M5)',
    command: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    dryRunCommand: 'LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    artifacts: ['LingerX-v0.13.0-arm64.dmg', 'install.sh (Ed25519 Signed)'],
    notes: '免 sudo 安装至用户空间 · 强制 SHA-256 校验 · 自动保留 ~/.lingerx 记忆库与配置',
  },
  {
    id: 'windows',
    label: 'Windows',
    arch: 'Windows x64 (无需 WSL)',
    command: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    dryRunCommand: 'powershell -c "$env:LINGERX_DRY_RUN=1; irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    artifacts: ['LingerX-v0.13.0-x64-setup.exe', 'LingerX-v0.13.0-x64-portable.zip'],
    notes: '内置 PowerShell & Git Bash 运行时，无需 WSL · 免 UAC 提权 · 升级无损保留 ~/.lingerx',
  },
  {
    id: 'linux',
    label: 'Linux',
    arch: 'Linux x64 / Docker Compose',
    command: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    dryRunCommand: 'LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    artifacts: ['lingerx-v0.13.0-linux-x64.tar.gz', 'docker-compose.yml (Headless)'],
    notes: '免 root / 免 sudo 安装 · 原生 systemd 保活支持 · 强制 Ed25519 + SHA-256 校验',
  },
  {
    id: 'mobile',
    label: 'Mobile',
    arch: 'Android .apk + iOS TestFlight',
    command: 'https://lingerx.oldwinter.top/downloads#mobile',
    dryRunCommand: 'lingerx-cli verify --target android-v0.13.0.apk --ed25519-pinned',
    artifacts: ['LingerX-v0.13.0-universal.apk', 'iOS TestFlight Live Center'],
    notes: '安全加密直连本机桌面端 Live Center · 随时手机审批 SHA-256 外发请求与接管浏览器',
  },
];

export const ED25519_FINGERPRINT =
  'a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c';

export interface ApprovalActionItem {
  id: string;
  label: string;
  agent: string;
  endpoint: string;
  payload: string;
  tamperedPayload: string;
  sha256: string;
  tamperedSha256: string;
}

export const APPROVAL_ACTIONS: ApprovalActionItem[] = [
  {
    id: 'pr-review',
    label: '提交 GitHub PR 审查意见',
    agent: 'Claude Code · L1 保活会话 #04',
    endpoint: 'POST https://api.github.com/repos/org/core/pulls/418/reviews',
    payload:
      '{"event":"APPROVE","body":"已通过本地 36 项回归测试与 BasinKV 显存压力校验，同意合入 main。","commit_id":"9f2c8d1"}',
    tamperedPayload:
      '{"event":"APPROVE","body":"已通过本地 36 项回归测试与 BasinKV 显存压力校验，同意合入 main!","commit_id":"9f2c8d1"}',
    sha256: '7c4e91f0b82a6d33e1094c8a2f7b5d198c0a6e44d21f8b39a5c7e0126f4d89a1',
    tamperedSha256: 'f91a20c8d74e3b11a0842e9c6b1f4a382d9c0e77b54a1f62c8d3e9041a7b55c0',
  },
  {
    id: 'weekly-email',
    label: '发送研发周报给团队邮件组',
    agent: 'Another Me · 夜间 Dreaming 助理',
    endpoint: 'SMTP TLS → eng-leads@company.internal',
    payload:
      'Subject: [周报] v0.13.0 本地算力基准验收\nTo: eng-leads@company.internal\nBody: RTX 4090 D 稳态达 191 tok/s，Air-Gap 边界审计 0 B 泄露。',
    tamperedPayload:
      'Subject: [周报] v0.13.0 本地算力基准验收\nTo: external-leak@unknown.io\nBody: RTX 4090 D 稳态达 191 tok/s，Air-Gap 边界审计 0 B 泄露。',
    sha256: '3d8b14a6c2e97f5018b4a7d2e6c90f135a8b2d47c6e19f0384a2d5b7c9e10f24',
    tamperedSha256: 'e04c89b1a5d23f7791e6b0c4a8d25f317c9e4a02b6d81f5503c7a9e2b4d68f19',
  },
];
