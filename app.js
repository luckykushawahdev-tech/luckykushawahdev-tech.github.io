// Switcher tabs (keyboard accessible, all panels visible if JS is disabled)
const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
const panels = Array.from(document.querySelectorAll('[role="tabpanel"]'));

function activateTab(tab, focusTab = false) {
  const targetId = tab.getAttribute('aria-controls');
  tabs.forEach((t) => {
    const active = t === tab;
    t.setAttribute('aria-selected', String(active));
    t.setAttribute('tabindex', active ? '0' : '-1');
  });
  panels.forEach((p) => {
    p.hidden = p.id !== targetId;
  });
  if (focusTab) tab.focus();
}

tabs.forEach((tab, idx) => {
  tab.addEventListener('click', () => activateTab(tab));
  tab.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      activateTab(tabs[(idx + 1) % tabs.length], true);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      activateTab(tabs[(idx - 1 + tabs.length) % tabs.length], true);
    }
  });
});

// Hero index quick-select links
document.querySelectorAll('[data-select-case]').forEach((link) => {
  link.addEventListener('click', () => {
    const key = link.dataset.selectCase;
    const match = document.getElementById(`tab-${key}`);
    if (match) activateTab(match);
  });
});

// Copy email buttons
document.querySelectorAll('[data-copy]').forEach((btn) => {
  btn.addEventListener('click', async () => {
    const text = btn.dataset.copy;
    try {
      await navigator.clipboard.writeText(text);
      const prev = btn.textContent;
      btn.textContent = 'Copied';
      setTimeout(() => {
        btn.textContent = prev;
      }, 1500);
    } catch {
      btn.textContent = 'Select email';
    }
  });
});

// Search-led nav jump menu
const jumpItems = [
  { label: 'ConfessMe', meta: 'Google Play', action: () => { activateTab(document.getElementById('tab-confessme')); location.hash = '#cases'; } },
  { label: 'MStech Institute', meta: 'EdTech app', action: () => { activateTab(document.getElementById('tab-mstech')); location.hash = '#cases'; } },
  { label: 'AuraTech 3D Store', meta: 'Live demo', action: () => { activateTab(document.getElementById('tab-auratech')); location.hash = '#cases'; } },
  { label: 'FinanceGuide Tools', meta: 'Web build', action: () => { activateTab(document.getElementById('tab-financeguide')); location.hash = '#cases'; } },
  { label: 'Fixed-price starting scopes', meta: 'Pricing', action: () => { location.hash = '#pricing'; } },
  { label: 'Flutter and Firebase stack', meta: 'Capabilities', action: () => { location.hash = '#capabilities'; } },
  { label: 'Profile and education', meta: 'About', action: () => { location.hash = '#about'; } },
  { label: 'Email luckykushawah.dev@gmail.com', meta: 'Contact', action: () => { location.hash = '#contact'; } },
];

const jumpInput = document.getElementById('jump-input');
const jumpMenu = document.getElementById('jump-menu');

function renderJump(query = '') {
  if (!jumpMenu || !jumpInput) return;
  const q = query.trim().toLowerCase();
  const matches = jumpItems.filter((item) => !q || item.label.toLowerCase().includes(q) || item.meta.toLowerCase().includes(q));
  jumpMenu.innerHTML = '';
  if (!matches.length) {
    const empty = document.createElement('div');
    empty.className = 'jump-item';
    empty.textContent = 'No matching section';
    jumpMenu.appendChild(empty);
  } else {
    matches.forEach((item) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'jump-item';
      btn.setAttribute('role', 'option');
      const left = document.createElement('span');
      left.textContent = item.label;
      const right = document.createElement('span');
      right.className = 'jump-item__meta';
      right.textContent = item.meta;
      btn.append(left, right);
      btn.addEventListener('click', () => {
        item.action();
        jumpMenu.hidden = true;
        jumpInput.setAttribute('aria-expanded', 'false');
        jumpInput.value = '';
      });
      jumpMenu.appendChild(btn);
    });
  }
  jumpMenu.hidden = false;
  jumpInput.setAttribute('aria-expanded', 'true');
}

