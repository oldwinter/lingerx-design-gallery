#!/usr/bin/env node
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { isDirectRun } from './build-style.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const DESIGN_MDS_DIR = path.join(REPO_ROOT, 'design-mds');
const STYLES_DIR = path.join(REPO_ROOT, 'styles');

function compareCodePoint(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}

// Explicit curated category mapping for all 134 awesome-design-md brands
export const CATEGORY_MAP = {
  // AI & Dev Tools
  algolia: 'ai-dev',
  anthropic: 'ai-dev',
  arc: 'ai-dev',
  bitbucket: 'ai-dev',
  character: 'ai-dev',
  circleci: 'ai-dev',
  claude: 'ai-dev',
  clickhouse: 'ai-dev',
  cohere: 'ai-dev',
  composio: 'ai-dev',
  cursor: 'ai-dev',
  databricks: 'ai-dev',
  deepseek: 'ai-dev',
  docker: 'ai-dev',
  elevenlabs: 'ai-dev',
  expo: 'ai-dev',
  figma: 'ai-dev',
  framer: 'ai-dev',
  gamma: 'ai-dev',
  gemini: 'ai-dev',
  gitbook: 'ai-dev',
  github: 'ai-dev',
  gitlab: 'ai-dev',
  hashicorp: 'ai-dev',
  huggingface: 'ai-dev',
  jenkins: 'ai-dev',
  langchain: 'ai-dev',
  'linear.app': 'ai-dev',
  lovable: 'ai-dev',
  midjourney: 'ai-dev',
  minimax: 'ai-dev',
  mintlify: 'ai-dev',
  'mistral.ai': 'ai-dev',
  mongodb: 'ai-dev',
  netlify: 'ai-dev',
  nuxt: 'ai-dev',
  ollama: 'ai-dev',
  openai: 'ai-dev',
  'opencode.ai': 'ai-dev',
  perplexity: 'ai-dev',
  planetscale: 'ai-dev',
  posthog: 'ai-dev',
  prisma: 'ai-dev',
  raycast: 'ai-dev',
  replicate: 'ai-dev',
  replit: 'ai-dev',
  resend: 'ai-dev',
  retool: 'ai-dev',
  runwayml: 'ai-dev',
  sanity: 'ai-dev',
  sentry: 'ai-dev',
  sketch: 'ai-dev',
  storybook: 'ai-dev',
  suno: 'ai-dev',
  supabase: 'ai-dev',
  svelte: 'ai-dev',
  tailwindcss: 'ai-dev',
  'together.ai': 'ai-dev',
  v0: 'ai-dev',
  vercel: 'ai-dev',
  vite: 'ai-dev',
  voltagent: 'ai-dev',
  warp: 'ai-dev',
  webflow: 'ai-dev',
  'x.ai': 'ai-dev',

  // Consulting & Editorial
  aljazeera: 'editorial',
  deloitte: 'editorial',
  ghost: 'editorial',
  mckinsey: 'editorial',
  notion: 'editorial',
  theverge: 'editorial',
  wired: 'editorial',

  // Fintech & Crypto
  binance: 'fintech',
  chase: 'fintech',
  coinbase: 'fintech',
  kraken: 'fintech',
  mastercard: 'fintech',
  mercury: 'fintech',
  nerdwallet: 'fintech',
  paypal: 'fintech',
  ramp: 'fintech',
  revolut: 'fintech',
  squareup: 'fintech',
  stripe: 'fintech',
  wise: 'fintech',

  // Hardware & Auto
  apple: 'hardware-auto',
  bmw: 'hardware-auto',
  'bmw-m': 'hardware-auto',
  bugatti: 'hardware-auto',
  dji: 'hardware-auto',
  ferrari: 'hardware-auto',
  hp: 'hardware-auto',
  lamborghini: 'hardware-auto',
  nvidia: 'hardware-auto',
  oura: 'hardware-auto',
  playstation: 'hardware-auto',
  renault: 'hardware-auto',
  spacex: 'hardware-auto',
  tesla: 'hardware-auto',

  // Consumer & Lifestyle Brands
  '1win': 'consumer',
  airbnb: 'consumer',
  dribbble: 'consumer',
  jobright: 'consumer',
  meta: 'consumer',
  mydealz: 'consumer',
  nike: 'consumer',
  pinterest: 'consumer',
  shopify: 'consumer',
  spotify: 'consumer',
  starbucks: 'consumer',
  threads: 'consumer',
  uber: 'consumer',
  vodafone: 'consumer',
  ysl: 'consumer',

  // Enterprise & Cloud Productivity
  airtable: 'enterprise',
  basecamp: 'enterprise',
  cal: 'enterprise',
  clay: 'enterprise',
  ibm: 'enterprise',
  intercom: 'enterprise',
  loom: 'enterprise',
  miro: 'enterprise',
  mixpanel: 'enterprise',
  monday: 'enterprise',
  oracle: 'enterprise',
  palantir: 'enterprise',
  sap: 'enterprise',
  slack: 'enterprise',
  snowflake: 'enterprise',
  superhuman: 'enterprise',
  todoist: 'enterprise',
  zapier: 'enterprise',

  // Retro & Experimental
  'dell-1996': 'retro',
  'nintendo-2001': 'retro',
};

