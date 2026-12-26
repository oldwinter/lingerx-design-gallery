export interface PolyStrataPreset {
  id: string;
  sidebarLabel: string;
  tabLabel: string;
  badge: string;
  hardware: string;
  model: string;
  engine: 'BasinKV' | 'PolyStrata' | 'BasinKV + DFlash2';
  throughputText: string;
  peakText: string;
  contextWindow: string;
  vramTotalGb: number;
  vramUsedGb: number;
  ramOffloadGb: number;
  ssdColdGb: number;
  cloudCost: string;
  particleSpeed: number;
  gpuShare: number;
  ramShare: number;
  ssdShare: number;
  description: string;
  curvePoints: number[]; // throughput retention across [8K, 32K, 64K, 128K, 192K, 256K]
  standardOomIndex: number; // index where standard KV hits OOM cliff
  cliPreview: string;
}

export const POLYSTRATA_PRESETS: PolyStrataPreset[] = [
  {
    id: 'gpu-12gb-125b',
    sidebarLabel: 'RTX 3060 12 GB · 125B',
    tabLabel: '12 GB 跑 125B',
    badge: '旗舰突破',
    hardware: 'NVIDIA RTX 3060 12 GB + 64 GB RAM',
    model: 'Qwen3.8-Flash-Next (125B MoE)',
    engine: 'PolyStrata',
    throughputText: '45.5 tok/s',
    peakText: '稳定 45.5 tok/s',
    contextWindow: '128K',
    vramTotalGb: 12,
    vramUsedGb: 11.4,
    ramOffloadGb: 48.2,
    ssdColdGb: 14.8,
    cloudCost: '$0.00 / 零云端费',
    particleSpeed: 1.35,
    gpuShare: 0.42,
    ramShare: 0.44,
    ssdShare: 0.14,
    description:
      'PolyStrata 预测式三级专家路由：热专家常驻 12 GB VRAM，温层与 KV 驻留 64 GB 内存，冷专家按需零阻塞预取，让 125B Claude 级大模型在消费级显卡上丝滑运行。',
    curvePoints: [47.2, 46.8, 46.1, 45.5, 43.2, 40.8],
    standardOomIndex: 1,
    cliPreview: `lingerx run qwen3.8-flash-next:125b \\\n  --router polystrata \\\n  --vram-budget 11.4G --ram-pool 48G\n# => Hot experts pinned | 45.5 tok/s | Cloud spend: $0.00`,
  },
  {
    id: 'gpu-8gb-basinkv',
    sidebarLabel: '消费级 8 GB · 128K',
    tabLabel: '8 GB 稀疏 128K',
    badge: '入门神卡',
    hardware: 'NVIDIA 8 GB VRAM + 32 GB RAM',
    model: 'Qwen4-35B-A3B',
    engine: 'BasinKV',
    throughputText: '82–94 tok/s',
    peakText: '94 tok/s @ 128K',
    contextWindow: '128K',
    vramTotalGb: 8,
    vramUsedGb: 7.4,
    ramOffloadGb: 16.5,
    ssdColdGb: 4.2,
    cloudCost: '$0.00 / 零云端费',
    particleSpeed: 1.75,
    gpuShare: 0.56,
    ramShare: 0.36,
    ssdShare: 0.08,
    description:
      'BasinKV 稀疏长上下文卸载在 8 GB 消费级显存上剔除冗余注意力块，将 Qwen4-35B-A3B 推至 82–94 tok/s @ 128K，告别 16K 即爆显存的窘境。',
    curvePoints: [94.0, 92.4, 89.2, 84.5, 76.0, 68.0],
    standardOomIndex: 1,
    cliPreview: `lingerx run qwen4-35b-a3b \\\n  --kv-engine basinkv --ctx 128k\n# => BasinKV sparse recall 99.1% | 82–94 tok/s @ 128K`,
  },
  {
    id: 'gpu-24gb-4090d',
    sidebarLabel: 'RTX 4090 D 24 GB · 256K',
    tabLabel: '24 GB 4090 D',
    badge: '峰值 399 tok/s',
    hardware: 'NVIDIA RTX 4090 D 24 GB + 64 GB RAM',
    model: 'Qwen4-35B-A3B (DFlash2)',
    engine: 'BasinKV + DFlash2',
    throughputText: '131–191 tok/s',
    peakText: 'DFlash2 峰值 399 tok/s',
    contextWindow: '256K',
    vramTotalGb: 24,
    vramUsedGb: 22.1,
    ramOffloadGb: 24.0,
    ssdColdGb: 0.0,
    cloudCost: '$0.00 / 零云端费',
    particleSpeed: 2.35,
    gpuShare: 0.78,
    ramShare: 0.22,
    ssdShare: 0.0,
    description:
      'RTX 4090 D 24 GB 启用 BasinKV 256K 超长上下文与 DFlash2 投机解码协同，常规输出 131–191 tok/s，代码补全与结构化生成峰值飙至 399 tok/s。',
    curvePoints: [191.0, 184.0, 172.0, 158.0, 144.0, 131.0],
    standardOomIndex: 2,
    cliPreview: `lingerx run qwen4-35b-a3b \\\n  --kv-engine basinkv --ctx 256k --speculative dflash2\n# => 131–191 tok/s @ 256K | DFlash2 burst: 399 tok/s`,
  },
  {
    id: 'apple-m5-ultra',
    sidebarLabel: 'Apple M5 Ultra · 256K',
    tabLabel: 'Apple M5 Ultra',
    badge: '统一内存',
    hardware: 'Apple M5 Ultra Unified Memory',
    model: 'Qwen4-35B-A3B (Metal BasinKV)',
    engine: 'BasinKV',
    throughputText: '105 tok/s',
    peakText: '105 tok/s @ 256K',
    contextWindow: '256K',
    vramTotalGb: 192,
    vramUsedGb: 64.0,
    ramOffloadGb: 18.0,
    ssdColdGb: 0.0,
    cloudCost: '$0.00 / 零云端费',
    particleSpeed: 1.9,
    gpuShare: 0.85,
    ramShare: 0.15,
    ssdShare: 0.0,
    description:
      '原生 Metal 后端深度适配 Apple Silicon 统一内存高带宽总线，256K 超长项目代码库上下文持续稳定输出 105 tok/s，静音桌面级算力无云端延迟。',
    curvePoints: [112.0, 110.5, 108.8, 107.2, 106.0, 105.0],
    standardOomIndex: 4,
    cliPreview: `lingerx run qwen4-35b-a3b \\\n  --backend metal --kv-engine basinkv --ctx 256k\n# => Unified memory zero-copy | 105 tok/s @ 256K`,
  },
];

