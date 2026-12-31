import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';

// Hardware & Memory Optimizer (computes safe VRAM, DPR, and geometry budgets once at boot)
function computePerfBudget() {
  const isMobile = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) || window.innerWidth < 768;
  const cores = navigator.hardwareConcurrency || 4;
  const ramGB = navigator.deviceMemory || (isMobile ? 4 : 8);
  const dprRaw = window.devicePixelRatio || 1;

  // Score device capability on a log-compressed [0..1] scale
  const memScore = Math.min(1, Math.log2(Math.max(1, ramGB)) / 4);
  const cpuScore = Math.min(1, Math.log2(Math.max(1, cores)) / 4);
  const power = 0.55 * memScore + 0.45 * cpuScore;

  // Target pixel budget & safe DPR cap to prevent WebGL2 OOM / thermal throttling
  const maxDpr = isMobile ? (ramGB <= 4 ? 1.25 : 1.5) : (ramGB <= 8 ? 1.5 : 1.75);
  const dpr = Math.min(dprRaw, maxDpr);
  const tier = power < 0.45 ? 'low' : power < 0.72 ? 'medium' : 'high';

  return Object.freeze({
    isMobile,
    cores,
    ramGB,
    dpr,
    tier,
    power: +power.toFixed(2),
    // Estimated safe VRAM budget in MiB (~18% of system RAM on unified/mobile, capped at 1024 MiB)
    vramBudgetMB: Math.min(1024, Math.round(ramGB * 1024 * (isMobile ? 0.14 : 0.22))),
    grassBlades: isMobile ? (ramGB <= 4 ? 140000 : 200000) : (ramGB <= 8 ? 380000 : 520000),
  });
}

