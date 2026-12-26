export interface PolyStrataTier {
  id: string;
  label: string;
  shortLabel: string;
  hardware: string;
  model: string;
  throughputDisplay: string;
  throughputValue: number;
  peakDisplay: string;
  contextWindow: string;
  vramUsedGb: number;
  vramTotalGb: number;
  hotExpertsPct: number;
  warmExpertsPct: number;
  coldExpertsPct: number;
  gpuLabel: string;
  ramLabel: string;
  nvmeLabel: string;
  summary: string;
  kvCurveStandard: number[];
  kvCurveBasin: number[];
}

export interface AirlockPreset {
  id: string;
  label: string;
  scenario: string;
  rawSegments: Array<{ text: string; secretType?: string; placeholder?: string }>;
  cloudResponseSegments: Array<{ text?: string; placeholder?: string; restored?: string }>;
  scrubbedCount: number;
  ramLatencyMs: string;
}

export interface HardwareBenchmarkRow {
  id: string;
  platform: 'mac' | 'nvidia';
  hardware: string;
  model: string;
  tokPerSec: number;
  tokPerSecLabel: string;
  simplexScore: number;
  equivalent: string;
  highlight?: boolean;
}

export interface ComparisonMetric {
  name: string;
  value: number;
  display: string;
  subLabel?: string;
  isLeader?: boolean;
}

export interface InstallPlatform {
  id: 'macos' | 'windows' | 'linux' | 'mobile';
  label: string;
  command: string;
  canCopy: boolean;
  shellLabel: string;
  packages: string[];
  notes: string;
  dryRunLines: string[];
}

export const ED25519_FINGERPRINT =
  'a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c';

export const POLYSTRATA_TIERS: PolyStrataTier[] = [
  {
    id: 'vram-8gb',
    label: '8 GB 显存 · 128K 长上下文',
    shortLabel: '8 GB 显存',
    hardware: '消费级 8 GB VRAM + 32 GB RAM',
    model: 'Qwen4-35B-A3B · BasinKV',
    throughputDisplay: '82–94',
    throughputValue: 94,
    peakDisplay: '94 tok/s @ 128K',
    contextWindow: '128K',
    vramUsedGb: 7.4,
    vramTotalGb: 8,
    hotExpertsPct: 42,
    warmExpertsPct: 46,
    coldExpertsPct: 12,
    gpuLabel: '热专家常驻 · 8 GB VRAM (7.4 GB 占用)',
    ramLabel: '温专家协同 · 32 GB DDR5 低延迟分页',
    nvmeLabel: '冷专家按需 · NVMe 零阻塞预取',
    summary:
      'BasinKV 稀疏长上下文卸载将 128K 对话 KV 显存锁定在安全水位，让 8 GB 消费级显卡稳定跑出 82–94 tok/s，零云端 Token 费。',
    kvCurveStandard: [1.8, 6.4, 12.2, 18.6, 25.4],
    kvCurveBasin: [1.8, 3.9, 5.4, 6.6, 7.4],
  },
  {
    id: 'vram-12gb-125b',
    label: '12 GB 125B · RTX 3060 越级',
    shortLabel: '12 GB 125B',
    hardware: 'RTX 3060 12 GB + 64 GB RAM',
    model: 'Qwen3.8-Flash-Next (125B)',
    throughputDisplay: '45.5',
    throughputValue: 45.5,
    peakDisplay: '45.5 tok/s · 125B Claude 级',
    contextWindow: '128K',
    vramUsedGb: 10.8,
    vramTotalGb: 12,
    hotExpertsPct: 28,
    warmExpertsPct: 58,
    coldExpertsPct: 14,
    gpuLabel: '高频热专家 · RTX 3060 12 GB (10.8 GB)',
    ramLabel: '主力温专家池 · 64 GB RAM 异步流水线',
    nvmeLabel: '长尾冷专家 · NVMe SSD 按需路由',
    summary:
      'PolyStrata 异构专家编排打破单卡显存封锁：普通 RTX 3060 12 GB 搭配 64 GB 系统内存，即可流畅驱动 125B 参数旗舰大脑。',
    kvCurveStandard: [3.2, 10.8, 19.5, 29.0, 38.4],
    kvCurveBasin: [3.2, 6.1, 8.2, 9.6, 10.8],
  },
  {
    id: 'vram-24gb-4090d',
    label: '24 GB 4090 D · 256K 极速',
    shortLabel: '24 GB 4090 D',
    hardware: 'RTX 4090 D 24 GB + 64 GB RAM',
    model: 'Qwen4-35B-A3B / DFlash2 加速',
    throughputDisplay: '131–191',
    throughputValue: 191,
    peakDisplay: 'DFlash2 峰值 399 tok/s @ 256K',
    contextWindow: '256K',
    vramUsedGb: 19.6,
    vramTotalGb: 24,
    hotExpertsPct: 76,
    warmExpertsPct: 20,
    coldExpertsPct: 4,
    gpuLabel: '核心热专家集群 · RTX 4090 D 24 GB',
    ramLabel: '温专家镜像 · 64 GB RAM 预热缓冲',
    nvmeLabel: '归档冷专家 · 按需瞬时换入',
    summary:
      '256K 整仓上下文吞吐直飙 131–191 tok/s，配合 DFlash2 推测解码峰值冲上 399 tok/s，复杂多 Agent 并发毫秒响应。',
    kvCurveStandard: [2.6, 11.4, 22.8, 34.6, 46.2],
    kvCurveBasin: [2.6, 8.2, 13.4, 16.9, 19.6],
  },
  {
    id: 'apple-m5-ultra',
    label: 'Apple M5 Ultra · 256K 统一内存',
    shortLabel: 'Apple M5 Ultra',
    hardware: 'Apple M5 Ultra 统一高带宽内存',
    model: 'Qwen4-35B-A3B · BasinKV 256K',
    throughputDisplay: '105',
    throughputValue: 105,
    peakDisplay: '105 tok/s @ 256K · 统一内存',
    contextWindow: '256K',
    vramUsedGb: 21.4,
    vramTotalGb: 32,
    hotExpertsPct: 84,
    warmExpertsPct: 16,
    coldExpertsPct: 0,
    gpuLabel: 'GPU/NPU 统一热池 · 零 PCIe 拷贝开销',
    ramLabel: '统一内存温区 · 超高带宽直读',
    nvmeLabel: '冷专家近零换页 · 静音全天候运行',
    summary:
      '在 Apple Silicon 统一内存架构上消除主机与显存搬运瓶颈，256K 超长上下文稳定输出 105 tok/s，桌面安静运行一整天。',
    kvCurveStandard: [2.4, 10.6, 20.8, 31.8, 43.0],
    kvCurveBasin: [2.4, 7.8, 12.6, 17.2, 21.4],
  },
];