export interface AirlockReplacement {
  original: string;
  token: string;
  kind: 'SECRET' | 'INTERNAL_IP' | 'CODENAME';
}

export interface AirlockScenario {
  id: string;
  label: string;
  tag: string;
  promptSegments: Array<{ text: string; secretIndex?: number }>;
  replacements: AirlockReplacement[];
  cloudRawResponse: Array<{ text: string; secretIndex?: number }>;
  restoredNote: string;
}

export const AIRLOCK_SCENARIOS: AirlockScenario[] = [
  {
    id: 'prod-debug',
    label: '生产排障日志',
    tag: '密钥 + 内网 IP + 代号',
    promptSegments: [
      { text: '请帮我排查 ' },
      { text: 'Project-Helios', secretIndex: 0 },
      { text: ' 网关在 ' },
      { text: '10.24.88.14:8443', secretIndex: 1 },
      { text: ' 的 502 超时问题，当前调用凭据为 ' },
      { text: 'sk-live-9f8a7c2e4b10d3a9', secretIndex: 2 },
      { text: '。' },
    ],
    replacements: [
      { original: 'Project-Helios', token: '⟨CODENAME_01⟩', kind: 'CODENAME' },
      { original: '10.24.88.14:8443', token: '⟨NET_ADDR_02⟩', kind: 'INTERNAL_IP' },
      { original: 'sk-live-9f8a7c2e4b10d3a9', token: '⟨API_KEY_03⟩', kind: 'SECRET' },
    ],
    cloudRawResponse: [
      { text: '建议检查 ' },
      { text: '⟨CODENAME_01⟩', secretIndex: 0 },
      { text: ' 上游节点 ' },
      { text: '⟨NET_ADDR_02⟩', secretIndex: 1 },
      { text: ' 的 keepalive_timeout 配置，并确认凭据 ' },
      { text: '⟨API_KEY_03⟩', secretIndex: 2 },
      { text: ' 未触发网关限流。' },
    ],
    restoredNote: 'SSE 流式响应在毫秒级内于本机易失内存完成原词还原，磁盘与云端日志零留存。',
  },
  {
    id: 'ma-finance',
    label: '并购财报纪要',
    tag: '财务密钥 + 内网仓库',
    promptSegments: [
      { text: '汇总代号 ' },
      { text: 'Aurora-Acquire', secretIndex: 0 },
      { text: ' 尽调摘要，拉取内网 Git ' },
      { text: '192.168.40.9/fin-core', secretIndex: 1 },
      { text: '，解密口令使用 ' },
      { text: 'vault_tok_7721_x9PqL', secretIndex: 2 },
      { text: '。' },
    ],
    replacements: [
      { original: 'Aurora-Acquire', token: '⟨CODENAME_01⟩', kind: 'CODENAME' },
      { original: '192.168.40.9/fin-core', token: '⟨NET_ADDR_02⟩', kind: 'INTERNAL_IP' },
      { original: 'vault_tok_7721_x9PqL', token: '⟨SECRET_03⟩', kind: 'SECRET' },
    ],
    cloudRawResponse: [
      { text: '已生成 ' },
      { text: '⟨CODENAME_01⟩', secretIndex: 0 },
      { text: ' 三表核对清单；请通过本机只读钩子访问 ' },
      { text: '⟨NET_ADDR_02⟩', secretIndex: 1 },
      { text: '，并由 Fill-Not-Reveal 金库代填 ' },
      { text: '⟨SECRET_03⟩', secretIndex: 2 },
      { text: '。' },
    ],
    restoredNote: '敏感实体在离开本机网卡前已被单向替换，会话结束即刻清零 RAM 映射表。',
  },
  {
    id: 'arch-review',
    label: '核心架构评审',
    tag: '数据库连接 + 未发布代号',
    promptSegments: [
      { text: '对比 ' },
      { text: 'Nebula-V4', secretIndex: 0 },
      { text: ' 分片方案，主库位于 ' },
      { text: '172.16.102.5:5432', secretIndex: 1 },
      { text: '，临时只读令牌 ' },
      { text: 'PG_AUDIT_TOKEN=demo_ro_94kx', secretIndex: 2 },
      { text: '。' },
    ],
    replacements: [
      { original: 'Nebula-V4', token: '⟨CODENAME_01⟩', kind: 'CODENAME' },
      { original: '172.16.102.5:5432', token: '⟨NET_ADDR_02⟩', kind: 'INTERNAL_IP' },
      { original: 'PG_AUDIT_TOKEN=demo_ro_94kx', token: '⟨DB_TOKEN_03⟩', kind: 'SECRET' },
    ],
    cloudRawResponse: [
      { text: '针对 ' },
      { text: '⟨CODENAME_01⟩', secretIndex: 0 },
      { text: ' 的冷热读写分离，建议在 ' },
      { text: '⟨NET_ADDR_02⟩', secretIndex: 1 },
      { text: ' 前增设连接池，并轮换 ' },
      { text: '⟨DB_TOKEN_03⟩', secretIndex: 2 },
      { text: ' 的短生命周期凭据。' },
    ],
    restoredNote: '全链路零落盘、零遥测，Air-Gap 模式下连脱敏载荷亦完全禁止出站。',
  },
];