const browserName = () => {
  const ua = navigator.userAgent;
  if (/Edg\//.test(ua)) return 'Edge';
  if (/Firefox\//.test(ua)) return 'Firefox';
  if (/Chrome\//.test(ua)) return 'Chrome';
  if (/Safari\//.test(ua)) return 'Safari';
  return 'Unknown';
};

const platformName = () =>
  `${navigator.userAgentData?.platform || navigator.platform || 'Unknown'}${navigator.userAgentData?.mobile ? ' mobile' : ''}`;

function gpuDetails(canvas) {
  const gl = canvas?.getContext('webgl2');
  if (!gl) return { renderer: '—', vendor: '—', webgl: '—', maxTexture: 0 };
  const dbg = gl.getExtension('WEBGL_debug_renderer_info');
  return {
    renderer: dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER),
    vendor: dbg ? gl.getParameter(dbg.UNMASKED_VENDOR_WEBGL) : gl.getParameter(gl.VENDOR),
    webgl: String(gl.getParameter(gl.VERSION) || '').replace('WebGL ', ''),
    maxTexture: gl.getParameter(gl.MAX_TEXTURE_SIZE) || 0,
  };
}

class DebugOverlay {
  constructor(budget) {
    this.budget = budget;
    this.visible = false;
    this.expanded = true;
    this.rows = new Map();
    this._raf = 0;
    this._timer = 0;
    this._gpu = null;

    // Zero-allocation 120-frame ring buffer for jitter (σ) & 1% low FPS math
    this._ring = new Float32Array(120);
    this._ringIdx = 0;
    this._ringLen = 0;
    this.fps = 0;
    this.frameMs = 0;
    this.jitterMs = 0;
    this.low1Fps = 0;

    const style = document.createElement('style');
    style.textContent = `.dbg-ov{position:fixed;top:10px;right:10px;width:270px;background:rgba(6,14,22,.84);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,.16);border-radius:8px;color:#e6f2fa;font:11px/1.4 ui-monospace,Consolas,monospace;z-index:99;user-select:none}.dbg-ov button{width:100%;display:flex;justify-content:space-between;align-items:center;padding:6px 9px;background:0 0;border:0;color:inherit;font:inherit;font-weight:600;cursor:pointer}.dbg-ov.col .dbg-b{display:none}.dbg-b{padding:0 9px 7px;border-top:1px solid rgba(255,255,255,.1)}.dbg-b h2{margin:6px 0 2px;font-size:9.5px;text-transform:uppercase;letter-spacing:.1em;color:#7fb8d8}.dbg-r{display:flex;justify-content:space-between;gap:8px}.dbg-r output{color:#a8c5d8;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:165px}`;
    document.head.append(style);

    this.root = document.createElement('aside');
    this.root.className = 'dbg-ov';
    const header = document.createElement('button');
    header.type = 'button';
    this.summary = document.createElement('span');
    this.chevron = document.createElement('span');
    this.chevron.textContent = '−';
    header.append(Object.assign(document.createElement('span'), { textContent: 'Debug (F3)' }), this.summary, this.chevron);

    this.body = document.createElement('div');
    this.body.className = 'dbg-b';
    this._addSection('Performance & Math', [
      ['fps', 'FPS / 1% Low'],
      ['frame', 'Frame / σ Jitter'],
      ['fill', 'Fill Rate'],
      ['res', 'Resolution'],
    ]);
    this._addSection('Memory & VRAM', [
      ['heap', 'JS Heap'],
      ['vram', 'Est. FBO VRAM'],
      ['ram', 'RAM / Tier'],
    ]);
    this._addSection('Graphics & System', [
      ['gpu', 'GPU'],
      ['api', 'API'],
      ['os', 'Platform'],
      ['br', 'Browser'],
    ]);
    this.root.append(header, this.body);

    header.onclick = () => {
      this.expanded = !this.expanded;
      this.root.classList.toggle('col', !this.expanded);
      this.chevron.textContent = this.expanded ? '−' : '+';
    };
    window.addEventListener('keydown', (e) => {
      if (e.code === 'F3') { e.preventDefault(); this.setVisible(!this.visible); }
    });
  }

  _addSection(title, items) {
    const h = document.createElement('h2'); h.textContent = title; this.body.append(h);
    for (const [k, label] of items) {
      const r = document.createElement('div'); r.className = 'dbg-r';
      const o = document.createElement('output'); o.textContent = '—';
      r.append(Object.assign(document.createElement('span'), { textContent: label }), o);
      this.body.append(r); this.rows.set(k, o);
    }
  }

  _set(k, v, title = '') {
    const el = this.rows.get(k);
    if (el) { el.textContent = v; el.title = title || v; }
  }

  _computeStats() {
    const n = this._ringLen;
    if (n < 2) return;
    // Welford's one-pass mean & standard deviation (frame-time jitter σ)
    let mean = 0, m2 = 0, max1 = 0, max2 = 0;
    for (let i = 0; i < n; i++) {
      const x = this._ring[i];
      const delta = x - mean;
      mean += delta / (i + 1);
      m2 += delta * (x - mean);
      if (x > max1) { max2 = max1; max1 = x; } else if (x > max2) { max2 = x; }
    }
    this.frameMs = mean;
    this.fps = mean > 0 ? 1000 / mean : 0;
    this.jitterMs = Math.sqrt(m2 / (n - 1));
    const p99Ms = max2 > 0 ? max2 : max1;
    this.low1Fps = p99Ms > 0 ? 1000 / p99Ms : 0;
  }

  setVisible(on) {
    if (on === this.visible) return;
    this.visible = on;
    if (on) {
      document.body.append(this.root);
      this._ringLen = 0;
      this._ringIdx = 0;
      let last = performance.now();
      const tick = (now) => {
        this._raf = requestAnimationFrame(tick);
        const dt = now - last; last = now;
        if (dt > 0 && dt < 250) {
          this._ring[this._ringIdx] = dt;
          this._ringIdx = (this._ringIdx + 1) % this._ring.length;
          if (this._ringLen < this._ring.length) this._ringLen++;
        }
      };
      this._raf = requestAnimationFrame(tick);
      this.update();
      this._timer = window.setInterval(() => this.update(), 250);
    } else {
      cancelAnimationFrame(this._raf);
      clearInterval(this._timer);
      this.root.remove();
    }
  }

  update() {
    this._computeStats();
    const canvas = document.querySelector('canvas');
    if (!this._gpu && canvas) this._gpu = gpuDetails(canvas);
    const gpu = this._gpu || { renderer: '—', vendor: '—', webgl: '—', maxTexture: 0 };

    const w = canvas ? canvas.width : 0, h = canvas ? canvas.height : 0;
    const mpPerSec = (w * h * this.fps) / 1e6;
    // Exact FBO VRAM formula: RGBA16F (8 B/px) + Depth24 (4 B/px) + ~33% mip/bloom pyramid
    const fboMB = (w * h * (8 + 4) * 1.333) / (1024 * 1024);

    this.summary.textContent = `${this.fps.toFixed(0)} FPS`;
    this._set('fps', this.fps ? `${this.fps.toFixed(1)} / ${this.low1Fps.toFixed(0)}` : '—');
    this._set('frame', this.frameMs ? `${this.frameMs.toFixed(1)} ms · σ${this.jitterMs.toFixed(1)}` : '—');
    this._set('fill', mpPerSec ? `${mpPerSec.toFixed(1)} MP/s` : '—');
    this._set('res', w ? `${w}×${h} · ${(window.devicePixelRatio || 1).toFixed(2)}x` : '—');

    const mem = performance.memory;
    if (mem) {
      const used = mem.usedJSHeapSize / 1048576, lim = mem.jsHeapSizeLimit / 1048576;
      this._set('heap', `${used.toFixed(0)} / ${lim.toFixed(0)} MB`);
    } else {
      this._set('heap', 'N/A');
    }
    this._set('vram', w ? `${fboMB.toFixed(1)} / ${this.budget.vramBudgetMB} MB` : '—');
    this._set('ram', `${this.budget.ramGB}GB · ${this.budget.cores}c · ${this.budget.tier}`);
    this._set('gpu', gpu.renderer, `${gpu.vendor} · ${gpu.renderer}`);
    this._set('api', `${gpu.webgl} · ${gpu.maxTexture}px`);
    this._set('os', platformName());
    this._set('br', browserName(), navigator.userAgent);
  }
}

const perfBudget = computePerfBudget();
window.__perfBudget = perfBudget;
window.__debug = new DebugOverlay(perfBudget);

createRoot(document.getElementById('root')).render(<App />);