if (jumpInput && jumpMenu) {
  jumpInput.addEventListener('focus', () => renderJump(jumpInput.value));
  jumpInput.addEventListener('input', () => renderJump(jumpInput.value));
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.nav__search')) {
      jumpMenu.hidden = true;
      jumpInput.setAttribute('aria-expanded', 'false');
    }
  });
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      jumpInput.focus();
      renderJump(jumpInput.value);
    } else if (e.key === 'Escape') {
      jumpMenu.hidden = true;
      jumpInput.setAttribute('aria-expanded', 'false');
      jumpInput.blur();
    }
  });
}

// Cobalt ASCII traffic field behind hero (snapped to 8x16 cell, pauses offscreen & reduced motion)
const canvas = document.getElementById('ascii-field');
if (canvas) {
  const ctx = canvas.getContext('2d');
  const styles = getComputedStyle(document.documentElement);
  const gColors = [
    styles.getPropertyValue('--color-glyph-1').trim(),
    styles.getPropertyValue('--color-glyph-2').trim(),
    styles.getPropertyValue('--color-glyph-3').trim(),
    styles.getPropertyValue('--color-glyph-4').trim(),
    styles.getPropertyValue('--color-accent-deep').trim(),
  ];
  const cellW = 8;
  const cellH = 16;
  const ramp = ' .:-=+*#%@';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let visible = true;
  let pointerX = -999;
  let pointerY = -999;
  let lastDraw = 0;

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function fieldSample(x, y, w, h, t) {
    const nx = x / w;
    const ny = y / h;
    // Keep left copy calm; denser signal toward the right shipped-index stream
    const bias = Math.max(0, (nx - 0.18) * 1.15);
    const wave =
      Math.sin(nx * 9.5 - t * 0.9 + Math.cos(ny * 5.0)) * 0.35 +
      Math.cos(ny * 12.0 + t * 0.5 + nx * 3.0) * 0.25 +
      Math.sin((nx + ny) * 14.0 - t * 0.6) * 0.15;
    let v = (wave + 0.55) * 0.55 * bias;
    const dx = x - pointerX;
    const dy = y - pointerY;
    const dist = Math.hypot(dx, dy);
    if (dist < 140) {
      v += (1 - dist / 140) * 0.38;
    }
    return Math.min(1, Math.max(0, v));
  }

  function draw(now) {
    if (!visible) return;
    if (!reduced && now - lastDraw < 33) {
      requestAnimationFrame(draw);
      return;
    }
    lastDraw = now;
    const rect = canvas.getBoundingClientRect();
    const w = rect.width;
    const h = rect.height;
    ctx.clearRect(0, 0, w, h);
    ctx.font = '12px "JetBrains Mono", ui-monospace, monospace';
    ctx.textBaseline = 'top';
    const t = reduced ? 1.2 : now * 0.001;
    for (let y = 0; y < h; y += cellH) {
      for (let x = 0; x < w; x += cellW) {
        const v = fieldSample(x, y, w, h, t);
        if (v < 0.16) continue;
        const idx = Math.min(ramp.length - 1, Math.floor(v * ramp.length));
        const ch = ramp[idx];
        const cIdx = Math.min(gColors.length - 1, Math.floor(v * gColors.length));
        ctx.fillStyle = gColors[cIdx];
        ctx.fillText(ch, x, y);
      }
    }
    if (!reduced) {
      requestAnimationFrame(draw);
    }
  }

  resize();
  window.addEventListener('resize', () => {
    resize();
    if (reduced) draw(0);
  });

  const hero = canvas.closest('.hero');
  if (hero) {
    hero.addEventListener('pointermove', (e) => {
      const rect = canvas.getBoundingClientRect();
      pointerX = e.clientX - rect.left;
      pointerY = e.clientY - rect.top;
    });
    hero.addEventListener('pointerleave', () => {
      pointerX = -999;
      pointerY = -999;
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        visible = entries[0].isIntersecting;
        if (visible && !reduced) requestAnimationFrame(draw);
      }).observe(hero);
    }
  }

  if (reduced) {
    draw(0);
  } else {
    requestAnimationFrame(draw);
  }
}