export interface HardwareBenchmarkRow {
  tier: string;
  platform: 'Mac' | 'NVIDIA';
  model: string;
  tokPerSec: number;
  simplexScore: number;
  cloudEquiv: string;
  featured?: boolean;
}

export const HARDWARE_BENCHMARKS: HardwareBenchmarkRow[] = [
  {
    tier: 'Mac 16 GB',
    platform: 'Mac',
    model: 'Spark-X2.6-4B Q4_K_M',
    tokPerSec: 41.0,
    simplexScore: 31.5,
    cloudEquiv: '≈ Gemini 2.5 Pro',
  },
  {
    tier: 'Mac 24 GB',
    platform: 'Mac',
    model: 'Inkling 2 Mini UD-IQ3_XXS',
    tokPerSec: 29.9,
    simplexScore: 53.4,
    cloudEquiv: '≈ Claude Sonnet 4.6',
  },
  {
    tier: 'Mac 32 GB',
    platform: 'Mac',
    model: 'Inkling 2 Mini UD-Q4_K_M',
    tokPerSec: 30.0,
    simplexScore: 54.2,
    cloudEquiv: '≈ Claude Sonnet 4.6',
  },
  {
    tier: 'NVIDIA 8 GB + 32 GB',
    platform: 'NVIDIA',
    model: 'Inkling 2 Mini UD-Q3_K_XL',
    tokPerSec: 50.0,
    simplexScore: 53.9,
    cloudEquiv: '≈ Claude Sonnet 4.6',
  },
  {
    tier: 'NVIDIA 12 GB + 32 GB',
    platform: 'NVIDIA',
    model: 'Inkling 2 Mini UD-Q3_K_XL',
    tokPerSec: 68.0,
    simplexScore: 53.9,
    cloudEquiv: '≈ Claude Sonnet 4.6',
  },
  {
    tier: 'NVIDIA 24 GB + 64 GB',
    platform: 'NVIDIA',
    model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS',
    tokPerSec: 128.5,
    simplexScore: 58.8,
    cloudEquiv: '≈ Claude Opus 4.6',
    featured: true,
  },
];