export const AIRLOCK_PRESETS: AirlockPreset[] = [
  {
    id: 'api-key',
    label: '密钥审计指令',
    scenario: '分析生产配置并检查密钥轮换合规性',
    scrubbedCount: 2,
    ramLatencyMs: '0.42 ms',
    rawSegments: [
      { text: '请审计支付网关脚本里的密钥 ' },
      {
        text: 'lx_live_key_98K2mPq7vR4nZ1',
        secretType: 'API_KEY',
        placeholder: '<LX_SECRET_01>',
      },
      { text: ' 与签名盐值 ' },
      {
        text: 'whsec_904a7f2c8e11b5d3',
        secretType: 'WEBHOOK_SECRET',
        placeholder: '<LX_SECRET_02>',
      },
      { text: '，输出零停机轮换清单。' },
    ],
    cloudResponseSegments: [
      { text: '已完成审计：建议将 ' },
      { placeholder: '<LX_SECRET_01>', restored: 'lx_live_key_98K2mPq7vR4nZ1' },
      { text: ' 迁入双版本 KMS，并对 ' },
      { placeholder: '<LX_SECRET_02>', restored: 'whsec_904a7f2c8e11b5d3' },
      { text: ' 启用 24 小时宽限双验签。' },
    ],
  },
  {
    id: 'intranet-ip',
    label: '内网排障指令',
    scenario: '定位内网核心数据库与内网网关延迟抖动',
    scrubbedCount: 2,
    ramLatencyMs: '0.36 ms',
    rawSegments: [
      { text: '排查内网集群节点 ' },
      {
        text: '10.24.8.19:5432',
        secretType: 'INTRANET_IP',
        placeholder: '<LX_NET_01>',
      },
      { text: ' 到结算主库 ' },
      {
        text: 'pg-prod-core.internal.corp',
        secretType: 'INTERNAL_HOST',
        placeholder: '<LX_HOST_02>',
      },
      { text: ' 的连接池超时堆栈。' },
    ],
    cloudResponseSegments: [
      { text: '建议优先检查 ' },
      { placeholder: '<LX_NET_01>', restored: '10.24.8.19:5432' },
      { text: ' 的 TCP keepalive 阈值，并在 ' },
      { placeholder: '<LX_HOST_02>', restored: 'pg-prod-core.internal.corp' },
      { text: ' 侧放宽只读副本队列上限。' },
    ],
  },
  {
    id: 'client-codename',
    label: '客户并购简报',
    scenario: '整理机密客户并购项目的尽调行动项',
    scrubbedCount: 2,
    ramLatencyMs: '0.39 ms',
    rawSegments: [
      { text: '汇总代号 ' },
      {
        text: 'Project Obsidian',
        secretType: 'CODENAME',
        placeholder: '<LX_ENTITY_01>',
      },
      { text: ' 本周财务尽调缺口，草拟发给 ' },
      {
        text: 'cfo-office@meridian-holdings.cn',
        secretType: 'CLIENT_CONTACT',
        placeholder: '<LX_MAIL_02>',
      },
      { text: ' 的确认提纲。' },
    ],
    cloudResponseSegments: [
      { text: '已生成 ' },
      { placeholder: '<LX_ENTITY_01>', restored: 'Project Obsidian' },
      { text: ' 尽调缺口表（3 项），并起草面向 ' },
      { placeholder: '<LX_MAIL_02>', restored: 'cfo-office@meridian-holdings.cn' },
      { text: ' 的外发审批草稿（待 SHA-256 哈希锁确认）。' },
    ],
  },
];

