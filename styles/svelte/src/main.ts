import './styles/tokens.css';
import './styles/main.css';

import { initHeroCanvas } from './components/heroCanvas';
import { initPolyStrataLab } from './components/polystrataLab';
import { initAirlockWorkbench } from './components/airlockWorkbench';
import { initMemoryAndDaemon } from './components/memoryAndDaemon';
import { initBenchmarksSection } from './components/benchmarksSection';
import { initInstallAndApproval } from './components/installAndApproval';
import { initMotionAndNav } from './components/motionAndNav';

function boot(): void {
  initHeroCanvas();
  initPolyStrataLab();
  initAirlockWorkbench();
  initMemoryAndDaemon();
  initBenchmarksSection();
  initInstallAndApproval();
  initMotionAndNav();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