export interface ScoreBarItem {
  name: string;
  score: number;
  detail: string;
  highlight?: boolean;
}

export const LOCOMO_BENCHMARKS: ScoreBarItem[] = [
  { name: 'LingerX Memory Wiki', score: 95.0, detail: '本机纯文本 Markdown 知识图谱 + 夜间 Dreaming', highlight: true },
  { name: 'Zep', score: 94.7, detail: '云端时序图谱记忆方案' },
  { name: 'Mem0', score: 92.5, detail: '托管向量记忆层' },
  { name: 'Hindsight', score: 92.0, detail: '多阶段记忆检索框架' },
  { name: 'GPT-4o-mini', score: 72.9, detail: '原生上下文长对话记忆' },
  { name: 'OpenAI Memory', score: 52.9, detail: '内置云端摘要记忆' },
];

export const LINGER_WORKFLOW_BENCHMARKS: ScoreBarItem[] = [
  {
    name: 'Inkling 2 Mini (本地 RTX 5060 8 GB)',
    score: 55.6,
    detail: '20 / 36 项真实工作流端到端通关 · $0 云端费',
    highlight: true,
  },
  {
    name: 'GPT-5.6-Sol',
    score: 41.7,
    detail: '15 / 36 项通过 · 云端闭源模型',
  },
  {
    name: 'GPT-5.6-Luna',
    score: 22.2,
    detail: '8 / 36 项通过 · 云端闭源模型',
  },
];

export const ED25519_FINGERPRINT =
  'a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c';

export interface PlatformInstaller {
  id: 'macos' | 'windows' | 'linux' | 'mobile';
  label: string;
  badge: string;
  command: string;
  dryRunCommand: string;
  packages: string[];
  highlights: string[];
  artifactFile: string;
  artifactSha256: string;
}