export const HARDWARE_BENCHMARKS: HardwareBenchmarkRow[] = [
  {
    id: 'mac-16',
    platform: 'mac',
    hardware: 'Mac 16 GB',
    model: 'Spark-X2.6-4B Q4_K_M',
    tokPerSec: 41,
    tokPerSecLabel: '41 tok/s',
    simplexScore: 31.5,
    equivalent: '≈ Gemini 2.5 Pro',
  },
  {
    id: 'mac-24',
    platform: 'mac',
    hardware: 'Mac 24 GB',
    model: 'Inkling 2 Mini UD-IQ3_XXS',
    tokPerSec: 29.9,
    tokPerSecLabel: '29.9 tok/s',
    simplexScore: 53.4,
    equivalent: '≈ Claude Sonnet 4.6',
  },
  {
    id: 'mac-32',
    platform: 'mac',
    hardware: 'Mac 32 GB',
    model: 'Inkling 2 Mini UD-Q4_K_M',
    tokPerSec: 30,
    tokPerSecLabel: '30 tok/s',
    simplexScore: 54.2,
    equivalent: '≈ Claude Sonnet 4.6',
  },
  {
    id: 'nv-8',
    platform: 'nvidia',
    hardware: 'NVIDIA 8 GB + 32 GB',
    model: 'Inkling 2 Mini UD-Q3_K_XL',
    tokPerSec: 50,
    tokPerSecLabel: '50 tok/s',
    simplexScore: 53.9,
    equivalent: '≈ Claude Sonnet 4.6',
  },
  {
    id: 'nv-12',
    platform: 'nvidia',
    hardware: 'NVIDIA 12 GB + 32 GB',
    model: 'Inkling 2 Mini UD-Q3_K_XL',
    tokPerSec: 68,
    tokPerSecLabel: '68 tok/s',
    simplexScore: 53.9,
    equivalent: '≈ Claude Sonnet 4.6',
  },
  {
    id: 'nv-24',
    platform: 'nvidia',
    hardware: 'NVIDIA 24 GB + 64 GB',
    model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS',
    tokPerSec: 128.5,
    tokPerSecLabel: '128.5 tok/s',
    simplexScore: 58.8,
    equivalent: '≈ Claude Opus 4.6',
    highlight: true,
  },
];

export const LOCOMO_BENCHMARKS: ComparisonMetric[] = [
  { name: 'LingerX Memory Wiki', value: 95.0, display: '95.0%', subLabel: '纯文本本机图谱 · 榜首', isLeader: true },
  { name: 'Zep', value: 94.7, display: '94.7%' },
  { name: 'Mem0', value: 92.5, display: '92.5%' },
  { name: 'Hindsight', value: 92.0, display: '92.0%' },
  { name: 'GPT-4o-mini', value: 72.9, display: '72.9%' },
  { name: 'OpenAI Memory', value: 52.9, display: '52.9%' },
];

export const LINGER_WORKFLOW_BENCHMARKS: ComparisonMetric[] = [
  {
    name: 'Inkling 2 Mini (本地 RTX 5060 8 GB)',
    value: 55.6,
    display: '55.6%',
    subLabel: '20 / 36 真实工作流端到端通过',
    isLeader: true,
  },
  {
    name: 'GPT-5.6-Sol',
    value: 41.7,
    display: '41.7%',
    subLabel: '15 / 36 通过',
  },
  {
    name: 'GPT-5.6-Luna',
    value: 22.2,
    display: '22.2%',
    subLabel: '8 / 36 通过',
  },
];