export const DISPLAY_TITLE_OVERRIDES = {
  '1win': '1win',
  airbnb: 'Airbnb',
  airtable: 'Airtable',
  algolia: 'Algolia',
  aljazeera: 'Al Jazeera',
  anthropic: 'Anthropic',
  apple: 'Apple',
  arc: 'Arc',
  basecamp: 'Basecamp',
  binance: 'Binance',
  bitbucket: 'Bitbucket',
  bmw: 'BMW',
  'bmw-m': 'BMW M',
  bugatti: 'Bugatti',
  cal: 'Cal.com',
  character: 'Character.ai',
  chase: 'Chase',
  circleci: 'CircleCI',
  claude: 'Claude',
  clay: 'Clay',
  clickhouse: 'ClickHouse',
  cohere: 'Cohere',
  coinbase: 'Coinbase',
  composio: 'Composio',
  cursor: 'Cursor',
  databricks: 'Databricks',
  deepseek: 'DeepSeek',
  'dell-1996': 'Dell 1996',
  deloitte: 'Deloitte',
  dji: 'DJI',
  docker: 'Docker',
  dribbble: 'Dribbble',
  elevenlabs: 'ElevenLabs',
  expo: 'Expo',
  ferrari: 'Ferrari',
  figma: 'Figma',
  framer: 'Framer',
  gamma: 'Gamma',
  gemini: 'Gemini',
  ghost: 'Ghost',
  gitbook: 'GitBook',
  github: 'GitHub',
  gitlab: 'GitLab',
  hashicorp: 'HashiCorp',
  hp: 'HP',
  huggingface: 'Hugging Face',
  ibm: 'IBM',
  intercom: 'Intercom',
  jenkins: 'Jenkins',
  jobright: 'Jobright',
  kraken: 'Kraken',
  lamborghini: 'Lamborghini',
  langchain: 'LangChain',
  'linear.app': 'Linear',
  loom: 'Loom',
  lovable: 'Lovable',
  mastercard: 'Mastercard',
  mckinsey: 'McKinsey',
  mercury: 'Mercury',
  meta: 'Meta',
  midjourney: 'Midjourney',
  minimax: 'MiniMax',
  mintlify: 'Mintlify',
  miro: 'Miro',
  'mistral.ai': 'Mistral AI',
  mixpanel: 'Mixpanel',
  monday: 'monday.com',
  mongodb: 'MongoDB',
  mydealz: 'mydealz',
  nerdwallet: 'NerdWallet',
  netlify: 'Netlify',
  nike: 'Nike',
  'nintendo-2001': 'Nintendo 2001',
  notion: 'Notion',
  nuxt: 'Nuxt',
  nvidia: 'NVIDIA',
  ollama: 'Ollama',
  openai: 'OpenAI',
  'opencode.ai': 'OpenCode',
  oracle: 'Oracle',
  oura: 'Oura',
  palantir: 'Palantir',
  paypal: 'PayPal',
  perplexity: 'Perplexity',
  pinterest: 'Pinterest',
  planetscale: 'PlanetScale',
  playstation: 'PlayStation',
  posthog: 'PostHog',
  prisma: 'Prisma',
  ramp: 'Ramp',
  raycast: 'Raycast',
  renault: 'Renault',
  replicate: 'Replicate',
  replit: 'Replit',
  resend: 'Resend',
  retool: 'Retool',
  revolut: 'Revolut',
  runwayml: 'Runway',
  sanity: 'Sanity',
  sap: 'SAP',
  sentry: 'Sentry',
  shopify: 'Shopify',
  sketch: 'Sketch',
  slack: 'Slack',
  snowflake: 'Snowflake',
  spacex: 'SpaceX',
  spotify: 'Spotify',
  squareup: 'Square',
  starbucks: 'Starbucks',
  storybook: 'Storybook',
  stripe: 'Stripe',
  suno: 'Suno',
  supabase: 'Supabase',
  superhuman: 'Superhuman',
  svelte: 'Svelte',
  tailwindcss: 'Tailwind CSS',
  tesla: 'Tesla',
  theverge: 'The Verge',
  threads: 'Threads',
  todoist: 'Todoist',
  'together.ai': 'Together AI',
  uber: 'Uber',
  v0: 'v0',
  vercel: 'Vercel',
  vite: 'Vite',
  vodafone: 'Vodafone',
  voltagent: 'VoltAgent',
  warp: 'Warp',
  webflow: 'Webflow',
  wired: 'WIRED',
  wise: 'Wise',
  'x.ai': 'xAI',
  ysl: 'YSL',
  zapier: 'Zapier',
};