export const INSTALLER_PLATFORMS: PlatformInstaller[] = [
  {
    id: 'macos',
    label: 'macOS',
    badge: 'Apple Silicon',
    command: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    dryRunCommand: 'LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    packages: ['LingerX-0.13.0-arm64.dmg', 'Metal BasinKV 原生加速'],
    highlights: ['免 sudo 权限', '强制 Ed25519 + SHA-256 验签', '升级无损保留 ~/.lingerx'],
    artifactFile: 'LingerX-0.13.0-darwin-arm64.tar.gz',
    artifactSha256: '4c81e90b3f2a8d17e5c64b0f9a21d7e883c4a1b9f02d6e54c7a831f6d0b29e4a',
  },
  {
    id: 'windows',
    label: 'Windows',
    badge: 'x64 无需 WSL',
    command: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    dryRunCommand:
      '$env:LINGERX_DRY_RUN="1"; powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    packages: ['LingerX-0.13.0-x64-setup.exe', 'LingerX-0.13.0-x64-portable.zip'],
    highlights: ['免 UAC 管理员弹窗', '内置 PowerShell & Git Bash，无需 WSL', '升级保留 ~/.lingerx'],
    artifactFile: 'LingerX-0.13.0-windows-x64-setup.exe',
    artifactSha256: '9f32b4d1e7085a2c6b49d810f3c5e27a41b8d609c3e4f7a2581b9d0c6e3a4f12',
  },
  {
    id: 'linux',
    label: 'Linux',
    badge: 'x64 / Docker',
    command: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    dryRunCommand: 'LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    packages: ['LingerX-0.13.0-linux-x64.tar.gz', 'docker-compose.yml (Headless)'],
    highlights: ['用户态安装免 root', 'CUDA / Vulkan 自动探测', '支持 L1/L2 systemd 守护'],
    artifactFile: 'LingerX-0.13.0-linux-x64.tar.gz',
    artifactSha256: '7e14c8a9b23d5f06e841a7c29d60b3f52a1e8c47d9b03f6a52c8e1d47b9a03f8',
  },
  {
    id: 'mobile',
    label: 'Mobile',
    badge: 'Android / iOS',
    command: '# 扫码或在桌面端执行配对，零公网中转直连本机 Live Center\nlingerx pair --mobile --verify-ed25519',
    dryRunCommand: 'LINGERX_DRY_RUN=1 lingerx pair --mobile --verify-ed25519',
    packages: ['LingerX-0.13.0-universal.apk', 'iOS TestFlight 内测通道'],
    highlights: ['随时查看 Live Center 实时任务', '移动端一键审批 SHA-256 外发请求', '支持远程 Take Over'],
    artifactFile: 'LingerX-0.13.0-android-universal.apk',
    artifactSha256: '2b95d7e3a41c80f6e2d9b4a731c5f80e6a3d2b94c7e1f508a3b6d2e94c7f10a5',
  },
];

export const FAQ_ITEMS = [
  {
    q: '12 GB 消费级显卡真的能跑 125B 参数级别模型吗？速度够用吗？',
    a: '可以。借助 PolyStrata 预测式三级专家路由，LingerX 将当前活跃热专家与高频 KV 锁在 12 GB 显存中，配合 64 GB 系统内存异步协同调度。实测 RTX 3060 12 GB 运行 Qwen3.8-Flash-Next 125B 可稳定达到 45.5 tok/s，远超人类阅读速度，且全程零云端 Token 费。',
  },
  {
    q: 'Windows 版本需要折腾 WSL 或管理员权限吗？',
    a: '不需要。Windows x64 提供 setup.exe 安装包与 portable.zip 绿色便携包，内置原生 PowerShell 与 Git Bash 工具链，免 UAC 管理员弹窗、无需安装 WSL，一键脚本即可在用户目录安全落地。',
  },
  {
    q: '开启 Privacy Airlock 后，如果我要求绝对断网怎么办？',
    a: '除了云端调用前的易失内存实时双向脱敏（原词永不离机、永不落盘、SSE 即时还原），LingerX 还内置一键 Air-Gap 0 B 四进程纯本地硬锁。开启后所有出站网络边界被强制切断，Network Activity 五类流量审计实时归零，全部推理与 Memory Wiki 在本机闭环完成。',
  },
  {
    q: '桌面端升级会中断正在干活的 Claude Code 或清空我的记忆吗？',
    a: '不会。L1 永不断电内核支持桌面外壳热升级而不杀掉后台运行的 Claude Code / Codex / Pi / Antigravity 任务；若发生意外重启，L2 断点续跑自动接管恢复。所有安装与升级脚本均强制校验 Cloudflare Worker 边缘 Ed25519 签名并无损保留 ~/.lingerx 数据目录。',
  },
];