export const INSTALL_PLATFORMS: InstallPlatform[] = [
  {
    id: 'macos',
    label: 'macOS (Apple Silicon)',
    command: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    canCopy: true,
    shellLabel: 'ZSH / BASH · 免 sudo',
    packages: ['macOS Apple Silicon (.dmg)', '支持 LINGERX_DRY_RUN=1 预检', '升级完整保留 ~/.lingerx'],
    notes: '原生适配 Apple Silicon 统一内存与 Metal 加速，安装全程无需管理员提权，强制校验 Ed25519 签名与 SHA-256。',
    dryRunLines: [
      '$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
      '[edge] Connecting Cloudflare Worker verifier (Fail-Closed)... OK',
      `[ed25519] Pinned key ${ED25519_FINGERPRINT.slice(0, 24)}... MATCH`,
      '[release] Resolved LingerX v0.13.0 · darwin-arm64.dmg (signed)',
      '[sha256] Digest 8c4e...9f1b verified against signed manifest ... PASS',
      '[policy] Privilege: user-space (no sudo) · Preserve ~/.lingerx ... OK',
      '[dry-run] Pre-flight check succeeded. Ready for zero-trust install.',
    ],
  },
  {
    id: 'windows',
    label: 'Windows (x64)',
    command: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    canCopy: true,
    shellLabel: 'POWERSHELL · 免 UAC · 无需 WSL',
    packages: ['setup.exe / portable.zip', '内置 PowerShell & Git Bash（无需 WSL）', '升级完整保留 ~/.lingerx'],
    notes: '开箱即用，内建 PowerShell 与 Git Bash 运行时，彻底告别 WSL 配置摩擦；支持用户目录静默安装免 UAC 弹窗。',
    dryRunLines: [
      'PS> $env:LINGERX_DRY_RUN="1"; irm https://lingerx.oldwinter.top/install.ps1 | iex',
      '[edge] Cloudflare Worker Ed25519 edge attestation (Fail-Closed)... OK',
      `[ed25519] Public key ${ED25519_FINGERPRINT.slice(0, 24)}... VERIFIED`,
      '[release] Resolved LingerX v0.13.0 · win32-x64-setup.exe (no WSL needed)',
      '[sha256] Binary hash 4d12...a07e matched signed release manifest ... PASS',
      '[policy] User-space install (no UAC) · Built-in Git Bash ready ... OK',
      '[dry-run] Pre-flight check succeeded. Existing ~/.lingerx untouched.',
    ],
  },
  {
    id: 'linux',
    label: 'Linux (x64)',
    command: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    canCopy: true,
    shellLabel: 'SH / DOCKER COMPOSE · 免 sudo',
    packages: ['Linux x64 (.tar.gz)', 'Docker Compose 编排模板', '强制 SHA-256 与 Ed25519 验签'],
    notes: '同时提供绿色 `.tar.gz` 与无状态容器编排方案，完美适配工作站 NVIDIA CUDA 与无头服务器常驻部署。',
    dryRunLines: [
      '$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
      '[edge] Querying Cloudflare Worker Fail-Closed release gate... OK',
      `[ed25519] Key fingerprint ${ED25519_FINGERPRINT.slice(0, 24)}... MATCH`,
      '[release] Resolved LingerX v0.13.0 · linux-x64.tar.gz',
      '[sha256] Checksum f72b...61ce verified locally ... PASS',
      '[policy] Non-root install · Preserving ~/.lingerx state ... OK',
      '[dry-run] Dry run complete. Zero files modified.',
    ],
  },
  {
    id: 'mobile',
    label: 'Mobile (Android / iOS)',
    command: 'https://lingerx.oldwinter.top/#downloads',
    canCopy: true,
    shellLabel: 'ANDROID .APK / IOS TESTFLIGHT',
    packages: ['Android 原生 (.apk)', 'iOS TestFlight 通道', '端到端加密配对本机 Live Center'],
    notes: '移动端随时接收外发前 SHA-256 哈希锁审批、远程旁观 Browser Open Kitchen 并一键 Take Over 接管。',
    dryRunLines: [
      '[mobile] Checking signed mobile distribution manifests for v0.13.0...',
      `[ed25519] Key fingerprint ${ED25519_FINGERPRINT.slice(0, 24)}... MATCH`,
      '[android] LingerX-v0.13.0-universal.apk · SHA-256 VERIFIED',
      '[ios] TestFlight build 0.13.0 (signed) · Channel ACTIVE',
      '[pairing] Local LAN / encrypted relay pairing ready · Zero cloud storage',
    ],
  },
];
