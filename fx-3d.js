window.__FX3D_CONFIG__ = { mode: 'torus', heroSelector: '.sf-hero, #hero', primary: '#f59e0b', secondary: '#0b3b36', accent: '#14b8a6', opacity: 0.48, cardSelector: '.sf-card, .module-card, .spec-card, .card, article', fullPageBackdrop: false };
(function () {
  'use strict';
  const cfg = window.__FX3D_CONFIG__ || {
    mode: 'polyhedron',
    heroSelector: '#hero, .hero, header',
    primary: '#d9533f',
    secondary: '#1b4332',
    accent: '#f59e0b',
    opacity: 0.55,
    cardSelector: '.card, [class*="-card"], article',
    fullPageBackdrop: false
  };

  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Inject lightweight 3D & animation CSS
  if (!document.getElementById('fx3d-styles')) {
    const style = document.createElement('style');
    style.id = 'fx3d-styles';
    style.textContent = `
      .fx3d-progress {
        position: fixed; top: 0; left: 0; height: 3px; width: 0%;
        background: linear-gradient(90deg, ${cfg.primary}, ${cfg.accent || cfg.secondary});
        z-index: 9999; pointer-events: none; transition: width 0.08s linear;
      }
      .fx3d-host { position: relative !important; overflow: hidden; }
      .fx3d-host > *:not(.fx3d-canvas) { position: relative; z-index: 2; }
      .fx3d-canvas {
        position: absolute; inset: 0; width: 100%; height: 100%;
        pointer-events: none; z-index: 1; opacity: ${cfg.opacity};
      }
      .fx3d-canvas--fixed {
        position: fixed; inset: 0; width: 100vw; height: 100vh;
        pointer-events: none; z-index: 0; opacity: ${cfg.opacity};
      }
      .fx3d-tilt {
        transform-style: preserve-3d;
        transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.28s ease;
        will-change: transform;
      }
      .fx3d-reveal {
        opacity: 0;
        transform: translateY(26px) scale(0.985);
        transition: opacity 0.65s cubic-bezier(0.22, 1, 0.36, 1), transform 0.65s cubic-bezier(0.22, 1, 0.36, 1);
      }
      .fx3d-reveal.fx3d-visible {
        opacity: 1;
        transform: translateY(0) scale(1);
      }
      @media (prefers-reduced-motion: reduce) {
        .fx3d-reveal { opacity: 1 !important; transform: none !important; transition: none !important; }
        .fx3d-tilt { transform: none !important; transition: none !important; }
      }
    `;
    document.head.appendChild(style);
  }

  function hexToRgba(hex, a) {
    const h = hex.replace('#', '');
    const n = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h, 16);
    return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
  }

  // Scroll Progress Bar
  function initScrollProgress() {
    const bar = document.createElement('div');
    bar.className = 'fx3d-progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);
    const update = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = h > 0 ? Math.min(100, (window.scrollY / h) * 100) + '%' : '0%';
    };
    window.addEventListener('scroll', update, { passive: true });
    update();
  }

  // Staggered Scroll Reveal
  function initReveals() {
    if (reducedMotion || !('IntersectionObserver' in window)) return;
    const targets = document.querySelectorAll('section, ' + cfg.cardSelector);
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('fx3d-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });

    targets.forEach((el, idx) => {
      if (el.closest('header, nav, .fx3d-no-reveal')) return;
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.92) return;
      el.classList.add('fx3d-reveal');
      el.style.transitionDelay = ((idx % 4) * 55) + 'ms';
      io.observe(el);
    });
  }

  // 3D Perspective Card Tilt
  function initCardTilt() {
    if (reducedMotion || window.matchMedia('(pointer: coarse)').matches) return;
    const cards = document.querySelectorAll(cfg.cardSelector);
    cards.forEach((card) => {
      if (card.closest('.fx3d-no-tilt') || card.dataset.fx3dTiltBound) return;
      card.dataset.fx3dTiltBound = '1';
      card.classList.add('fx3d-tilt');
      card.addEventListener('mousemove', (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        const rx = (-y * 8).toFixed(2);
        const ry = (x * 8).toFixed(2);
        card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  // 3D Projection Math Helper
  function rot3D(p, ax, ay, az) {
    let x = p[0], y = p[1], z = p[2];
    const cy = Math.cos(ay), sy = Math.sin(ay);
    let x1 = x * cy - z * sy, z1 = x * sy + z * cy;
    const cx = Math.cos(ax), sx = Math.sin(ax);
    let y2 = y * cx - z1 * sx, z2 = y * sx + z1 * cx;
    const cz = Math.cos(az || 0), sz = Math.sin(az || 0);
    return [x1 * cz - y2 * sz, x1 * sz + y2 * cz, z2];
  }

  function makeIcosahedron() {
    const t = (1 + Math.sqrt(5)) / 2;
    const verts = [
      [-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0],
      [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t],
      [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]
    ].map(([x, y, z]) => {
      const len = Math.hypot(x, y, z);
      return [x / len, y / len, z / len];
    });
    const edges = [];
    for (let i = 0; i < verts.length; i++) {
      for (let j = i + 1; j < verts.length; j++) {
        const d = Math.hypot(verts[i][0] - verts[j][0], verts[i][1] - verts[j][1], verts[i][2] - verts[j][2]);
        if (d < 1.15) edges.push([i, j]);
      }
    }
    return { verts, edges };
  }

  function makeCube() {
    const verts = [];
    for (let x of [-1, 1]) for (let y of [-1, 1]) for (let z of [-1, 1]) verts.push([x * 0.62, y * 0.62, z * 0.62]);
    const edges = [];
    for (let i = 0; i < verts.length; i++) {
      for (let j = i + 1; j < verts.length; j++) {
        const diff = (verts[i][0] !== verts[j][0] ? 1 : 0) + (verts[i][1] !== verts[j][1] ? 1 : 0) + (verts[i][2] !== verts[j][2] ? 1 : 0);
        if (diff === 1) edges.push([i, j]);
      }
    }
    return { verts, edges };
  }

  // Interactive 3D Canvas Scene
  function init3DScene() {
    let host = cfg.fullPageBackdrop ? document.body : document.querySelector(cfg.heroSelector);
    if (!host) return;

    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    if (cfg.fullPageBackdrop) {
      canvas.className = 'fx3d-canvas--fixed';
      document.body.prepend(canvas);
    } else {
      host.classList.add('fx3d-host');
      canvas.className = 'fx3d-canvas';
      host.prepend(canvas);
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = 0, h = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      const r = cfg.fullPageBackdrop ? { width: window.innerWidth, height: window.innerHeight } : host.getBoundingClientRect();
      w = Math.max(300, r.width);
      h = Math.max(260, r.height);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    let mx = 0, my = 0, tmx = 0, tmy = 0;
    window.addEventListener('mousemove', (e) => {
      tmx = (e.clientX / window.innerWidth - 0.5) * 2;
      tmy = (e.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });

    const ico = makeIcosahedron();
    const cube = makeCube();

    // Precompute mode-specific point clouds
    const nodes = [];
    const count = cfg.mode === 'neural' ? 68 : cfg.mode === 'embers' ? 55 : 42;
    for (let i = 0; i < count; i++) {
      if (cfg.mode === 'neural' || cfg.mode === 'globe') {
        const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
        const theta = Math.PI * (1 + Math.sqrt(5)) * i;
        nodes.push([Math.sin(phi) * Math.cos(theta), Math.cos(phi), Math.sin(phi) * Math.sin(theta)]);
      } else {
        nodes.push([(Math.random() - 0.5) * 2.6, (Math.random() - 0.5) * 2.2, (Math.random() - 0.5) * 2.2, Math.random() * 0.6 + 0.4]);
      }
    }

    const torusPts = [];
    if (cfg.mode === 'torus') {
      const uSteps = 22, vSteps = 12;
      for (let i = 0; i < uSteps; i++) {
        const u = (i / uSteps) * Math.PI * 2;
        for (let j = 0; j < vSteps; j++) {
          const v = (j / vSteps) * Math.PI * 2;
          const R = 1.0, r = 0.36;
          torusPts.push([(R + r * Math.cos(v)) * Math.cos(u), r * Math.sin(v), (R + r * Math.cos(v)) * Math.sin(u), i, j]);
        }
      }
    }

    let t = 0;
    function project(pt, cx, cy, scale) {
      const fov = 3.4;
      const z = pt[2] + fov;
      const f = fov / Math.max(0.6, z);
      return [cx + pt[0] * scale * f, cy + pt[1] * scale * f, f, pt[2]];
    }

    function drawMesh(mesh, ax, ay, az, cx, cy, scale, strokeCol, nodeCol, lineW) {
      const pts = mesh.verts.map(v => project(rot3D(v, ax, ay, az), cx, cy, scale));
      ctx.lineWidth = lineW || 1.25;
      mesh.edges.forEach(([a, b]) => {
        const pa = pts[a], pb = pts[b];
        const depth = Math.max(0.2, Math.min(1, (pa[2] + pb[2]) * 0.45));
        ctx.strokeStyle = hexToRgba(strokeCol, depth * 0.78);
        ctx.beginPath();
        ctx.moveTo(pa[0], pa[1]);
        ctx.lineTo(pb[0], pb[1]);
        ctx.stroke();
      });
      pts.forEach(p => {
        ctx.fillStyle = hexToRgba(nodeCol, Math.min(1, p[2] * 0.9));
        ctx.beginPath();
        ctx.arc(p[0], p[1], Math.max(2, p[2] * 3.2), 0, Math.PI * 2);
        ctx.fill();
      });
    }

    function render() {
      if (!document.hidden) {
        t += reducedMotion ? 0.001 : 0.008;
        mx += (tmx - mx) * 0.06;
        my += (tmy - my) * 0.06;
        ctx.clearRect(0, 0, w, h);

        const cx = w * (cfg.fullPageBackdrop ? 0.5 : 0.72);
        const cy = h * 0.5;
        const scale = Math.min(w, h) * 0.34;
        const ax = t * 0.6 + my * 0.45;
        const ay = t * 0.9 + mx * 0.65;

        if (cfg.mode === 'polyhedron') {
          drawMesh(ico, ax, ay, t * 0.25, cx, cy, scale, cfg.primary, cfg.accent, 1.4);
          // Orbital ring
          ctx.strokeStyle = hexToRgba(cfg.secondary, 0.5);
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          for (let i = 0; i <= 48; i++) {
            const a = (i / 48) * Math.PI * 2;
            const p = project(rot3D([Math.cos(a) * 1.42, Math.sin(a) * 0.35, Math.sin(a) * 1.42], ax * 0.5, ay * 0.8, 0.3), cx, cy, scale);
            i === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1]);
          }
          ctx.stroke();
        } else if (cfg.mode === 'vfxstudio') {
          drawMesh(ico, ax * 0.7, ay * 0.9, t * 0.2, cx, cy, scale * 1.15, cfg.primary, cfg.accent, 1.35);
          drawMesh(cube, -ax * 1.2, -ay * 1.1, t * 0.5, cx, cy, scale * 0.95, cfg.secondary, cfg.primary, 1.5);
          nodes.forEach((n, i) => {
            const p = project(rot3D([n[0], n[1], n[2]], ax * 0.3, ay * 0.4, 0), w * 0.5, cy, scale * 1.4);
            ctx.fillStyle = hexToRgba(i % 2 === 0 ? cfg.accent : cfg.secondary, 0.45);
            ctx.beginPath();
            ctx.arc(p[0], p[1], Math.max(1.2, p[2] * 2.4), 0, Math.PI * 2);
            ctx.fill();
          });
        } else if (cfg.mode === 'neural') {
          const pts = nodes.map(n => project(rot3D(n, ax * 0.55, ay * 0.75, 0), cx, cy, scale * 1.08));
          ctx.lineWidth = 0.95;
          for (let i = 0; i < pts.length; i++) {
            for (let j = i + 1; j < pts.length; j++) {
              const dist = Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]);
              if (dist < scale * 0.52) {
                const a = (1 - dist / (scale * 0.52)) * 0.55;
                ctx.strokeStyle = hexToRgba(cfg.primary, a);
                ctx.beginPath();
                ctx.moveTo(pts[i][0], pts[i][1]);
                ctx.lineTo(pts[j][0], pts[j][1]);
                ctx.stroke();
              }
            }
          }
          pts.forEach((p, idx) => {
            ctx.fillStyle = hexToRgba(idx % 5 === 0 ? cfg.accent : cfg.secondary, Math.min(1, p[2] * 0.85));
            ctx.beginPath();
            ctx.arc(p[0], p[1], Math.max(1.6, p[2] * 3.1), 0, Math.PI * 2);
            ctx.fill();
          });
        } else if (cfg.mode === 'globe') {
          // Latitude & Longitude rings
          ctx.lineWidth = 1.0;
          for (let lat = -60; lat <= 60; lat += 30) {
            const rLat = Math.cos((lat * Math.PI) / 180);
            const yLat = Math.sin((lat * Math.PI) / 180);
            ctx.strokeStyle = hexToRgba(cfg.primary, 0.38);
            ctx.beginPath();
            for (let i = 0; i <= 40; i++) {
              const lon = (i / 40) * Math.PI * 2;
              const p = project(rot3D([rLat * Math.cos(lon), yLat, rLat * Math.sin(lon)], 0.35 + my * 0.35, ay * 0.7, 0), cx, cy, scale * 1.05);
              i === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1]);
            }
            ctx.stroke();
          }
          for (let lon = 0; lon < 180; lon += 30) {
            const rad = (lon * Math.PI) / 180;
            ctx.strokeStyle = hexToRgba(cfg.primary, 0.28);
            ctx.beginPath();
            for (let i = 0; i <= 40; i++) {
              const a = (i / 40) * Math.PI * 2;
              const p = project(rot3D([Math.cos(a) * Math.cos(rad), Math.sin(a), Math.cos(a) * Math.sin(rad)], 0.35 + my * 0.35, ay * 0.7, 0), cx, cy, scale * 1.05);
              i === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1]);
            }
            ctx.stroke();
          }
          // Glowing destination beacons
          nodes.slice(0, 14).forEach((n, idx) => {
            const p = project(rot3D(n, 0.35 + my * 0.35, ay * 0.7, 0), cx, cy, scale * 1.05);
            if (p[3] < 0.35) {
              ctx.fillStyle = hexToRgba(idx % 2 === 0 ? cfg.accent : cfg.secondary, 0.9);
              ctx.beginPath();
              ctx.arc(p[0], p[1], Math.max(2.2, p[2] * 3.6), 0, Math.PI * 2);
              ctx.fill();
            }
          });
        } else if (cfg.mode === 'torus') {
          const pts = torusPts.map(pt => project(rot3D(pt, ax * 0.8, ay * 0.75, 0.3), cx, cy, scale * 0.95));
          ctx.lineWidth = 1.05;
          const vSteps = 12;
          for (let idx = 0; idx < pts.length; idx++) {
            const p = pts[idx];
            const nextV = pts[Math.floor(idx / vSteps) * vSteps + ((idx + 1) % vSteps)];
            const nextU = pts[(idx + vSteps) % pts.length];
            const alpha = Math.max(0.14, Math.min(0.75, p[2] * 0.55));
            ctx.strokeStyle = hexToRgba(cfg.primary, alpha);
            ctx.beginPath();
            ctx.moveTo(p[0], p[1]);
            ctx.lineTo(nextV[0], nextV[1]);
            ctx.stroke();
            ctx.strokeStyle = hexToRgba(cfg.accent, alpha * 0.85);
            ctx.beginPath();
            ctx.moveTo(p[0], p[1]);
            ctx.lineTo(nextU[0], nextU[1]);
            ctx.stroke();
          }
        } else if (cfg.mode === 'embers') {
          nodes.forEach((n, i) => {
            n[1] -= 0.004 * n[3];
            if (n[1] < -1.2) { n[1] = 1.2; n[0] = (Math.random() - 0.5) * 2.8; }
            const sway = Math.sin(t * 2 + i) * 0.08;
            const p = project([n[0] + sway + mx * 0.15, n[1] + my * 0.08, n[2]], w * 0.5, h * 0.5, Math.min(w, h) * 0.48);
            const r = Math.max(1.5, p[2] * 4.5 * n[3]);
            const grad = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], r * 3);
            grad.addColorStop(0, hexToRgba(i % 2 === 0 ? cfg.primary : cfg.accent, 0.85));
            grad.addColorStop(1, hexToRgba(cfg.primary, 0));
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(p[0], p[1], r * 3, 0, Math.PI * 2);
            ctx.fill();
          });
        } else if (cfg.mode === 'cybergrid') {
          // 3D perspective floor grid + floating wireframe cubes
          const horizon = h * 0.58;
          ctx.lineWidth = 1;
          for (let i = -8; i <= 8; i++) {
            ctx.strokeStyle = hexToRgba(cfg.primary, 0.22);
            ctx.beginPath();
            ctx.moveTo(w * 0.5 + i * 55 + mx * 30, horizon);
            ctx.lineTo(w * 0.5 + i * 240 + mx * 80, h);
            ctx.stroke();
          }
          const offset = (t * 28) % 36;
          for (let y = horizon + offset; y < h; y += 36) {
            const ratio = (y - horizon) / (h - horizon);
            ctx.strokeStyle = hexToRgba(cfg.primary, ratio * 0.28);
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(w, y);
            ctx.stroke();
          }
          drawMesh(cube, ax * 0.8, ay, 0.2, w * 0.14, h * 0.28, 72, cfg.primary, cfg.primary, 1.2);
          drawMesh(cube, -ax, ay * 0.7, -0.3, w * 0.86, h * 0.3, 66, cfg.secondary, cfg.secondary, 1.2);
        }
      }
      if (!reducedMotion) requestAnimationFrame(render);
    }
    render();
  }

  
  // Floating Back-to-Portfolio Hyperlink (hidden inside iframe previews)
  function boot() {
    initScrollProgress();
    init3DScene();
    initCardTilt();
    initReveals();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();


