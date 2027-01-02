import type { E2EConfig } from 'e2e';
import { web } from '@e2e-dev/web';
import { acp } from '@e2e-dev/acp';

// e2e@0.26.1 has no `telemetry` key in E2EConfig (unknown keys fail with
// INVALID_CONFIG); opt out via env here and in CI workflows.
process.env.E2E_TELEMETRY_DISABLED ??= '1';

const isCI = Boolean(
  process.env.CI && !['0', 'false'].includes(process.env.CI.toLowerCase()),
);

/**
 * Local Antigravity ACP executor built on `@e2e-dev/acp`'s `acp()` factory
 * (0.1.5 ships `acp`, `claudeCode`, and `codex`, with no built-in `antigravity`
 * preset yet). Never spawned during `e2e list` or deterministic `--strict-cache`
 * runs, and omitted completely in CI so GitHub Actions has zero `agy` dependency.
 */
function antigravity() {
  return acp({
    command: process.env.E2E_AGY_COMMAND ?? 'agy',
    args: ['acp', '--stdio', '--disable-telemetry'],
    name: 'antigravity',
    system:
      'You are verifying LingerX Design Gallery, a static 134-style interactive showcase served from repo root. ' +
      'Every style page is a self-contained single-file HTML bundle under ./styles/<slug>/index.html. ' +
      'Do not report external Google Fonts latency or target="_blank" links leaving the current tab unchanged as bugs.',
  });
}

const app = process.env.APP_URL
  ? {
      url: process.env.APP_URL,
      identity: 'lingerx-design-gallery',
      permissions: { 'clipboard-read': 'grant', 'clipboard-write': 'grant' } as const,
    }
  : {
      url: 'http://127.0.0.1:0',
      identity: 'lingerx-design-gallery',
      permissions: { 'clipboard-read': 'grant', 'clipboard-write': 'grant' } as const,
      command: {
        executable: process.execPath,
        args: ['tests/e2e/serve-gallery.mjs', '--port', '{port}'],
        log: '.e2e/logs/gallery-server.log',
      },
    };

export default {
  projectId: 'lingerx-design-gallery',
  tests: 'tests/e2e/**/*.e2e.ts',
  output: '.e2e',
  cache: {
    dir: '.e2e/cache',
  },
  targets: [
    {
      name: 'chromium',
      engine: web({
        browser: 'chromium',
        viewport: { width: 1440, height: 900 },
      }),
      app,
    },
  ],
  workers: isCI ? 1 : 2,
  timeout: 60_000,
  actionTimeout: 15_000,
  assertionTimeout: 15_000,
  cleanupTimeout: 60_000,
  trace: 'retain-on-failure',
  video: 'off',
  ...(isCI
    ? {}
    : {
        agents: {
          default: {
            executor: antigravity(),
            maxSteps: 40,
            maxModelCalls: 40,
            context:
              'LingerX Design Gallery displays 134 LingerX v0.13.0 landing page styles from catalog.json. ' +
              'Each ready card supports 4-shot preview switching (Hero, PolyStrata, Airlock, Mobile), ' +
              'a fullscreen live iframe viewer modal, 2-4 pane side-by-side live comparison, ' +
              'a DESIGN.md reader drawer, and a localStorage shortlist drawer with notes and export.',
          },
        },
      }),
} satisfies E2EConfig;