function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.slice(0, 6);
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return null;
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
}

function rgbToHsl({ r, g, b }) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      default:
        h = (rn - gn) / d + 4;
    }
    h *= 60;
  }
  return { h, s, l };
}

function luminance(hex) {
  const rgb = hexToRgb(hex);
  if (!rgb) return 0.5;
  return (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) / 255;
}

function normalizeHex(raw) {
  if (!raw) return null;
  const m = raw.match(/#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/);
  if (!m) return null;
  const h = m[1].toLowerCase();
  if (h.length === 3) {
    return `#${h[0]}${h[0]}${h[1]}${h[1]}${h[2]}${h[2]}`;
  }
  return `#${h}`;
}

function classifyHueFromColors(colors) {
  // Find the most chromatic brand/accent color (prefer primary first)
  let best = null;
  for (let i = 0; i < colors.length; i++) {
    const rgb = hexToRgb(colors[i]);
    if (!rgb) continue;
    const hsl = rgbToHsl(rgb);
    if (hsl.s < 0.18 || hsl.l < 0.08 || hsl.l > 0.94) continue;
    // Prefer earlier (primary) color unless much less saturated
    const score = hsl.s * (i === 0 ? 1.45 : i === 1 ? 1.15 : 0.9);
    if (!best || score > best.score) {
      best = { hsl, score };
    }
  }
  if (!best) return 'neutral';
  const h = best.hsl.h;
  if (h >= 340 || h < 26) return 'orange-red';
  if (h >= 26 && h < 66) return 'amber-gold';
  if (h >= 66 && h < 192) return 'green-teal';
  if (h >= 192 && h < 252) return 'blue';
  if (h >= 252 && h < 340) return 'purple';
  return 'neutral';
}

function extractYamlSection(yaml, key) {
  const lines = yaml.split(/\r?\n/);
  const out = [];
  let inSection = false;
  for (const line of lines) {
    if (!inSection) {
      if (new RegExp(`^${key}:\\s*`).test(line)) {
        inSection = true;
      }
      continue;
    }
    if (/^[a-zA-Z0-9_-]+:\s*/.test(line) && !/^\s/.test(line)) {
      break;
    }
    out.push(line);
  }
  return out.join('\n');
}

function parseDesignMd(slug, content) {
  const isYaml = content.trimStart().startsWith('---');
  let description = '';
  let colorMap = {};
  let allHexes = [];
  let fontCandidates = [];
  let radiusSection = '';

  if (isYaml) {
    const fmMatch = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    const fm = fmMatch ? fmMatch[1] : content.slice(0, 6000);

    // description can be single-line or multiline block scalar (|, |-, |+, >, >-, >+)
    const descBlockMatch = fm.match(/^description:\s*[|>][+-]?\s*\r?\n((?:[ \t]+.+\r?\n?)+)/m);
    if (descBlockMatch) {
      description = descBlockMatch[1]
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean)
        .join(' ');
    } else {
      const descLineMatch = fm.match(/^description:\s*["']?([\s\S]*?)["']?\s*$/m);
      if (descLineMatch) description = descLineMatch[1].trim();
    }

    const colorsYaml = extractYamlSection(fm, 'colors');
    for (const line of colorsYaml.split(/\r?\n/)) {
      const m = line.match(/^\s+([a-zA-Z0-9_-]+):\s*["']?(#[0-9a-fA-F]{3,6})/);
      if (m) {
        const hex = normalizeHex(m[2]);
        if (hex) {
          colorMap[m[1].toLowerCase()] = hex;
          allHexes.push(hex);
        }
      }
    }

    const typoYaml = extractYamlSection(fm, 'typography');
    for (const m of typoYaml.matchAll(/fontFamily:\s*["']?([^"'\r\n]+)["']?/g)) {
      fontCandidates.push(m[1]);
    }

    radiusSection =
      extractYamlSection(fm, 'radii') +
      '\n' +
      extractYamlSection(fm, 'borderRadius') +
      '\n' +
      extractYamlSection(fm, 'rounded') +
      '\n' +
      extractYamlSection(fm, 'components');
  } else {
    // Grab first non-empty paragraph under first section
    const paraMatch = content.match(/##\s+[^\r\n]+\r?\n+([^#\-\n][^\r\n]+(?:\r?\n[^#\-\n][^\r\n]+)*)/);
    if (paraMatch) {
      description = paraMatch[1].replace(/\r?\n/g, ' ').replace(/\*\*/g, '').trim();
    }

    for (const m of content.matchAll(/#[0-9a-fA-F]{6}\b/g)) {
      const hex = normalizeHex(m[0]);
      if (hex) allHexes.push(hex);
    }

    // Check explicit background/canvas/primary mentions in markdown
    const primaryM = content.match(/(?:Primary|Brand|Accent)[^\r\n]{0,60}(#[0-9a-fA-F]{6})/i);
    if (primaryM) colorMap.primary = normalizeHex(primaryM[1]);
    const canvasM = content.match(/(?:Background|Canvas|Primary surface|Surface)[^\r\n]{0,60}(#[0-9a-fA-F]{6})/i);
    if (canvasM) colorMap.canvas = normalizeHex(canvasM[1]);

    for (const m of content.matchAll(/\*\*(?:Display|UI\s*\/\s*Body|Headings?|Body|Primary|Mono)\*\*:\s*`([^`]+)`/gi)) {
      fontCandidates.push(m[1]);
    }
    for (const m of content.matchAll(/font-family:\s*([^;\r\n]+)/gi)) {
      fontCandidates.push(m[1]);
    }
    radiusSection = content.slice(0, 6000);
  }

  // Fallback hex scan if colorMap sparse
  if (allHexes.length < 3) {
    for (const m of content.matchAll(/#[0-9a-fA-F]{6}\b/g)) {
      const hex = normalizeHex(m[0]);
      if (hex) allHexes.push(hex);
    }
  }

  // Build ordered 4-5 swatch palette: [canvas, primary, accent/secondary, surface/ink]
  const uniquePush = (arr, hex) => {
    if (hex && !arr.includes(hex)) arr.push(hex);
  };
  const palette = [];
  const canvasHex =
    colorMap.canvas ||
    colorMap.background ||
    colorMap['surface-canvas'] ||
    colorMap['bg-canvas'] ||
    colorMap['surface-base'] ||
    null;
  const primaryHex =
    colorMap.primary ||
    colorMap.brand ||
    colorMap.accent ||
    colorMap['brand-primary'] ||
    null;
  const inkHex = colorMap.ink || colorMap.text || colorMap.body || null;

  uniquePush(palette, canvasHex);
  uniquePush(palette, primaryHex);

  // Pick chromatic accent colors from colorMap
  const accentKeys = Object.keys(colorMap).filter(
    (k) =>
      !/^(canvas|background|ink|body|text|hairline|border|divider|muted|mute|on-|surface-1|surface-2|neutral)/.test(
        k
      ) && k !== 'primary'
  );
  for (const k of accentKeys) {
    if (palette.length >= 4) break;
    uniquePush(palette, colorMap[k]);
  }
  uniquePush(palette, inkHex);
  for (const hex of allHexes) {
    if (palette.length >= 5) break;
    uniquePush(palette, hex);
  }
  for (const fallback of ['#ffffff', '#111111', '#3b82f6']) {
    if (palette.length >= 3) break;
    uniquePush(palette, fallback);
  }

  // Polarity detection
  const descLower = (description + '\n' + content.slice(0, 2200)).toLowerCase();
  let polarity = 'light';
  const canvasLum = canvasHex ? luminance(canvasHex) : null;
  const mentionsDual =
    /\bdual[- ]?mode\b|\balternat(?:e|ing)\s+light\s+and\s+dark\b|\bdark\s+and\s+light\b|\blight\s+and\s+dark\s+canvases?\b|\bdark[- ]mode\s+inversion\b|\bflips?\s+polarity\b/.test(
      descLower
    );
  const mentionsDarkCanvas =
    /\b(?:near-black|pure black|obsidian|charcoal|dark-first|dark canvas|dark background|dark theme|dark mode|pitch black|void black)\b/.test(
      description.toLowerCase()
    );

  if (canvasLum !== null) {
    if (canvasLum < 0.28) {
      polarity = mentionsDual ? 'dual' : 'dark';
    } else if (
      mentionsDual ||
      (colorMap['surface-dark'] && /dark|navy|inversion/i.test(description))
    ) {
      polarity = 'dual';
    } else {
      polarity = 'light';
    }
  } else if (mentionsDual) {
    polarity = 'dual';
  } else if (mentionsDarkCanvas) {
    polarity = 'dark';
  }

  // Radius detection
  const radText = (description + '\n' + radiusSection).toLowerCase();
  let radius = 'rounded';
  if (
    /zero-radius|0px.*(?:button|card|sharp|chrome)|strictly sharp|sharp 0px|square corners|no border[- ]radius|rounded\.none:\s*0px/.test(
      radText
    )
  ) {
    radius = 'sharp';
  } else if (
    /(?:button|cta)[^\n]{0,60}(?:9999px|pill|full)|pill[- ]shaped\s+(?:cta|button)|black[- ]pill\s+cta/.test(
      radText
    ) &&
    !/don't use pill|no pill|not pill/.test(radText)
  ) {
    radius = 'pill';
  } else if (
    /(?:tight(?:er)?\s+(?:\d+px|geometry|radius)|(?:2px|3px|4px|5px|6px)\s+(?:radius|border[- ]radius)|radius:\s*[2-6]px)/.test(
      radText
    )
  ) {
    radius = 'tight';
  } else {
    radius = 'rounded';
  }

  // Fonts extraction
  const genericFonts = new Set([
    'sans-serif',
    'serif',
    'monospace',
    'system-ui',
    '-apple-system',
    'blinkmacsystemfont',
    'segoe ui',
    'roboto',
    'helvetica neue',
    'helvetica',
    'arial',
    'ui-sans-serif',
    'ui-monospace',
    'ui-serif',
    'apple color emoji',
    'segoe ui emoji',
    'noto sans',
    'noto sans sc',
    'fallback',
    'sans',
  ]);
  const fonts = [];
  for (const raw of fontCandidates) {
    for (const part of raw.split(',')) {
      const cleaned = part
        .replace(/["'`]/g, '')
        .replace(/\bvar\([^)]+\)/g, '')
        .trim();
      if (!cleaned || cleaned.length > 36) continue;
      if (genericFonts.has(cleaned.toLowerCase())) continue;
      if (!fonts.includes(cleaned)) fonts.push(cleaned);
      if (fonts.length >= 3) break;
    }
    if (fonts.length >= 3) break;
  }
  if (fonts.length === 0) {
    fonts.push('Inter');
  }

  // Hue classification (prioritize primary & chromatic accents over canvas)
  const hueCandidates = [
    primaryHex,
    ...accentKeys.map((k) => colorMap[k]),
    ...palette.filter((c) => c !== canvasHex),
  ].filter(Boolean);
  const hue = classifyHueFromColors(hueCandidates);

  const title =
    DISPLAY_TITLE_OVERRIDES[slug] ||
    slug
      .split(/[-.]/)
      .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
      .join(' ');

  const cleanSummary = description
    .replace(/\s+/g, ' ')
    .replace(/â€”/g, '—')
    .trim();
  const shortSummary =
    cleanSummary.length > 180 ? cleanSummary.slice(0, 177).trimEnd() + '…' : cleanSummary;

  const category = CATEGORY_MAP[slug] || 'ai-dev';

  return {
    slug,
    title,
    summary: shortSummary || `${title} design system specification from awesome-design-md.`,
    palette: palette.slice(0, 5),
    polarity,
    radius,
    fonts,
    category,
    hue,
  };
}

async function readJsonIfExists(filePath) {
  let raw;
  try {
    raw = await fs.readFile(filePath, 'utf8');
  } catch (err) {
    if (err && err.code === 'ENOENT') return null;
    throw err;
  }
  return JSON.parse(raw);
}

async function exists(filePath) {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function generateReadme(catalog) {
  const readyItems = catalog.items.filter((i) => i.status === 'ready');
  const pct = ((catalog.readyCount / catalog.totalCount) * 100).toFixed(1);
  const hasPreview = await exists(path.join(REPO_ROOT, 'gallery-preview.webp'));

  const rows = readyItems
    .map((item, idx) => {
      const swatches = item.palette.map((c) => `\`${c}\``).join(' ');
      const liveUrl = `https://oldwinter.github.io/lingerx-design-gallery/styles/${item.slug}/`;
      const qaBadge = item.qa?.passed ? 'PASS (0 err / 0 overflow)' : 'Pending QA';
      return `| ${String(idx + 1).padStart(2, '0')} | **${item.title}** (\`${item.slug}\`) | \`${item.polarity}\` / \`${item.radius}\` | ${swatches} | ${item.fonts.slice(0, 2).join(', ')} | ${qaBadge} | [在线体验](${liveUrl}) · [DESIGN.md](./styles/${item.slug}/DESIGN.md) |`;
    })
    .join('\n');

  const previewBlock = hasPreview
    ? `\n![LingerX Design Gallery Preview](./gallery-preview.webp)\n`
    : '';

  const readme = `# LingerX Design Gallery — ${catalog.totalCount} × \`DESIGN.md\` 全量视觉实验画廊

![Progress](https://img.shields.io/badge/Progress-${catalog.readyCount}%20%2F%20${catalog.totalCount}%20(${pct}%25)-2251ff?style=flat-square)
![LingerX](https://img.shields.io/badge/LingerX-v${catalog.version}-051c2c?style=flat-square)
![License](https://img.shields.io/badge/License-Modified%20Apache%202.0-149e61?style=flat-square)

围绕同一份核验产品简报（**[LingerX v${catalog.version}](./LINGERX_BRIEF.md)**），将 [\`voltagent/awesome-design-md\`](https://github.com/voltagent/awesome-design-md) 全库 **${catalog.totalCount} 套**世界级产品设计语言逐一演绎为自包含单文件、全交互、零外部 JS CDN 依赖的旗舰级官方落地页，并在根目录提供高密度“一眼筛选”可视化画廊与多屏实时对比台。

- **在线可视化筛选画廊（GitHub Pages）**：https://oldwinter.github.io/lingerx-design-gallery/
- **LingerX 产品事实源**：[LINGERX_BRIEF.md](./LINGERX_BRIEF.md)
- **原版 ${catalog.totalCount} 份 DESIGN.md 总库**：[\`design-mds/\`](./design-mds/)
- **跨行业混排制作计划归档**：[\`batches/manifest.json\`](./batches/manifest.json)
${previewBlock}
## 已上线成品清单（${catalog.readyCount} / ${catalog.totalCount}）

| # | 风格 | 极性 / 圆角 | 核心色板 | 字体 | QA 状态 | 链接 |
|---|---|---|---|---|---|---|
${rows || '| - | 暂无已上线样式 | - | - | - | - | - |'}

## 本地开发与批量构建指令

\`\`\`bash
# 安装根目录共享工具链（vite / typescript / gsap / vite-plugin-singlefile / playwright / sharp）
npm ci

# 类型检查全部 ${catalog.totalCount} 套 TypeScript 源码
npm run typecheck

# 全量校验画廊完整性、Schema/QA 契约、单文件门禁与全部风格 Vite 构建新鲜度
npm run verify

# 构建单套风格为自包含单文件 styles/<slug>/index.html
npm run build:style -- <slug>

# 无头 Chromium 自动化质检 + 生成 4 张高清 WebP 截图与 qa.json
npm run qa:style -- <slug>

# 无头 Chromium 根目录画廊交互质检（传 --update-preview 可刷新 gallery-preview.webp）
npm run qa:gallery

# 重新扫描 ${catalog.totalCount} 份 DESIGN.md 与已完成成品，刷新 catalog.json 与本 README.md
npm run catalog
\`\`\`

## 仓库结构

\`\`\`text
lingerx-design-gallery/
├── index.html              # 根目录旗舰“一眼筛选”可视化画廊（含全屏活页预览与 2-4 屏对比）
├── catalog.json            # 全量 ${catalog.totalCount} 套元数据与构建/QA 状态索引（由 scripts/rebuild-catalog.mjs 生成）
├── LINGERX_BRIEF.md        # LingerX v${catalog.version} 唯一权威产品文案与 4 大交互组件验收规范
├── design-mds/<slug>/      # 全部 ${catalog.totalCount} 份原版 DESIGN.md（完整保留署名与协议头）
├── styles/<slug>/          # 每套已完成落地页：index.html、DESIGN.md、meta.json、qa.json、screenshots/*.webp、screenshots/thumbs/*.webp、src/（基线 5 套另含 REPORT.md）
├── src/shared/             # 全站共享动效生命周期模块（离屏 RAF 暂停、标签页可见性暂停、减弱动态静态重绘）
├── batches/manifest.json   # 历史 43 批 × 3 套跨行业/跨明暗轮转排期清单
└── scripts/                # 共享单文件打包、WebP 缩略图生成、无头 Chromium 质检、目录索引、批次生成与 CI 校验脚本
\`\`\`

---

*LingerX 开源遵循 Modified Apache 2.0 协议，致敬上游 Linger（© 2026 SIMPLEX AI TECHNOLOGIES PTE. LTD.）；全部 ${catalog.totalCount} 份 \`DESIGN.md\` 源自 [\`voltagent/awesome-design-md\`](https://github.com/voltagent/awesome-design-md)（getdesign.md）。*
`;

  await fs.writeFile(path.join(REPO_ROOT, 'README.md'), readme, 'utf8');
}

export async function rebuildCatalog() {
  const pkg = JSON.parse(await fs.readFile(path.join(REPO_ROOT, 'package.json'), 'utf8'));
  const dirs = await fs.readdir(DESIGN_MDS_DIR, { withFileTypes: true });
  const slugs = dirs
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort(compareCodePoint);

  const items = [];
  for (const slug of slugs) {
    const designMdPath = path.join(DESIGN_MDS_DIR, slug, 'DESIGN.md');
    if (!(await exists(designMdPath))) continue;
    const rawMd = await fs.readFile(designMdPath, 'utf8');
    const parsed = parseDesignMd(slug, rawMd);

    const styleDir = path.join(STYLES_DIR, slug);
    const metaOverride = await readJsonIfExists(path.join(styleDir, 'meta.json'));
    const qaData = await readJsonIfExists(path.join(styleDir, 'qa.json'));
    const hasIndex = await exists(path.join(styleDir, 'index.html'));
    const hasReport = await exists(path.join(styleDir, 'REPORT.md'));

    const merged = {
      ...parsed,
      ...(metaOverride || {}),
      slug,
    };

    const isReady = hasIndex && Boolean(qaData && qaData.passed === true);
    const screenshots = isReady
      ? {
          hero: `styles/${slug}/screenshots/hero.webp`,
          poly: `styles/${slug}/screenshots/poly.webp`,
          airlock: `styles/${slug}/screenshots/airlock.webp`,
          mobile: `styles/${slug}/screenshots/mobile.webp`,
        }
      : null;

    let thumbs = null;
    if (isReady) {
      const thumbRel = {
        hero: `styles/${slug}/screenshots/thumbs/hero.webp`,
        poly: `styles/${slug}/screenshots/thumbs/poly.webp`,
        airlock: `styles/${slug}/screenshots/thumbs/airlock.webp`,
        mobile: `styles/${slug}/screenshots/thumbs/mobile.webp`,
      };
      const thumbChecks = await Promise.all(
        Object.values(thumbRel).map((rel) => exists(path.join(REPO_ROOT, rel)))
      );
      if (thumbChecks.every(Boolean)) {
        thumbs = thumbRel;
      }
    }

    const HUE_ALIAS = {
      blue: 'blue',
      'orange-red': 'orange-red',
      'green-teal': 'green-teal',
      purple: 'purple',
      neutral: 'neutral',
      'amber-gold': 'amber-gold',
      red: 'orange-red',
      orange: 'orange-red',
      coral: 'orange-red',
      pink: 'purple',
      magenta: 'purple',
      green: 'green-teal',
      'green-lime': 'green-teal',
      teal: 'green-teal',
      cyan: 'green-teal',
      amber: 'amber-gold',
      yellow: 'amber-gold',
      gold: 'amber-gold',
      warm: 'amber-gold',
    };
    const normalizedHue =
      HUE_ALIAS[String(merged.hue || '').toLowerCase()] || parsed.hue || 'neutral';
    const normalizedPalette = Array.isArray(merged.palette)
      ? merged.palette.slice(0, 5)
      : parsed.palette;

    items.push({
      slug: merged.slug,
      title: merged.title,
      tagline: merged.tagline || '',
      summary: merged.summary,
      highlights: merged.highlights || [],
      palette: normalizedPalette,
      polarity: merged.polarity,
      radius: merged.radius,
      fonts: merged.fonts,
      category: merged.category,
      hue: normalizedHue,
      status: isReady ? 'ready' : 'queued',
      order: typeof merged.order === 'number' ? merged.order : null,
      indexUrl: isReady ? `styles/${slug}/index.html` : null,
      designMdUrl: isReady ? `styles/${slug}/DESIGN.md` : `design-mds/${slug}/DESIGN.md`,
      reportUrl: hasReport ? `styles/${slug}/REPORT.md` : null,
      sourceUrl: `https://github.com/voltagent/awesome-design-md/blob/main/design-md/${slug}/DESIGN.md`,
      screenshots,
      thumbs,
      qa: qaData
        ? {
            passed: qaData.passed,
            htmlBytes: qaData.htmlBytes,
            consoleErrors: qaData.consoleErrors,
            pageErrors: qaData.pageErrors,
            local404s: qaData.local404s,
            desktopOverflowPx: qaData.desktopOverflowPx,
            mobileOverflowPx: qaData.mobileOverflowPx,
            verifiedAt: qaData.verifiedAt,
          }
        : null,
    });
  }

  // Sort: ready first (by explicit order if present, then slug), then queued alphabetically
  items.sort((a, b) => {
    if (a.status !== b.status) return a.status === 'ready' ? -1 : 1;
    if (a.status === 'ready') {
      const ao = a.order ?? 9999;
      const bo = b.order ?? 9999;
      if (ao !== bo) return ao - bo;
    }
    return compareCodePoint(a.slug, b.slug);
  });

  const readyCount = items.filter((i) => i.status === 'ready').length;
  const catalog = {
    version: pkg.version || '0.13.0',
    totalCount: items.length,
    readyCount,
    queuedCount: items.length - readyCount,
    updatedAt: new Date().toISOString(),
    items,
  };

  await fs.writeFile(
    path.join(REPO_ROOT, 'catalog.json'),
    JSON.stringify(catalog, null, 2) + '\n',
    'utf8'
  );
  await generateReadme(catalog);

  console.log(
    `[rebuild-catalog] OK: total=${catalog.totalCount} ready=${catalog.readyCount} queued=${catalog.queuedCount}`
  );
  return catalog;
}

if (isDirectRun(import.meta.url)) {
  rebuildCatalog().catch((err) => {
    console.error(`[rebuild-catalog] ERROR: ${err.message}`);
    process.exit(1);
  });
}
