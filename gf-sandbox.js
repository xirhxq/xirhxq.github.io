(() => {
  'use strict';

  const canvas = document.getElementById('gf-canvas');
  const curveCanvas = document.getElementById('gf-curve');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const curveCtx = curveCanvas ? curveCanvas.getContext('2d') : null;

  // Paper-authentic maritime scale (meters, coastline strictly at y = 0)
  const WORLD = { xMin: -180, xMax: 2980, yMin: -220, yMax: 2620 };
  const MAX_COAST_SPAN = 2320;
  let BEACON_XS = [];
  let BEACONS = [];
  let BEACON_MAP = new Map();

  const CELL_SIZE = 15;
  const GRID_X0 = 0;
  const GRID_Y0 = 0;
  const NX = 190; // [0, 2850]
  const NY = 172; // [0, 2580]
  const PX_PER_CELL = 3; // Offscreen ImageData resolution: 570 x 516

  const MAX_LINK_M = 850;
  const SAFE_LINK_M = 835;
  const D_SAFE_M = 44;
  const Y_MIN_SEA = 85;
  const H_BERTH = 120;
  const H_CORRIDOR = 190;
  const BERTH_SPACING = 88;
  const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789+-/.';

  const PRESETS = {
    narrow_deep: [[960, 0], [1840, 0], [1800, 1120], [1400, 2240], [1000, 1120]],
    wide_coastal: [[200, 0], [2600, 0], [2520, 900], [1400, 1080], [280, 900]],
    oblique_bay: [[320, 0], [2380, 0], [2540, 960], [1840, 2320], [520, 1340]]
  };

  const I18N = {
    en: {
      READY: 'READY',
      SEARCHING: 'SEARCHING',
      RECONFIGURING: 'RECONFIGURING',
      COMPLETE: 'COMPLETE',
      REACH_LIMIT: 'REACH LIMIT',
      INVALID: 'CHECK FAILED',
      run: 'Run',
      pause: 'Pause',
      resume: 'Resume',
      dragVertex: 'Drag vertex (dbl-click deletes)',
      addVertex: 'Add corner +',
      shoreHint: 'Coastline lock',
      dragUav: 'Drag UAV position',
      uav: 'UAV',
      hops: 'hops',
      auxRef: '3rd Ref',
      diagReach: 'Fixed topology reached its physical offshore envelope; switch Policy to Adaptive to merge and cover the remaining zone.',
      errShore: 'UAV too close to coastline (< 85 m)',
      errCollision: 'UAV collision clearance (< 44 m)',
      errDag: 'Invalid Ladder parent structure detected',
      errRange: 'Link exceeds 850 m ranging limit',
      errCollinear: 'Near-collinear triangulation parents',
      errAndMore: 'more',
      unitsSummary: (u, b) => `${u} ${u === 1 ? 'UNIT' : 'UNITS'} / ${b} ${b === 1 ? 'BAY' : 'BAYS'}`,
      focusBay: (a, b) => `Focus all SUAVs on B${a}-B${b}`
    },
    zh: {
      READY: '就绪',
      SEARCHING: '协同搜索中',
      RECONFIGURING: '拓扑重构中',
      COMPLETE: '搜索完成',
      REACH_LIMIT: '可达上限',
      INVALID: '可行性未通过',
      run: '运行算法',
      pause: '暂停',
      resume: '继续',
      dragVertex: '拖动顶点（双击可删点）',
      addVertex: '点击加点 +',
      shoreHint: '海岸线锁定',
      dragUav: '拖动无人机初始位置',
      uav: '无人机',
      hops: '跳',
      auxRef: '第三参考',
      diagReach: '当前固定构型已触达物理最大离岸包络，切换策略为“自适应重构”即可合并编队覆盖剩余区域。',
      errShore: '无人机过近或越过海岸线 (< 85 m)',
      errCollision: '机间距离小于安全间距 (< 44 m)',
      errDag: 'Ladder 梯队锚定结构异常',
      errRange: '测距依赖边超出 850 m 上限',
      errCollinear: '双父与子机接近共线（定位退化）',
      errAndMore: '项',
      unitsSummary: (u, b) => `${u} 个梯队 / ${b} 个区间`,
      focusBay: (a, b) => `全部集中到 B${a}-B${b}`
    }
  };

  let lang = document.documentElement.lang === 'zh-CN' ? 'zh' : 'en';
  let motionPaused = document.documentElement.classList.contains('motion-paused') ||
    matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');

  const config = {
    preset: 'narrow_deep',
    swarmSize: 6,
    beaconCount: 4,
    counts: [3, 0, 3],
    rangeM: 400,
    fovDeg: 100,
    mode: 'adaptive',
    speed: 3
  };

  function rebuildBeacons(count) {
    const m = clamp(Math.round(count), 2, config.swarmSize + 1);
    const bayCount = m - 1;
    const span = Math.min(650, MAX_COAST_SPAN / bayCount);
    const totalWidth = span * bayCount;
    const startX = 1400 - totalWidth * 0.5;
    BEACON_XS = Array.from({ length: m }, (_, i) => startX + i * span);
    BEACONS = BEACON_XS.map((x, idx) => ({ id: 100 + idx, x, y: 0 }));
    BEACON_MAP = new Map(BEACONS.map((b) => [b.id, b]));
  }
  rebuildBeacons(config.beaconCount);

  let vertices = PRESETS.narrow_deep.map((v) => [...v]);
  const cellValid = new Uint8Array(NX * NY);
  const cellLit = new Uint8Array(NX * NY);
  let validCount = 0;
  let litCount = 0;
  let gridDirty = true;

  // Offscreen high-density micro-grid canvas
  const gridCanvas = document.createElement('canvas');
  gridCanvas.width = NX * PX_PER_CELL;
  gridCanvas.height = NY * PX_PER_CELL;
  const gridCtx = gridCanvas.getContext('2d');
  const gridImgData = gridCtx ? gridCtx.createImageData(gridCanvas.width, gridCanvas.height) : null;

  let cam = { zoom: 1, panX: 0, panY: 0 };
  let state = null;
  let running = false;
  let rafId = 0;
  let lastFrameTime = 0;
  let topoDecryptFrame = 0;

  const DRAFT_STORAGE_KEY = 'sy_gf_sandbox_draft_v2';
  const MAX_UNDO = 25;
  let savedRunStart = null;
  let undoStack = [];
  let pendingDrag = null;

  let scanWave = { active: false, start: 0, duration: 920 };
  let sparks = [];
  let recentFlashes = []; // { cx, cy, birth }

  let pointer = {
    active: false,
    sx: 0,
    sy: 0,
    wx: 0,
    wy: 0,
    hoverVertex: -1,
    hoverEdgeIdx: -1,
    hoverEdgePt: null,
    hoverUav: -1,
    dragKind: null, // 'vertex' | 'uav' | 'pan'
    dragIdx: -1,
    panOrigin: null
  };

  // --- Math & Strict-Convex Geometry Helpers (Option A) ---
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function dist(ax, ay, bx, by) { return Math.hypot(ax - bx, ay - by); }
  function wrapAngle(a) {
    let x = a;
    while (x > Math.PI) x -= Math.PI * 2;
    while (x < -Math.PI) x += Math.PI * 2;
    return x;
  }
  function cross(ax, ay, bx, by, cx, cy) {
    return (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
  }

  function isStrictlyConvexCCW(pts) {
    const n = pts.length;
    if (n < 3) return false;
    let area2 = 0;
    for (let i = 0; i < n; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % n];
      const c = pts[(i + 2) % n];
      const edgeLen = dist(a[0], a[1], b[0], b[1]);
      if (edgeLen < 120) return false;
      const cr = cross(a[0], a[1], b[0], b[1], c[0], c[1]);
      if (cr <= 50 * dist(a[0], a[1], c[0], c[1])) return false;
      area2 += a[0] * b[1] - b[0] * a[1];
    }
    return area2 > 180000;
  }

  function pointInConvexPolygon(px, py, pts) {
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % pts.length];
      if (cross(a[0], a[1], b[0], b[1], px, py) < -1e-4) return false;
    }
    return true;
  }

  function clipPolygonHalfPlane(poly, ax, ay, bx, by, margin = 0) {
    if (!poly.length) return [];
    const len = Math.max(1e-6, dist(ax, ay, bx, by));
    const ux = (bx - ax) / len;
    const uy = (by - ay) / len;
    const signedDist = (p) => ux * (p[1] - ay) - uy * (p[0] - ax) - margin;
    const out = [];
    for (let i = 0; i < poly.length; i++) {
      const cur = poly[i];
      const nxt = poly[(i + 1) % poly.length];
      const dc = signedDist(cur);
      const dn = signedDist(nxt);
      if (dc >= 0) {
        out.push(cur);
        if (dn < 0) {
          const t = dc / (dc - dn);
          out.push([cur[0] + t * (nxt[0] - cur[0]), cur[1] + t * (nxt[1] - cur[1])]);
        }
      } else if (dn >= 0) {
        const t = dc / (dc - dn);
        out.push([cur[0] + t * (nxt[0] - cur[0]), cur[1] + t * (nxt[1] - cur[1])]);
      }
    }
    return out;
  }

  function computeVertexFeasiblePoly(pts, idx) {
    const n = pts.length;
    if (idx < 2 || n < 3) return [];
    let poly = [[120, 240], [2680, 240], [2680, 2460], [120, 2460]];
    const prev = pts[(idx - 1 + n) % n];
    const next = pts[(idx + 1) % n];
    const margin = 80;
    // [prev, idx, next] CCW <=> idx is left of (next -> prev)
    poly = clipPolygonHalfPlane(poly, next[0], next[1], prev[0], prev[1], margin);
    if (n >= 4) {
      const prev2 = pts[(idx - 2 + n) % n];
      const next2 = pts[(idx + 2) % n];
      // [prev2, prev, idx] CCW <=> idx is left of (prev2 -> prev)
      poly = clipPolygonHalfPlane(poly, prev2[0], prev2[1], prev[0], prev[1], margin);
      // [idx, next, next2] CCW <=> idx is left of (next -> next2)
      poly = clipPolygonHalfPlane(poly, next[0], next[1], next2[0], next2[1], margin);
    }
    return poly;
  }

  function projectPointToConvexPoly(px, py, poly) {
    if (!poly.length) return null;
    if (pointInConvexPolygon(px, py, poly)) return [px, py];
    let best = null;
    let bestD2 = Infinity;
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i];
      const b = poly[(i + 1) % poly.length];
      const abx = b[0] - a[0];
      const aby = b[1] - a[1];
      const len2 = abx * abx + aby * aby;
      const t = len2 > 1e-9 ? clamp(((px - a[0]) * abx + (py - a[1]) * aby) / len2, 0, 1) : 0;
      const qx = a[0] + t * abx;
      const qy = a[1] + t * aby;
      const d2 = (px - qx) ** 2 + (py - qy) ** 2;
      if (d2 < bestD2) {
        bestD2 = d2;
        best = [qx, qy];
      }
    }
    return best;
  }

  function clampVertexMove(oldPts, idx, rawX, rawY) {
    const ox = oldPts[idx][0];
    const oy = oldPts[idx][1];
    if (idx === 0 || idx === 1) {
      const tx = idx === 0 ? clamp(rawX, 80, oldPts[1][0] - 320) : clamp(rawX, oldPts[0][0] + 320, 2720);
      const testDirect = oldPts.map((p) => [...p]);
      testDirect[idx] = [tx, 0];
      if (isStrictlyConvexCCW(testDirect)) return [tx, 0];
      let lo = 0, hi = 1, bestX = ox;
      for (let it = 0; it < 16; it++) {
        const mid = (lo + hi) * 0.5;
        const cx = ox + (tx - ox) * mid;
        const cand = oldPts.map((p) => [...p]);
        cand[idx] = [cx, 0];
        if (isStrictlyConvexCCW(cand)) { bestX = cx; lo = mid; }
        else hi = mid;
      }
      return [bestX, 0];
    }

    const fPoly = computeVertexFeasiblePoly(oldPts, idx);
    const proj = projectPointToConvexPoly(rawX, rawY, fPoly);
    if (proj) {
      const test = oldPts.map((p) => [...p]);
      test[idx] = proj;
      if (isStrictlyConvexCCW(test)) return proj;
    }

    const cand = oldPts.map((p) => [...p]);
    let lo = 0, hi = 1, best = [ox, oy];
    for (let it = 0; it < 16; it++) {
      const mid = (lo + hi) * 0.5;
      cand[idx] = [ox + (clamp(rawX, 120, 2680) - ox) * mid, oy + (clamp(rawY, 240, 2460) - oy) * mid];
      if (isStrictlyConvexCCW(cand)) { best = [...cand[idx]]; lo = mid; }
      else hi = mid;
    }
    return best;
  }

  function tryInsertPolygonVertex(edgeIdx) {
    if (vertices.length >= 8 || edgeIdx < 1 || edgeIdx >= vertices.length) return -1;
    const a = vertices[edgeIdx];
    const b = vertices[(edgeIdx + 1) % vertices.length];
    const len = dist(a[0], a[1], b[0], b[1]);
    if (len < 220) return -1;
    // Outward normal for CCW polygon edge a -> b is (b.y - a.y, -(b.x - a.x)) / len
    const nx = (b[1] - a[1]) / len;
    const ny = -(b[0] - a[0]) / len;
    const mx = 0.5 * (a[0] + b[0]);
    const my = 0.5 * (a[1] + b[1]);
    const inserted = [clamp(mx + nx * 90, 140, 2660), clamp(my + ny * 90, 250, 2440)];
    const nextPts = [...vertices.slice(0, edgeIdx + 1), inserted, ...vertices.slice(edgeIdx + 1)];
    const newIdx = edgeIdx + 1;
    const fPoly = computeVertexFeasiblePoly(nextPts, newIdx);
    const proj = projectPointToConvexPoly(inserted[0], inserted[1], fPoly);
    if (proj) nextPts[newIdx] = proj;
    if (!isStrictlyConvexCCW(nextPts)) return -1;
    vertices = nextPts;
    return newIdx;
  }

  function tryDeletePolygonVertex(idx) {
    if (vertices.length <= 3 || idx < 2) return false;
    const nextPts = vertices.filter((_, i) => i !== idx);
    if (!isStrictlyConvexCCW(nextPts)) return false;
    vertices = nextPts;
    return true;
  }

  // --- Route B Smooth-C Ladder Triangulation & Partition Helpers ---
  function makePresetCounts(N, bayCount, key) {
    const out = Array(bayCount).fill(0);
    if (bayCount <= 0) return out;
    if (key === 'deep' || bayCount === 1) {
      out[Math.floor((bayCount - 1) / 2)] = N;
      return out;
    }
    if (key === 'spread') {
      if (N >= bayCount) {
        const base = Math.floor(N / bayCount);
        let rem = N - base * bayCount;
        out.fill(base);
        const mid = Math.floor((bayCount - 1) / 2);
        const order = [mid];
        for (let step = 1; order.length < bayCount; step++) {
          if (mid - step >= 0) order.push(mid - step);
          if (mid + step < bayCount) order.push(mid + step);
        }
        for (let i = 0; i < rem; i++) out[order[i]] += 1;
      } else {
        for (let i = 0; i < N; i++) {
          const idx = N === 1
            ? Math.floor((bayCount - 1) / 2)
            : Math.round((i * (bayCount - 1)) / (N - 1));
          out[idx] += 1;
        }
      }
      return out;
    }
    // 'split': symmetric outer flanks
    const left = Math.ceil(N / 2);
    out[0] = left;
    out[bayCount - 1] += N - left;
    return out;
  }

  function normalizeCounts(raw, N, bayCount) {
    const out = Array.from({ length: bayCount }, (_, i) => {
      const v = Array.isArray(raw) ? Math.floor(Number(raw[i])) : 0;
      return Number.isFinite(v) && v > 0 ? v : 0;
    });
    let sum = out.reduce((s, c) => s + c, 0);
    while (sum > N) {
      let maxIdx = 0;
      for (let i = 1; i < bayCount; i++) if (out[i] > out[maxIdx]) maxIdx = i;
      out[maxIdx] -= 1;
      sum -= 1;
    }
    while (sum < N) {
      let idx = out.findIndex((c) => c > 0);
      if (idx < 0) idx = Math.floor((bayCount - 1) / 2);
      out[idx] += 1;
      sum += 1;
    }
    return out;
  }

  function resizeCountsForBays(prevCounts, nextBayCount) {
    const out = Array(nextBayCount).fill(0);
    for (let i = 0; i < prevCounts.length; i++) {
      out[Math.min(i, nextBayCount - 1)] += prevCounts[i];
    }
    return out;
  }

  function adjustCountsForSize(prevCounts, nextN) {
    const out = [...prevCounts];
    let sum = out.reduce((s, c) => s + c, 0);
    while (sum < nextN) {
      let idx = out.findIndex((c) => c > 0);
      if (idx < 0) idx = Math.floor((out.length - 1) / 2);
      out[idx] += 1;
      sum += 1;
    }
    while (sum > nextN) {
      let maxIdx = 0;
      for (let i = 1; i < out.length; i++) if (out[i] > out[maxIdx]) maxIdx = i;
      out[maxIdx] -= 1;
      sum -= 1;
    }
    return out;
  }

  function formatTopoLabel(counts) {
    if (!Array.isArray(counts) || !counts.length) return '';
    if (counts.length <= 6) return counts.join('-');
    const active = [];
    counts.forEach((c, i) => { if (c > 0) active.push(`B${i + 1}:${c}`); });
    if (active.length <= 4) return active.join(' ');
    return `${active.length}U / ${counts.length}B`;
  }

  function assignUnitsByCounts(counts, prevTri) {
    const R = counts.length;
    const units = Array.from({ length: R }, () => []);
    const used = new Set();
    if (prevTri && prevTri.units) {
      const keepBays = Math.min(R, prevTri.units.length);
      for (let r = 0; r < keepBays; r++) {
        const keep = Math.min(counts[r], prevTri.units[r].length);
        for (let k = 0; k < keep; k++) {
          const nid = prevTri.units[r][k];
          units[r].push(nid);
          used.add(nid);
        }
      }
    }
    const total = counts.reduce((s, c) => s + c, 0);
    const free = [];
    for (let id = 1; id <= total; id++) {
      if (!used.has(id)) free.push(id);
    }
    let ptr = 0;
    for (let r = 0; r < R; r++) {
      while (units[r].length < counts[r]) units[r].push(free[ptr++]);
    }
    return units;
  }

  function isStrictlyAcute(a, b, c) {
    const ab2 = (b.x - a.x) ** 2 + (b.y - a.y) ** 2;
    const bc2 = (c.x - b.x) ** 2 + (c.y - b.y) ** 2;
    const ca2 = (a.x - c.x) ** 2 + (a.y - c.y) ** 2;
    return ab2 + bc2 > ca2 + 1e-4 && bc2 + ca2 > ab2 + 1e-4 && ca2 + ab2 > bc2 + 1e-4;
  }

  function buildTriangulation(counts, unitsInput) {
    const R = counts.length;
    const units = unitsInput || assignUnitsByCounts(counts, null);
    const positions = new Map();
    const parents = new Map();
    const unitOf = new Map();
    const hopOf = new Map();
    const faces = new Map();
    const faceChains = new Map();
    const mobileIds = [];
    const topoOrder = [];

    for (let r = 0; r < R; r++) {
      const list = units[r];
      if (!list.length || r + 1 >= BEACONS.length) continue;
      const x0 = BEACON_XS[r];
      const span = BEACON_XS[r + 1] - x0;
      const scale = span / 400; // 1.625 at 650 m span
      const bLeft = BEACONS[r].id;
      const bRight = BEACONS[r + 1].id;
      const chain = [bLeft, bRight, ...list];
      const rDecay = 0.25;
      const y1 = 225 * scale;
      const rawTop = (225 + 165 * ((list.length - 1) - 0.32 * (1 - Math.pow(rDecay, list.length - 1)) / (1 - rDecay))) * scale;
      const stepFactor = rawTop > 2360 ? (2360 - y1) / Math.max(1, rawTop - y1) : 1;

      for (let j = 1; j <= list.length; j++) {
        const nid = list[j - 1];
        const rj = Math.pow(rDecay, j - 1);
        const alt = j % 2 === 0 ? 1 : -1;
        const dx400 = 200 + alt * 190 * (1 - rj);
        const y400 = 225 + 165 * ((j - 1) - 0.32 * (1 - rj) / (1 - rDecay));
        const yScaled = y1 + (y400 * scale - y1) * stepFactor;
        positions.set(nid, { x: x0 + dx400 * scale, y: yScaled });
        parents.set(nid, [chain[j - 1], chain[j]]);
        unitOf.set(nid, r);
        hopOf.set(nid, j);
        mobileIds.push(nid);
        topoOrder.push(nid);

        const fChain = [];
        for (let k = j; k >= 1; k--) fChain.push([chain[k - 1], chain[k], chain[k + 1]]);
        faces.set(nid, fChain[0]);
        faceChains.set(nid, fChain);
      }
    }
    mobileIds.sort((a, b) => a - b);
    function coord(id) { return BEACON_MAP.get(id) || positions.get(id); }
    return { counts: [...counts], units, positions, parents, unitOf, hopOf, faces, faceChains, mobileIds, topoOrder, coord };
  }

  function computeTopoFromParents(mobileIds, parentMap) {
    const indeg = new Map();
    const children = new Map();
    mobileIds.forEach((id) => { indeg.set(id, 0); children.set(id, []); });
    for (const id of mobileIds) {
      const ps = parentMap.get(id) || [];
      let deg = 0;
      for (const p of ps) {
        if (!BEACON_MAP.has(p) && indeg.has(p)) {
          deg += 1;
          children.get(p).push(id);
        }
      }
      indeg.set(id, deg);
    }
    const queue = [];
    indeg.forEach((d, id) => { if (d === 0) queue.push(id); });
    queue.sort((a, b) => a - b);
    const order = [];
    while (queue.length) {
      const u = queue.shift();
      order.push(u);
      for (const ch of children.get(u)) {
        indeg.set(ch, indeg.get(ch) - 1);
        if (indeg.get(ch) === 0) queue.push(ch);
      }
    }
    return { valid: order.length === mobileIds.length, order, children };
  }

  function circumcenter(a, b, c) {
    const d = 2 * (a.x * (b.y - c.y) + b.x * (c.y - a.y) + c.x * (a.y - b.y));
    if (Math.abs(d) < 1e-6 || !isStrictlyAcute(a, b, c)) {
      return { x: (a.x + b.x + c.x) / 3, y: (a.y + b.y + c.y) / 3 };
    }
    const a2 = a.x * a.x + a.y * a.y;
    const b2 = b.x * b.x + b.y * b.y;
    const c2 = c.x * c.x + c.y * c.y;
    return {
      x: (a2 * (b.y - c.y) + b2 * (c.y - a.y) + c2 * (a.y - b.y)) / d,
      y: (a2 * (c.x - b.x) + b2 * (a.x - c.x) + c2 * (b.x - a.x)) / d
    };
  }

  function closestBeacons(pt) {
    const arr = BEACONS.map((b) => ({ id: b.id, d: dist(pt.x, pt.y, b.x, b.y) })).sort((a, b) => a.d - b.d);
    return { parents: [arr[0].id, arr[1].id], aux: arr[2] ? arr[2].id : null };
  }

  function dualWithdrawalLegs(tri, nid, berthPos) {
    const fChain = tri.faceChains.get(nid);
    let here = { ...tri.positions.get(nid) };
    const legs = [];
    const pushLeg = (end, ps, aux, kind) => {
      if (dist(here.x, here.y, end.x, end.y) > 2) {
        legs.push({ start: { ...here }, end: { ...end }, parents: [...ps], aux, kind });
        here = { ...end };
      }
    };

    if (fChain.length >= 2) {
      const fTop = fChain[0];
      const fNext = fChain[1];
      const auxTop = fNext.find((v) => !fTop.includes(v)) ?? null;
      const topCc = circumcenter(tri.coord(fTop[0]), tri.coord(fTop[1]), tri.coord(fTop[2]));
      pushLeg(topCc, tri.parents.get(nid), auxTop, 'tip');

      for (let i = 0; i + 1 < fChain.length; i++) {
        const curF = fChain[i];
        const nxtF = fChain[i + 1];
        const shared = curF.filter((v) => nxtF.includes(v));
        const aux = nxtF.find((v) => !shared.includes(v)) ?? null;
        let tgt = circumcenter(tri.coord(nxtF[0]), tri.coord(nxtF[1]), tri.coord(nxtF[2]));
        if (i === fChain.length - 2 && tgt.y < H_CORRIDOR && here.y > H_CORRIDOR) {
          const frac = (H_CORRIDOR - here.y) / (tgt.y - here.y);
          tgt = { x: here.x + frac * (tgt.x - here.x), y: H_CORRIDOR };
        }
        pushLeg(tgt, shared.slice(0, 2), aux, 'bisector');
      }
    }

    const rootF = fChain[fChain.length - 1];
    const rootBeacons = rootF.filter((v) => BEACON_MAP.has(v)).sort((a, b) => BEACON_MAP.get(a).x - BEACON_MAP.get(b).x);
    const portX = 0.5 * (BEACON_MAP.get(rootBeacons[0]).x + BEACON_MAP.get(rootBeacons[1]).x);
    pushLeg({ x: portX, y: H_CORRIDOR }, rootBeacons.slice(0, 2), null, 'root');

    const dir = berthPos.x >= portX ? 1 : -1;
    const cuts = BEACON_XS.filter((bx) => (dir > 0 ? bx > portX + 3 && bx < berthPos.x - 3 : bx < portX - 3 && bx > berthPos.x + 3));
    if (dir < 0) cuts.reverse();
    cuts.push(berthPos.x);
    let curX = portX;
    for (const nx of cuts) {
      const midPt = { x: 0.5 * (curX + nx), y: H_CORRIDOR };
      const c = closestBeacons(midPt);
      pushLeg({ x: nx, y: H_CORRIDOR }, c.parents, c.aux, 'coast');
      curX = nx;
    }

    const dockInfo = closestBeacons({ x: berthPos.x, y: 0.5 * (H_CORRIDOR + berthPos.y) });
    pushLeg(berthPos, dockInfo.parents, dockInfo.aux, 'dock');
    return legs;
  }

  function invertLegs(legs) {
    return [...legs].reverse().map((l) => ({
      start: { ...l.end },
      end: { ...l.start },
      parents: [...l.parents],
      aux: l.aux,
      kind: l.kind
    }));
  }

  function computeSharedPrefix(srcTri, dstTri) {
    const prefix = new Set();
    if (!srcTri.canDirectTransfer) return prefix;
    for (const nid of srcTri.topoOrder) {
      if (!dstTri.positions.has(nid)) continue;
      if (srcTri.unitOf.get(nid) !== dstTri.unitOf.get(nid)) continue;
      const sp = srcTri.parents.get(nid);
      const dp = dstTri.parents.get(nid);
      const sameParents = (sp[0] === dp[0] && sp[1] === dp[1]) || (sp[0] === dp[1] && sp[1] === dp[0]);
      if (!sameParents) continue;
      if (sp.every((p) => BEACON_MAP.has(p) || prefix.has(p))) prefix.add(nid);
    }
    return prefix;
  }

  function buildTransferPlan(curPositions, srcTri, dstTri) {
    const prefix = computeSharedPrefix(srcTri, dstTri);
    const movingIds = srcTri.mobileIds.filter((id) => !prefix.has(id));
    if (!movingIds.length) return { prefix, moves: [], srcTri, dstTri };

    const minBx = BEACON_XS[0];
    const maxBx = BEACON_XS[BEACON_XS.length - 1];
    const coastSpan = Math.max(400, maxBx - minBx);
    const spacing = Math.min(BERTH_SPACING, Math.max(52, (coastSpan + 120) / Math.max(1, movingIds.length)));
    const berthCenter = 0.5 * (minBx + maxBx);
    const berthStart = berthCenter - 0.5 * (movingIds.length - 1) * spacing;
    const berthPosMap = new Map();
    const berthParMap = new Map();
    movingIds.forEach((nid, i) => {
      const bp = { x: clamp(berthStart + i * spacing, Math.max(200, minBx - 60), Math.min(2600, maxBx + 60)), y: H_BERTH };
      berthPosMap.set(nid, bp);
      berthParMap.set(nid, closestBeacons(bp));
    });

    const withdrawMoves = [];
    for (let i = srcTri.topoOrder.length - 1; i >= 0; i--) {
      const nid = srcTri.topoOrder[i];
      if (prefix.has(nid)) continue;
      const cur = curPositions.get(nid);
      let legs;
      if (srcTri.faceChains && srcTri.faceChains.has(nid)) {
        legs = dualWithdrawalLegs(srcTri, nid, berthPosMap.get(nid));
        if (legs.length && dist(cur.x, cur.y, legs[0].start.x, legs[0].start.y) > 4) {
          legs.unshift({
            start: { ...cur },
            end: { ...legs[0].start },
            parents: [...srcTri.parents.get(nid)],
            aux: null,
            kind: 'align'
          });
        }
      } else {
        // Direct user-custom DAG withdrawal along coastal corridor to berth
        const c1 = closestBeacons({ x: cur.x, y: H_CORRIDOR });
        const midPt = { x: cur.x, y: H_CORRIDOR };
        const bp = berthPosMap.get(nid);
        legs = [
          { start: { ...cur }, end: midPt, parents: [...srcTri.parents.get(nid)], aux: c1.aux, kind: 'custom_w' },
          { start: midPt, end: { ...bp }, parents: [...berthParMap.get(nid).parents], aux: berthParMap.get(nid).aux, kind: 'dock' }
        ];
      }
      withdrawMoves.push({
        id: nid,
        phase: 'W',
        unit: srcTri.unitOf ? srcTri.unitOf.get(nid) : 1,
        legs,
        legIdx: 0,
        legDist: 0,
        totalMoved: 0,
        status: 'pending',
        berthParents: berthParMap.get(nid)
      });
    }

    const installMoves = [];
    for (const nid of dstTri.topoOrder) {
      if (prefix.has(nid)) continue;
      const legs = invertLegs(dualWithdrawalLegs(dstTri, nid, berthPosMap.get(nid)));
      installMoves.push({
        id: nid,
        phase: 'I',
        unit: dstTri.unitOf.get(nid),
        legs,
        legIdx: 0,
        legDist: 0,
        totalMoved: 0,
        status: 'pending',
        berthParents: berthParMap.get(nid)
      });
    }

    return { prefix, moves: [...withdrawMoves, ...installMoves], srcTri, dstTri };
  }

  // --- Feasibility Check & Auto-Fix / Auto-DAG ---
  function validateFeasibility() {
    if (!state) return { ok: true, issues: [], badNodes: new Set(), badEdges: [], badPairs: [] };
    const { tri, pos, activeParents } = state;
    const issues = [];
    const badNodes = new Set();
    const badEdges = []; // { u, p, distM }
    const badPairs = []; // { u, v, distM }
    const types = new Set();

    // 1. Topology acyclicity check
    const topoCheck = computeTopoFromParents(tri.mobileIds, activeParents);
    if (!topoCheck.valid) {
      types.add('dag');
      const inTopo = new Set(topoCheck.order);
      tri.mobileIds.forEach((id) => { if (!inTopo.has(id)) badNodes.add(id); });
    }

    // 2. Per-node shoreline, 2-parent count, range <= 850 m, collinearity
    for (const nid of tri.mobileIds) {
      const u = pos.get(nid);
      if (!u || u.y < Y_MIN_SEA) {
        types.add('shore');
        badNodes.add(nid);
      }
      const ps = activeParents.get(nid) || [];
      if (ps.length !== 2 || ps[0] === ps[1]) {
        types.add('dag');
        badNodes.add(nid);
        continue;
      }
      const p1 = pos.get(ps[0]) || BEACON_MAP.get(ps[0]);
      const p2 = pos.get(ps[1]) || BEACON_MAP.get(ps[1]);
      if (!p1 || !p2) {
        types.add('dag');
        badNodes.add(nid);
        continue;
      }
      const d1 = dist(u.x, u.y, p1.x, p1.y);
      const d2 = dist(u.x, u.y, p2.x, p2.y);
      if (d1 > MAX_LINK_M) {
        types.add('range');
        badNodes.add(nid);
        badEdges.push({ u: nid, p: ps[0], distM: d1 });
      }
      if (d2 > MAX_LINK_M) {
        types.add('range');
        badNodes.add(nid);
        badEdges.push({ u: nid, p: ps[1], distM: d2 });
      }
      const sinT = Math.abs(cross(u.x, u.y, p1.x, p1.y, p2.x, p2.y)) / Math.max(1, d1 * d2);
      if (sinT < 0.14) {
        types.add('collinear');
        badNodes.add(nid);
      }
    }

    // 3. Pairwise UAV collision spacing >= D_SAFE_M
    for (let i = 0; i < tri.mobileIds.length; i++) {
      for (let j = i + 1; j < tri.mobileIds.length; j++) {
        const aId = tri.mobileIds[i];
        const bId = tri.mobileIds[j];
        const a = pos.get(aId);
        const b = pos.get(bId);
        const d = dist(a.x, a.y, b.x, b.y);
        if (d < D_SAFE_M) {
          types.add('collision');
          badNodes.add(aId);
          badNodes.add(bId);
          badPairs.push({ u: aId, v: bId, distM: d });
        }
      }
    }

    const ok = types.size === 0;
    return { ok, types: [...types], badNodes, badEdges, badPairs };
  }

  function autoFixPositionsPreservingLadder() {
    if (!state) return;
    const ids = state.tri.mobileIds;
    const topoCheck = computeTopoFromParents(ids, state.activeParents);
    const topo = topoCheck.valid ? topoCheck.order : state.tri.topoOrder;
    const safeCap = 785;

    for (let outer = 0; outer < 14; outer++) {
      for (const nid of topo) {
        const ps = state.activeParents.get(nid);
        const p1 = state.pos.get(ps[0]) || BEACON_MAP.get(ps[0]);
        const p2 = state.pos.get(ps[1]) || BEACON_MAP.get(ps[1]);
        const d12 = dist(p1.x, p1.y, p2.x, p2.y);
        if (d12 > safeCap * 1.88) {
          const midX = 0.5 * (p1.x + p2.x);
          const midY = Math.max(120, 0.5 * (p1.y + p2.y));
          if (!BEACON_MAP.has(ps[0])) {
            const c1 = state.pos.get(ps[0]);
            state.pos.set(ps[0], { x: c1.x + (midX - c1.x) * 0.45, y: Math.max(120, c1.y + (midY - c1.y) * 0.45) });
          }
          if (!BEACON_MAP.has(ps[1])) {
            const c2 = state.pos.get(ps[1]);
            state.pos.set(ps[1], { x: c2.x + (midX - c2.x) * 0.45, y: Math.max(120, c2.y + (midY - c2.y) * 0.45) });
          }
        }
      }

      for (const nid of topo) {
        const cur = state.pos.get(nid);
        const ps = state.activeParents.get(nid);
        const p1 = state.pos.get(ps[0]) || BEACON_MAP.get(ps[0]);
        const p2 = state.pos.get(ps[1]) || BEACON_MAP.get(ps[1]);
        const d12 = dist(p1.x, p1.y, p2.x, p2.y);
        let x = clamp(cur.x, 100, 2700);
        let y = clamp(cur.y, 120, 2460);

        for (let iter = 0; iter < 8; iter++) {
          for (const p of [p1, p2]) {
            const d = dist(x, y, p.x, p.y);
            if (d > safeCap) {
              x = p.x + ((x - p.x) / d) * (safeCap - 6);
              y = p.y + ((y - p.y) / d) * (safeCap - 6);
            }
          }
          y = Math.max(120, y);
        }

        const d1 = Math.max(1, dist(x, y, p1.x, p1.y));
        const d2 = Math.max(1, dist(x, y, p2.x, p2.y));
        const sinT = Math.abs(cross(x, y, p1.x, p1.y, p2.x, p2.y)) / (d1 * d2);
        if (d12 <= safeCap * 1.96 && (d1 > safeCap + 4 || d2 > safeCap + 4 || sinT < 0.22 || y < 120)) {
          const midX = 0.5 * (p1.x + p2.x);
          const midY = 0.5 * (p1.y + p2.y);
          const len = Math.max(1, d12);
          let nx = -(p2.y - p1.y) / len;
          let ny = (p2.x - p1.x) / len;
          if (ny < 0) { nx = -nx; ny = -ny; }
          const hMax = Math.sqrt(Math.max(0, safeCap * safeCap - (0.5 * d12) ** 2));
          const offset = clamp(hMax * 0.58, 120, Math.max(120, hMax * 0.85));
          x = clamp(midX + nx * offset, 100, 2700);
          y = Math.max(120, midY + ny * offset);
        }
        state.pos.set(nid, { x, y });
      }
    }

    for (let pass = 0; pass < 4; pass++) {
      for (let i = 0; i < topo.length; i++) {
        for (let j = i + 1; j < topo.length; j++) {
          const a = state.pos.get(topo[i]);
          const b = state.pos.get(topo[j]);
          const d = dist(a.x, a.y, b.x, b.y);
          if (d < D_SAFE_M + 14) {
            const ang = d > 1e-3 ? Math.atan2(b.y - a.y, b.x - a.x) : 0.4;
            const push = (D_SAFE_M + 16 - d) * 0.55;
            const proj = projectToParentConstraints(b.x + Math.cos(ang) * push, Math.max(120, b.y + Math.sin(ang) * push), state.activeParents.get(topo[j]));
            state.pos.set(topo[j], proj);
          }
        }
      }
    }

    recomputeUncertainties();
    const diag = validateFeasibility();
    if (diag.ok) {
      state.violations = null;
      state.phase = 'READY';
      addSpark(1400, 320, '#169CF0', 10);
    } else {
      state.violations = diag;
      state.phase = 'INVALID';
    }
    updateHudDom(true);
    draw();
  }

  // --- Micro-Grid Management (15 m World Lattice) ---
  function rebuildCells(preserveLit = false) {
    validCount = 0;
    if (!preserveLit) litCount = 0;
    else litCount = 0;

    let idx = 0;
    for (let iy = 0; iy < NY; iy++) {
      const cy = GRID_Y0 + (iy + 0.5) * CELL_SIZE;
      for (let ix = 0; ix < NX; ix++) {
        const cx = GRID_X0 + (ix + 0.5) * CELL_SIZE;
        const inside = pointInConvexPolygon(cx, cy, vertices) ? 1 : 0;
        cellValid[idx] = inside;
        if (inside) {
          validCount += 1;
          if (preserveLit && cellLit[idx]) litCount += 1;
          else cellLit[idx] = 0;
        } else {
          cellLit[idx] = 0;
        }
        idx += 1;
      }
    }
    gridDirty = true;
  }

  function refreshOffscreenGrid() {
    if (!gridDirty || !gridCtx || !gridImgData) return;
    gridDirty = false;
    const data = gridImgData.data;
    data.fill(0);
    const W = gridCanvas.width;

    for (let iy = 0; iy < NY; iy++) {
      const rowBase = (NY - 1 - iy) * PX_PER_CELL;
      for (let ix = 0; ix < NX; ix++) {
        const ci = iy * NX + ix;
        if (!cellValid[ci]) continue;
        const lit = cellLit[ci];
        const colBase = ix * PX_PER_CELL;
        // Fill crisp 2x2 interior pixel + subtle 1px hairline seam
        for (let py = 0; py < PX_PER_CELL; py++) {
          const isSeamY = py === PX_PER_CELL - 1;
          for (let px = 0; px < PX_PER_CELL; px++) {
            const isSeam = isSeamY || px === PX_PER_CELL - 1;
            const pIdx = ((rowBase + py) * W + (colBase + px)) * 4;
            if (lit) {
              data[pIdx] = isSeam ? 110 : 22;
              data[pIdx + 1] = isSeam ? 198 : 156;
              data[pIdx + 2] = isSeam ? 255 : 240;
              data[pIdx + 3] = isSeam ? 95 : 108;
            } else {
              data[pIdx] = 148;
              data[pIdx + 1] = 166;
              data[pIdx + 2] = 184;
              data[pIdx + 3] = isSeam ? 42 : 20;
            }
          }
        }
      }
    }
    gridCtx.putImageData(gridImgData, 0, 0);
  }

  // --- Reachability & Anti-Thrashing Adaptive Target Selection ---
  function unitMaxReachY(k) {
    if (k <= 0) return 0;
    const span = BEACON_XS.length >= 2 ? BEACON_XS[1] - BEACON_XS[0] : 650;
    if (k === 1) {
      return Math.min(795, Math.sqrt(Math.max(0, SAFE_LINK_M * SAFE_LINK_M - (0.5 * span) ** 2))) + config.rangeM;
    }
    const scale = Math.max(1.25, span / 400);
    const rj = Math.pow(0.25, k - 1);
    const nomY = (225 + 165 * ((k - 1) - 0.32 * (1 - rj) / 0.75)) * scale;
    const hardMax = Math.min(nomY * 1.15 + 180, 825 + Math.max(0, k - 2) * 320);
    return hardMax + config.rangeM;
  }

  function unitXBand(r, k) {
    if (k <= 0 || r + 1 >= BEACON_XS.length) return [99999, -99999];
    const pad = 260 + Math.min(340, k * 42);
    return [BEACON_XS[r] - pad, BEACON_XS[r + 1] + pad];
  }

  function countReachableUnsearched(counts) {
    let reachable = 0;
    let totalUns = 0;
    let activeCols = 0;
    let unsXSum = 0;
    const R = counts.length;
    for (let r = 0; r < R; r++) if (counts[r] > 0) activeCols++;
    const bands = counts.map((k, r) => ({
      k,
      band: unitXBand(r, k),
      maxY: unitMaxReachY(k)
    }));
    const st = updateCoverageStat() >= 94 ? 1 : 2;
    for (let iy = 0; iy < NY; iy += st) {
      const cy = GRID_Y0 + (iy + 0.5) * CELL_SIZE;
      for (let ix = 0; ix < NX; ix += st) {
        const idx = iy * NX + ix;
        if (!cellValid[idx] || cellLit[idx]) continue;
        totalUns += 1;
        const cx = GRID_X0 + (ix + 0.5) * CELL_SIZE;
        unsXSum += cx;
        for (const b of bands) {
          if (b.k > 0 && cy <= b.maxY && cx >= b.band[0] && cx <= b.band[1]) {
            reachable += 1;
            break;
          }
        }
      }
    }
    const unsearchedCentroidX = totalUns > 0 ? unsXSum / totalUns : 1400;
    return { reachable, totalUns, activeCols, st, unsearchedCentroidX };
  }

  function candidatePartitions(N, R, centroidX) {
    if (R <= 1) return [[N]];
    const out = [];
    for (let r = 0; r < R; r++) {
      const single = Array(R).fill(0);
      single[r] = N;
      out.push(single);
    }
    out.push(makePresetCounts(N, R, 'split'));
    out.push(makePresetCounts(N, R, 'spread'));

    if (R >= 3) {
      const mid = Math.floor((R - 1) / 2);
      const a = Math.floor(N / 3);
      const rem = N - a * 3;
      const triSplit = Array(R).fill(0);
      triSplit[0] += a + (rem > 1 ? 1 : 0);
      triSplit[mid] += a + (rem > 0 ? 1 : 0);
      triSplit[R - 1] += a;
      out.push(triSplit);

      if (N >= 4) {
        const big = Math.ceil(N * 0.65);
        const small = N - big;
        const leftMid = Array(R).fill(0);
        leftMid[0] = big;
        leftMid[mid] += small;
        out.push(leftMid);

        const rightMid = Array(R).fill(0);
        rightMid[mid] = small;
        rightMid[R - 1] += big;
        out.push(rightMid);
      }
    }

    if (N >= 4 && Number.isFinite(centroidX)) {
      let cBay = 0;
      let bestMidDist = Infinity;
      for (let r = 0; r < R; r++) {
        const bx = 0.5 * (BEACON_XS[r] + BEACON_XS[r + 1]);
        if (Math.abs(centroidX - bx) < bestMidDist) { bestMidDist = Math.abs(centroidX - bx); cBay = r; }
      }
      if (cBay > 0) {
        const pairL = Array(R).fill(0);
        pairL[cBay] = Math.ceil(N * 0.65);
        pairL[cBay - 1] = N - pairL[cBay];
        out.push(pairL);
      }
      if (cBay + 1 < R) {
        const pairR = Array(R).fill(0);
        pairR[cBay] = Math.ceil(N * 0.65);
        pairR[cBay + 1] = N - pairR[cBay];
        out.push(pairR);
      }
    }

    const unique = [];
    const seen = new Set();
    for (const c of out) {
      if (c.length !== R || c.reduce((s, v) => s + v, 0) !== N) continue;
      const key = c.join('-');
      if (!seen.has(key)) {
        seen.add(key);
        unique.push(c);
      }
    }
    return unique;
  }

  function chooseAdaptiveTarget(curTri, isStalled = false) {
    const N = curTri.mobileIds.length;
    const R = Math.max(1, BEACON_XS.length - 1);
    if (R <= 1) return null;
    const curCounts = curTri.counts && curTri.counts.length === R ? curTri.counts : config.counts;
    const curKey = curCounts.join('-');
    const curEval = countReachableUnsearched(curCounts);
    if (curEval.totalUns < 1) return null;
    const curRatio = curEval.reachable / curEval.totalUns;
    const covNow = updateCoverageStat();

    // Normalize sweep time in physical seconds so reconfiguration overhead is weighted accurately
    const cellArea = (curEval.st * CELL_SIZE) ** 2;
    const unsearchedArea = curEval.totalUns * cellArea;
    const SWEEP_RATE_PER_COL = 52000;
    const curTimeEst = unsearchedArea / Math.max(1, curEval.activeCols * SWEEP_RATE_PER_COL);

    let best = null;
    let bestScore = -1e9;
    for (const cand of candidatePartitions(N, R, curEval.unsearchedCentroidX)) {
      const candKey = cand.join('-');
      if (candKey === curKey) continue;

      // Prevent ping-ponging back to a recently vacated formation unless physically stalled
      const lastSeen = state?.topoHistory?.get(candKey);
      if (!isStalled && lastSeen !== undefined && state.time - lastSeen < 48) continue;

      const ev = countReachableUnsearched(cand);
      const ratio = ev.reachable / curEval.totalUns;
      if (ev.reachable < curEval.reachable && ratio < 0.96) continue;

      const fakeDst = buildTriangulation(cand, assignUnitsByCounts(cand, curTri.counts ? curTri : null));
      const prefix = computeSharedPrefix(curTri, fakeDst);
      const movers = N - prefix.size;
      const xferSec = 6 + movers * 3.8;
      const candTimeEst = unsearchedArea / Math.max(1, ev.activeCols * SWEEP_RATE_PER_COL) + xferSec;

      const unlocksArea = isStalled
        ? (ev.reachable > curEval.reachable)
        : (
          (curRatio < 0.85 && ratio >= 0.985 && ratio - curRatio >= 0.10 && ev.reachable - curEval.reachable >= 10) ||
          ((curRatio < 0.12 || curEval.reachable <= 25) && ratio - curRatio >= 0.15 && ev.reachable - curEval.reachable >= 12)
        );
      const bigSpeedup = !isStalled && (state?.reconfigCount || 0) === 0 && covNow < 72 && curRatio >= 0.98 &&
        ratio >= 0.99 &&
        ev.activeCols > curEval.activeCols &&
        candTimeEst <= curTimeEst * 0.68 &&
        curTimeEst - candTimeEst >= 16;
      if (!unlocksArea && !bigSpeedup) continue;

      const revisitPenalty = lastSeen !== undefined ? 60 : 0;
      const fullBonus = ratio >= 0.985 ? 250 : 0;
      const score = (ratio - curRatio) * 800 + (curTimeEst - candTimeEst) + fullBonus - revisitPenalty;
      if (score > bestScore) {
        bestScore = score;
        best = fakeDst;
      }
    }
    return best;
  }

  // --- Snapshots, Undo & Local Draft Persistence ---
  function verticesEqual(a, b) {
    if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) {
      if (Math.hypot(a[i][0] - b[i][0], a[i][1] - b[i][1]) >= 0.5) return false;
    }
    return true;
  }

  function cloneSnapshot(snap) {
    return JSON.parse(JSON.stringify(snap));
  }

  function captureFormationSnapshot() {
    if (!state) return null;
    return {
      swarmSize: config.swarmSize,
      beaconCount: config.beaconCount,
      counts: [...config.counts],
      customPositions: Boolean(state.customPositions),
      uavs: state.tri.mobileIds.map((id) => {
        const p = state.pos.get(id) || { x: 1400, y: 300 };
        return [id, p.x, p.y, state.yaw.get(id) ?? Math.PI * 0.5];
      })
    };
  }

  function captureSetupSnapshot(includeMidRunLive = false) {
    const form = (!includeMidRunLive && state?.time > 0 && savedRunStart)
      ? cloneSnapshot(savedRunStart)
      : captureFormationSnapshot();
    return {
      ...(form || {
        swarmSize: config.swarmSize,
        beaconCount: config.beaconCount,
        counts: [...config.counts],
        customPositions: false,
        uavs: []
      }),
      preset: config.preset,
      mode: config.mode,
      speed: config.speed,
      rangeM: config.rangeM,
      fovDeg: config.fovDeg,
      vertices: vertices.map(([x, y]) => [x, y])
    };
  }

  function updateUndoButton() {
    const btn = document.getElementById('gf-undo-btn');
    if (btn) btn.disabled = undoStack.length === 0;
  }

  function pushUndo(explicitSnap = null) {
    if (!state && !explicitSnap) return;
    const snap = explicitSnap ? cloneSnapshot(explicitSnap) : captureSetupSnapshot(true);
    undoStack.push(snap);
    if (undoStack.length > MAX_UNDO) undoStack.shift();
    updateUndoButton();
  }

  function renderBayControls() {
    const grid = document.getElementById('gf-bays-grid');
    const meta = document.getElementById('gf-bays-meta');
    if (!grid) return;
    const displayCounts = (state?.tri?.counts && state.tri.counts.length === config.beaconCount - 1 && (running || state.time > 0))
      ? state.tri.counts
      : config.counts;
    const bayCount = displayCounts.length;
    const activeUnits = displayCounts.filter((c) => c > 0).length;
    if (meta) meta.textContent = I18N[lang].unitsSummary(activeUnits, bayCount);

    const html = displayCounts.map((c, idx) => {
      const a = idx + 1;
      const b = idx + 2;
      const pct = config.swarmSize > 0 ? Math.round((c / config.swarmSize) * 100) : 0;
      const canDec = bayCount > 1 && c > 0;
      const canInc = bayCount > 1 && c < config.swarmSize;
      const focusTitle = I18N[lang].focusBay(a, b);
      return `<div class="bay-card${c > 0 ? ' is-active' : ''}" data-bay="${idx}">
        <div class="bay-row">
          <button type="button" class="bay-label-btn" data-bay-focus="${idx}" title="${focusTitle}">B${a}-B${b}</button>
          <div class="bay-stepper">
            <button type="button" class="bay-btn" data-bay-adj="${idx}" data-delta="-1" aria-label="Remove UAV from B${a}-B${b}"${canDec ? '' : ' disabled'}>−</button>
            <span class="bay-count">${c}</span>
            <button type="button" class="bay-btn" data-bay-adj="${idx}" data-delta="1" aria-label="Add UAV to B${a}-B${b}"${canInc ? '' : ' disabled'}>+</button>
          </div>
        </div>
        <div class="bay-bar"><div class="bay-bar-fill" style="width:${pct}%"></div></div>
      </div>`;
    }).join('');
    grid.innerHTML = html;
  }

  function syncToolbarDom() {
    document.querySelectorAll('[data-gf-preset]').forEach((b) => b.classList.toggle('is-active', b.dataset.gfPreset === config.preset));
    document.querySelectorAll('[data-gf-mode]').forEach((b) => b.classList.toggle('is-active', b.dataset.gfMode === config.mode));
    document.querySelectorAll('[data-gf-speed]').forEach((b) => b.classList.toggle('is-active', Number(b.dataset.gfSpeed) === config.speed));

    const bayCount = config.beaconCount - 1;
    const activeKey = config.counts.join('-');
    document.querySelectorAll('[data-gf-layout]').forEach((b) => {
      const k = b.dataset.gfLayout;
      const matches = makePresetCounts(config.swarmSize, bayCount, k).join('-') === activeKey;
      b.classList.toggle('is-active', matches);
    });

    const suavVal = document.getElementById('gf-suav-val');
    const suavDec = document.getElementById('gf-suav-dec');
    const suavInc = document.getElementById('gf-suav-inc');
    if (suavVal) suavVal.textContent = String(config.swarmSize);
    if (suavDec) suavDec.disabled = config.swarmSize <= 2;
    if (suavInc) suavInc.disabled = config.swarmSize >= 12;

    const baseVal = document.getElementById('gf-base-val');
    const baseDec = document.getElementById('gf-base-dec');
    const baseInc = document.getElementById('gf-base-inc');
    if (baseVal) baseVal.textContent = String(config.beaconCount);
    if (baseDec) baseDec.disabled = config.beaconCount <= 2;
    if (baseInc) baseInc.disabled = config.beaconCount >= config.swarmSize + 1;

    const rangeSlider = document.getElementById('gf-range-slider');
    const rangeOut = document.getElementById('gf-range-val');
    if (rangeSlider) rangeSlider.value = String(config.rangeM);
    if (rangeOut) rangeOut.textContent = `${config.rangeM} m`;
    const fovSlider = document.getElementById('gf-fov-slider');
    const fovOut = document.getElementById('gf-fov-val');
    if (fovSlider) fovSlider.value = String(config.fovDeg);
    if (fovOut) fovOut.textContent = `${config.fovDeg}°`;

    renderBayControls();
    updateUndoButton();
  }

  function restoreFormationSnapshot(formSnap, triggerWave = false) {
    if (!formSnap || typeof formSnap !== 'object') {
      resetSimulation(triggerWave);
      return false;
    }
    running = false;
    recentFlashes = [];

    const rawN = Math.round(Number(formSnap.swarmSize));
    const validSize = Number.isFinite(rawN) ? clamp(rawN, 2, 12) : 6;
    const rawM = Math.round(Number(formSnap.beaconCount));
    const validBeacons = Number.isFinite(rawM) ? clamp(rawM, 2, validSize + 1) : 4;
    config.swarmSize = validSize;
    config.beaconCount = validBeacons;
    rebuildBeacons(config.beaconCount);

    const bayCount = config.beaconCount - 1;
    config.counts = Array.isArray(formSnap.counts) && formSnap.counts.length === bayCount
      ? normalizeCounts(formSnap.counts, config.swarmSize, bayCount)
      : makePresetCounts(config.swarmSize, bayCount, 'split');

    rebuildCells(false);

    const tri = buildTriangulation(config.counts, null);
    const idSet = new Set(tri.mobileIds);

    const uavMap = new Map();
    if (Array.isArray(formSnap.uavs)) {
      for (const entry of formSnap.uavs) {
        if (!Array.isArray(entry) || entry.length < 3) continue;
        const [id, x, y, yawVal] = entry;
        if (idSet.has(id) && Number.isFinite(x) && Number.isFinite(y)) {
          uavMap.set(id, { x: clamp(x, 20, 2780), y: clamp(y, -120, 2500), yaw: Number.isFinite(yawVal) ? yawVal : Math.PI * 0.5 });
        }
      }
    }

    if (formSnap.customPositions && uavMap.size !== tri.mobileIds.length) {
      resetSimulation(triggerWave);
      return false;
    }

    const pos = new Map();
    const yaw = new Map();
    for (const id of tri.mobileIds) {
      if (formSnap.customPositions && uavMap.has(id)) {
        const u = uavMap.get(id);
        pos.set(id, { x: u.x, y: u.y });
        yaw.set(id, u.yaw);
      } else {
        const p = tri.positions.get(id);
        pos.set(id, { ...p });
        yaw.set(id, Math.PI * 0.5);
      }
    }
    const isCustom = Boolean(formSnap.customPositions);
    tri.canDirectTransfer = !isCustom;

    state = {
      time: 0,
      phase: 'READY',
      tri,
      pos,
      yaw,
      activeParents: new Map([...tri.parents.entries()].map(([id, ps]) => [id, [...ps]])),
      activeAux: new Map(),
      sigma: new Map(),
      rEff: new Map(),
      handovers: 0,
      reconfigCount: 0,
      topoHistory: new Map([[config.counts.join('-'), 0]]),
      lastCheckTime: 0,
      cooldownUntil: 6.5,
      lastLitCount: 0,
      lastProgressTime: 0,
      lastProgressCov: 0,
      unitTargets: Array(tri.units.length).fill(null),
      transfer: null,
      customPositions: isCustom,
      violations: null,
      history: [{ t: 0, cov: 0, reconfig: false }]
    };

    recomputeUncertainties();
    const diag = validateFeasibility();
    state.violations = diag.ok ? null : diag;
    state.phase = diag.ok ? 'READY' : 'INVALID';
    if (triggerWave && !motionPaused) scanWave = { active: true, start: performance.now(), duration: 920 };
    syncToolbarDom();
    updateHudDom(true);
    draw();
    return true;
  }

  function applySetupSnapshot(snap, { keepPolicy = false, triggerWave = false } = {}) {
    if (!snap || typeof snap !== 'object') return false;
    if (snap.preset && PRESETS[snap.preset]) config.preset = snap.preset;
    const validVerts = Array.isArray(snap.vertices) &&
      snap.vertices.length >= 3 &&
      snap.vertices.length <= 8 &&
      snap.vertices.every((v) => Array.isArray(v) && v.length >= 2 && Number.isFinite(v[0]) && Number.isFinite(v[1])) &&
      Math.abs(snap.vertices[0][1]) < 0.5 &&
      Math.abs(snap.vertices[1][1]) < 0.5 &&
      isStrictlyConvexCCW(snap.vertices);
    vertices = validVerts
      ? snap.vertices.map((v) => [v[0], v[1]])
      : PRESETS[config.preset].map((v) => [...v]);

    if (!keepPolicy) {
      config.mode = snap.mode === 'fixed' ? 'fixed' : 'adaptive';
      config.speed = [1, 3, 6].includes(Number(snap.speed)) ? Number(snap.speed) : 3;
      config.rangeM = Number.isFinite(Number(snap.rangeM)) ? clamp(Math.round(Number(snap.rangeM) / 25) * 25, 200, 550) : 400;
      config.fovDeg = Number.isFinite(Number(snap.fovDeg)) ? clamp(Math.round(Number(snap.fovDeg) / 10) * 10, 60, 360) : 100;
    }

    return restoreFormationSnapshot(snap, triggerWave);
  }

  function saveDraft() {
    try {
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(captureSetupSnapshot(false)));
    } catch {
      /* Storage may be unavailable in private contexts. */
    }
  }

  function loadDraft() {
    try {
      const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return false;
      const ok = applySetupSnapshot(parsed, { keepPolicy: false, triggerWave: false });
      savedRunStart = ok && parsed.customPositions ? captureFormationSnapshot() : null;
      syncToolbarDom();
      return ok;
    } catch {
      return false;
    }
  }

  // --- Simulation Lifecycle ---
  function resetSimulation(triggerWave = false) {
    running = false;
    recentFlashes = [];
    config.beaconCount = clamp(config.beaconCount, 2, config.swarmSize + 1);
    rebuildBeacons(config.beaconCount);
    config.counts = normalizeCounts(config.counts, config.swarmSize, config.beaconCount - 1);
    rebuildCells(false);

    const tri = buildTriangulation(config.counts, null);
    tri.canDirectTransfer = true;
    const pos = new Map();
    const yaw = new Map();
    tri.positions.forEach((p, id) => {
      pos.set(id, { ...p });
      yaw.set(id, Math.PI * 0.5);
    });

    state = {
      time: 0,
      phase: 'READY',
      tri,
      pos,
      yaw,
      activeParents: new Map([...tri.parents.entries()].map(([id, ps]) => [id, [...ps]])),
      activeAux: new Map(),
      sigma: new Map(),
      rEff: new Map(),
      handovers: 0,
      reconfigCount: 0,
      topoHistory: new Map([[config.counts.join('-'), 0]]),
      lastCheckTime: 0,
      cooldownUntil: 6.5,
      lastLitCount: 0,
      lastProgressTime: 0,
      lastProgressCov: 0,
      unitTargets: Array(tri.units.length).fill(null),
      transfer: null,
      customPositions: false,
      violations: null,
      history: [{ t: 0, cov: 0, reconfig: false }]
    };
    recomputeUncertainties();
    if (triggerWave && !motionPaused) scanWave = { active: true, start: performance.now(), duration: 920 };
    syncToolbarDom();
    updateHudDom(true);
    draw();
  }

  function recomputeUncertainties() {
    if (!state) return;
    const { tri, pos, activeParents, activeAux, sigma, rEff } = state;
    const loops = state.transfer ? 8 : 1;
    const order = loops > 1 ? tri.mobileIds : tri.topoOrder;
    for (let pass = 0; pass < loops; pass++) {
      for (const nid of order) {
        const ps = activeParents.get(nid) || [];
        const aux = activeAux.get(nid);
        const u = pos.get(nid);
        if (!u || ps.length < 2) {
          sigma.set(nid, 28);
          rEff.set(nid, Math.max(140, config.rangeM - 80));
          continue;
        }
        const p1 = pos.get(ps[0]) || BEACON_MAP.get(ps[0]);
        const p2 = pos.get(ps[1]) || BEACON_MAP.get(ps[1]);
        if (!p1 || !p2) continue;

        const d1 = Math.max(10, dist(u.x, u.y, p1.x, p1.y));
        const d2 = Math.max(10, dist(u.x, u.y, p2.x, p2.y));
        const crossMag = Math.abs(cross(u.x, u.y, p1.x, p1.y, p2.x, p2.y));
        let sinT = crossMag / (d1 * d2);
        if (aux && (pos.get(aux) || BEACON_MAP.get(aux))) sinT = Math.max(sinT, 0.72);
        const s1 = BEACON_MAP.has(ps[0]) ? 0 : (sigma.get(ps[0]) || 0);
        const s2 = BEACON_MAP.has(ps[1]) ? 0 : (sigma.get(ps[1]) || 0);
        const noise = 0.45 + 0.0024 * Math.max(d1, d2);
        const val = Math.min(42, Math.hypot(s1, s2) * 0.72 + noise / Math.max(0.24, sinT));
        sigma.set(nid, val);
        rEff.set(nid, Math.max(120, config.rangeM - 2.6 * val));
      }
    }
  }

  function projectToParentConstraints(x, y, ps) {
    let px = clamp(x, 60, 2740);
    let py = clamp(y, Y_MIN_SEA, 2500);
    for (let iter = 0; iter < 8; iter++) {
      for (const pid of ps) {
        const anchor = state.pos.get(pid) || BEACON_MAP.get(pid);
        if (!anchor) continue;
        const dx = px - anchor.x;
        const dy = py - anchor.y;
        const d = Math.hypot(dx, dy);
        if (d > SAFE_LINK_M) {
          px = anchor.x + (dx / d) * SAFE_LINK_M;
          py = anchor.y + (dy / d) * SAFE_LINK_M;
        }
      }
      py = Math.max(Y_MIN_SEA, py);
    }
    return { x: px, y: py };
  }

  // Centralized implicit frontier target selector across 15m grid
  function pickFrontierTarget(filterFn, anchorX, anchorY) {
    const stride = updateCoverageStat() >= 86 ? 1 : 3;
    const find = (st, fn) => {
      let best = null;
      let bestScore = Infinity;
      for (let iy = 0; iy < NY; iy += st) {
        const cy = GRID_Y0 + (iy + 0.5) * CELL_SIZE;
        for (let ix = 0; ix < NX; ix += st) {
          const idx = iy * NX + ix;
          if (!cellValid[idx] || cellLit[idx]) continue;
          const cx = GRID_X0 + (ix + 0.5) * CELL_SIZE;
          if (fn && !fn(cx, cy)) continue;
          const d = dist(anchorX, anchorY, cx, cy);
          const score = d + cy * 0.06;
          if (score < bestScore) {
            bestScore = score;
            best = { cx, cy };
          }
        }
      }
      return best;
    };
    return find(stride, filterFn) || (stride > 1 ? find(1, filterFn) : null);
  }

  function pickClosestUnsearchedNear(ux, uy, maxRad) {
    const ixMin = clamp(Math.floor((ux - maxRad - GRID_X0) / CELL_SIZE), 0, NX - 1);
    const ixMax = clamp(Math.floor((ux + maxRad - GRID_X0) / CELL_SIZE), 0, NX - 1);
    const iyMin = clamp(Math.floor((uy - maxRad - GRID_Y0) / CELL_SIZE), 0, NY - 1);
    const iyMax = clamp(Math.floor((uy + maxRad - GRID_Y0) / CELL_SIZE), 0, NY - 1);
    let best = null;
    let bestD = Infinity;
    for (let iy = iyMin; iy <= iyMax; iy += 1) {
      const cy = GRID_Y0 + (iy + 0.5) * CELL_SIZE;
      for (let ix = ixMin; ix <= ixMax; ix += 1) {
        const idx = iy * NX + ix;
        if (!cellValid[idx] || cellLit[idx]) continue;
        const cx = GRID_X0 + (ix + 0.5) * CELL_SIZE;
        const d = dist(ux, uy, cx, cy);
        if (d <= maxRad && d < bestD) {
          bestD = d;
          best = { cx, cy };
        }
      }
    }
    return best;
  }

  function steerYaw(curYaw, targetYaw, dt, rate = 2.0) {
    const diff = wrapAngle(targetYaw - curYaw);
    const maxStep = rate * dt;
    return wrapAngle(curYaw + clamp(diff, -maxStep, maxStep));
  }

  function startReconfiguration(targetTri) {
    if (!state || !targetTri) return false;
    const srcTri = state.tri;
    const alreadyAligned = srcTri.mobileIds.every((id) => {
      const cur = state.pos.get(id);
      const nom = srcTri.positions.get(id);
      return cur && nom && dist(cur.x, cur.y, nom.x, nom.y) <= 6;
    });
    if (alreadyAligned) {
      srcTri.mobileIds.forEach((id) => state.pos.set(id, { ...srcTri.positions.get(id) }));
      srcTri.canDirectTransfer = true;
      const plan = buildTransferPlan(state.pos, srcTri, targetTri);
      if (!plan.moves.length) return false;
      state.transfer = { stage: 'TRANSFER', homeElapsed: 0, ...plan };
    } else {
      state.transfer = { stage: 'HOMING', homeElapsed: 0, srcTri, dstTri: targetTri, prefix: new Set(), moves: [] };
    }
    state.phase = 'RECONFIGURING';
    state.activeAux.clear();
    renderBayControls();
    triggerTopoDecrypt();
    return true;
  }

  function stepSimulation(dt) {
    if (!state || state.phase === 'COMPLETE' || state.phase === 'REACH_LIMIT' || state.phase === 'INVALID') return;
    state.time += dt;

    // 1. Two-Stage Stationary-Parent Reconfiguration (HOMING -> Pipelined TRANSFER)
    if (state.phase === 'RECONFIGURING' && state.transfer) {
      const tr = state.transfer;
      if (tr.stage === 'HOMING') {
        const homeSpeed = 165;
        tr.homeElapsed = (tr.homeElapsed || 0) + dt;
        let maxErr = 0;
        for (const nid of tr.srcTri.topoOrder) {
          const cur = state.pos.get(nid);
          const nom = tr.srcTri.positions.get(nid);
          const dx = nom.x - cur.x;
          const dy = nom.y - cur.y;
          const rem = Math.hypot(dx, dy);
          if (rem > 1e-3) {
            const step = Math.min(rem, homeSpeed * dt);
            const proj = projectToParentConstraints(cur.x + (dx / rem) * step, cur.y + (dy / rem) * step, tr.srcTri.parents.get(nid) || []);
            state.pos.set(nid, proj);
            const heading = Math.atan2(dy, dx);
            state.yaw.set(nid, steerYaw(state.yaw.get(nid) || heading, heading, dt, 3.4));
            maxErr = Math.max(maxErr, dist(proj.x, proj.y, nom.x, nom.y));
          }
        }
        if (maxErr <= 6 || tr.homeElapsed > 12) {
          tr.srcTri.mobileIds.forEach((id) => state.pos.set(id, { ...tr.srcTri.positions.get(id) }));
          tr.srcTri.canDirectTransfer = true;
          const plan = buildTransferPlan(state.pos, tr.srcTri, tr.dstTri);
          if (plan.moves.length) {
            state.transfer = { stage: 'TRANSFER', homeElapsed: 0, ...plan };
          } else {
            state.topoHistory.set(tr.srcTri.counts.join('-'), state.time);
            state.topoHistory.set(tr.dstTri.counts.join('-'), state.time);
            state.reconfigCount += 1;
            state.tri = tr.dstTri;
            state.tri.canDirectTransfer = true;
            state.transfer = null;
            state.customPositions = false;
            state.activeAux.clear();
            state.activeParents = new Map([...state.tri.parents.entries()].map(([id, ps]) => [id, [...ps]]));
            state.unitTargets = Array(state.tri.units.length).fill(null);
            state.phase = 'SEARCHING';
            state.cooldownUntil = state.time + 16;
            state.lastProgressTime = state.time;
            state.lastProgressCov = updateCoverageStat();
            renderBayControls();
            triggerTopoDecrypt();
          }
        }
      } else {
        const doneSet = new Set();
        tr.moves.forEach((m) => { if (m.status === 'done') doneSet.add(`${m.phase}:${m.id}`); });

        for (let i = 0; i < tr.moves.length; i++) {
          const m = tr.moves[i];
          if (m.status !== 'pending') continue;
          if (m.phase === 'W') {
            const childrenCleared = tr.moves
              .filter((o) => o.phase === 'W' && tr.srcTri.parents.get(o.id)?.includes(m.id))
              .every((o) => {
                if (o.status === 'done') return true;
                if (o.status !== 'active' || o.totalMoved < 95) return false;
                const aps = state.activeParents.get(o.id) || [];
                return !aps.includes(m.id);
              });
            if (!childrenCleared) continue;
            const prevSame = tr.moves.slice(0, i).reverse().find((o) => o.phase === 'W' && o.unit === m.unit);
            if (prevSame && prevSame.status === 'active' && prevSame.totalMoved < 110) continue;
            m.status = 'active';
            m.legIdx = 0;
            m.legDist = 0;
            if (m.legs[0]?.aux) {
              state.handovers += 1;
              const p = state.pos.get(m.id);
              if (p) addSpark(p.x, p.y, '#FBE26A', 7);
            }
          } else {
            const wMove = tr.moves.find((o) => o.phase === 'W' && o.id === m.id);
            if (wMove && wMove.status !== 'done') continue;
            const tgtPs = tr.dstTri.parents.get(m.id);
            const parentsReady = tgtPs.every((pid) => BEACON_MAP.has(pid) || tr.prefix.has(pid) || doneSet.has(`I:${pid}`));
            if (!parentsReady) continue;
            const prevSame = tr.moves.slice(0, i).reverse().find((o) => o.phase === 'I' && o.unit === m.unit);
            if (prevSame && prevSame.status === 'active' && prevSame.totalMoved < 110) continue;
            m.status = 'active';
            m.legIdx = 0;
            m.legDist = 0;
          }
        }

        const xferSpeed = 165;
        for (const m of tr.moves) {
          if (m.status !== 'active') continue;
          let rem = xferSpeed * dt;
          while (rem > 0 && m.legIdx < m.legs.length) {
            const leg = m.legs[m.legIdx];
            const len = Math.max(1e-3, dist(leg.start.x, leg.start.y, leg.end.x, leg.end.y));
            const left = len - m.legDist;
            const heading = Math.atan2(leg.end.y - leg.start.y, leg.end.x - leg.start.x);
            state.yaw.set(m.id, steerYaw(state.yaw.get(m.id) || heading, heading, dt, 3.2));
            if (rem >= left) {
              rem -= left;
              m.legDist = len;
              m.totalMoved += left;
              state.pos.set(m.id, { ...leg.end });
              if (leg.aux && m.legs[m.legIdx + 1] && m.legs[m.legIdx + 1].aux !== leg.aux) {
                state.handovers += 1;
                addSpark(leg.end.x, leg.end.y, '#FBE26A', 6);
              }
              m.legIdx += 1;
              m.legDist = 0;
            } else {
              m.legDist += rem;
              m.totalMoved += rem;
              const frac = m.legDist / len;
              state.pos.set(m.id, {
                x: leg.start.x + (leg.end.x - leg.start.x) * frac,
                y: leg.start.y + (leg.end.y - leg.start.y) * frac
              });
              state.activeParents.set(m.id, [...leg.parents]);
              if (leg.aux) state.activeAux.set(m.id, leg.aux);
              else state.activeAux.delete(m.id);
              rem = 0;
            }
          }
          if (m.legIdx >= m.legs.length) {
            m.status = 'done';
            state.activeAux.delete(m.id);
            if (m.phase === 'W') state.activeParents.set(m.id, [...m.berthParents.parents]);
            else {
              state.activeParents.set(m.id, [...tr.dstTri.parents.get(m.id)]);
              const p = state.pos.get(m.id);
              if (p) addSpark(p.x, p.y, '#169CF0', 8);
            }
          } else {
            const curLeg = m.legs[m.legIdx];
            state.activeParents.set(m.id, [...curLeg.parents]);
            if (curLeg.aux) state.activeAux.set(m.id, curLeg.aux);
            else state.activeAux.delete(m.id);
          }
        }

        if (tr.moves.every((m) => m.status === 'done')) {
          state.topoHistory.set(tr.srcTri.counts.join('-'), state.time);
          state.topoHistory.set(tr.dstTri.counts.join('-'), state.time);
          state.reconfigCount += 1;
          state.tri = tr.dstTri;
          state.tri.canDirectTransfer = true;
          state.transfer = null;
          state.customPositions = false;
          state.activeAux.clear();
          state.activeParents = new Map([...state.tri.parents.entries()].map(([id, ps]) => [id, [...ps]]));
          state.unitTargets = Array(state.tri.units.length).fill(null);
          state.phase = 'SEARCHING';
          state.cooldownUntil = state.time + 16;
          state.lastProgressTime = state.time;
          state.lastProgressCov = updateCoverageStat();
          renderBayControls();
          triggerTopoDecrypt();
        }
      }
    }

    // 2. Implicit Centralized Frontier Sweep & Heading Yaw Control (frozen during RECONFIGURING so stationary parents stay exact)
    const movingNow = new Set();
    if (state.transfer) {
      if (state.transfer.stage === 'HOMING') {
        state.tri.mobileIds.forEach((id) => movingNow.add(id));
      } else {
        state.transfer.moves.forEach((m) => { if (m.status !== 'done') movingNow.add(m.id); });
      }
    }

    const tri = state.tri;
    if (state.phase === 'SEARCHING' && tri.units) {
      for (let r = 0; r < tri.units.length; r++) {
        const list = tri.units[r];
        if (!list.length) continue;
        const tipId = list[list.length - 1];
        const tipPos = state.pos.get(tipId);
        const [xmin, xmax] = unitXBand(r, list.length);
        const maxY = unitMaxReachY(list.length);
        let tgt = pickFrontierTarget(
          (cx, cy) => cx >= xmin - 140 && cx <= xmax + 140 && cy <= maxY + 140,
          tipPos.x, tipPos.y
        );
        if (!tgt) {
          tgt = pickFrontierTarget((cx, cy) => cy <= maxY + 140, tipPos.x, tipPos.y);
        }
        state.unitTargets[r] = tgt;
        if (!tgt) continue;

        let refIdx = list.length - 1;
        let bestRefD = Infinity;
        for (let k = 0; k < list.length; k++) {
          const p = state.pos.get(list[k]);
          const d = dist(p.x, p.y, tgt.cx, tgt.cy);
          if (d < bestRefD) { bestRefD = d; refIdx = k; }
        }
        const refNom = tri.positions.get(list[refIdx]);
        const refW = 0.25 + 0.75 * ((refIdx + 1) / list.length);
        const shiftX = (tgt.cx - refNom.x) / refW;
        const shiftY = (tgt.cy - refNom.y) / refW;

        for (let j = 0; j < list.length; j++) {
          const nid = list[j];
          const cur = state.pos.get(nid);
          const nom = tri.positions.get(nid);
          const w = 0.25 + 0.75 * ((j + 1) / list.length);
          const rawX = nom.x + shiftX * w;
          const rawY = nom.y + shiftY * w;
          const clamped = projectToParentConstraints(rawX, rawY, tri.parents.get(nid));

          const vx = clamp((clamped.x - cur.x) * 1.25, -52, 52);
          const vy = clamp((clamped.y - cur.y) * 1.25, -52, 52);
          const proj = projectToParentConstraints(cur.x + vx * dt, cur.y + vy * dt, tri.parents.get(nid));
          state.pos.set(nid, proj);

          const nearSpot = pickClosestUnsearchedNear(proj.x, proj.y, (state.rEff.get(nid) || config.rangeM) * 1.15);
          let aim = state.yaw.get(nid) || Math.PI * 0.5;
          if (nearSpot) aim = Math.atan2(nearSpot.cy - proj.y, nearSpot.cx - proj.x);
          else if (Math.hypot(vx, vy) > 4) aim = Math.atan2(vy, vx);
          else aim = Math.atan2(tgt.cy - proj.y, tgt.cx - proj.x);
          state.yaw.set(nid, steerYaw(state.yaw.get(nid) || aim, aim, dt, 2.8));
        }
      }

      // Gentle inter-UAV separation followed by strict bottom-up ranging clamp
      const freeIds = tri.mobileIds;
      for (let i = 0; i < freeIds.length; i++) {
        for (let k = i + 1; k < freeIds.length; k++) {
          const a = state.pos.get(freeIds[i]);
          const b = state.pos.get(freeIds[k]);
          const d = dist(a.x, a.y, b.x, b.y);
          if (d > 1e-3 && d < D_SAFE_M + 10) {
            const push = (D_SAFE_M + 10 - d) * 0.5;
            const ux = (b.x - a.x) / d;
            const uy = (b.y - a.y) / d;
            state.pos.set(freeIds[i], projectToParentConstraints(a.x - ux * push, a.y - uy * push, state.activeParents.get(freeIds[i]) || []));
            state.pos.set(freeIds[k], projectToParentConstraints(b.x + ux * push, b.y + uy * push, state.activeParents.get(freeIds[k]) || []));
          }
        }
      }
      for (const nid of tri.topoOrder) {
        const p = state.pos.get(nid);
        state.pos.set(nid, projectToParentConstraints(p.x, p.y, state.activeParents.get(nid) || []));
      }
    }

    recomputeUncertainties();

    // 3. Illuminate 15 m cells inside forward FOV sector of each active UAV
    const halfFov = ((config.fovDeg >= 355 ? 360 : config.fovDeg) * Math.PI) / 360;
    const isOmni = config.fovDeg >= 355;
    const nowMs = performance.now();
    let changedGrid = false;

    for (const nid of tri.mobileIds) {
      if (movingNow.has(nid)) continue;
      const p = state.pos.get(nid);
      const rad = state.rEff.get(nid) || config.rangeM;
      const yw = state.yaw.get(nid) || Math.PI * 0.5;
      const ix0 = clamp(Math.floor((p.x - rad - GRID_X0) / CELL_SIZE), 0, NX - 1);
      const ix1 = clamp(Math.floor((p.x + rad - GRID_X0) / CELL_SIZE), 0, NX - 1);
      const iy0 = clamp(Math.floor((p.y - rad - GRID_Y0) / CELL_SIZE), 0, NY - 1);
      const iy1 = clamp(Math.floor((p.y + rad - GRID_Y0) / CELL_SIZE), 0, NY - 1);

      for (let iy = iy0; iy <= iy1; iy++) {
        const cy = GRID_Y0 + (iy + 0.5) * CELL_SIZE;
        const dy = cy - p.y;
        const rowOff = iy * NX;
        for (let ix = ix0; ix <= ix1; ix++) {
          const idx = rowOff + ix;
          if (!cellValid[idx] || cellLit[idx]) continue;
          const cx = GRID_X0 + (ix + 0.5) * CELL_SIZE;
          const dx = cx - p.x;
          if (dx * dx + dy * dy > rad * rad) continue;
          if (!isOmni && Math.abs(wrapAngle(Math.atan2(dy, dx) - yw)) > halfFov) continue;
          cellLit[idx] = 1;
          litCount += 1;
          changedGrid = true;
          if ((ix + iy) % 2 === 0 && recentFlashes.length < 240) {
            recentFlashes.push({ cx, cy, birth: nowMs });
          }
        }
      }
    }
    if (changedGrid) gridDirty = true;

    // 4. Online adaptive reconfiguration decision
    if (
      config.mode === 'adaptive' &&
      state.phase === 'SEARCHING' &&
      state.time >= state.cooldownUntil &&
      state.time - state.lastCheckTime >= 2.5
    ) {
      state.lastCheckTime = state.time;
      const targetTri = chooseAdaptiveTarget(state.tri, false);
      if (targetTri) startReconfiguration(targetTri);
    }

    const cov = updateCoverageStat();
    if (litCount > (state.lastLitCount || 0)) {
      state.lastLitCount = litCount;
      state.lastProgressCov = cov;
      state.lastProgressTime = state.time;
    }

    const lastHist = state.history[state.history.length - 1];
    if (!lastHist || state.time - lastHist.t >= 1.2) {
      state.history.push({ t: state.time, cov, reconfig: state.phase === 'RECONFIGURING' });
    }

    // 5. Explicit termination: true 100% COMPLETE vs REACH_LIMIT
    const allCovered = validCount > 0 && litCount >= validCount;
    if ((allCovered && state.phase !== 'RECONFIGURING') || state.time >= 260) {
      state.phase = allCovered ? 'COMPLETE' : 'REACH_LIMIT';
      running = false;
      addSpark(1400, 1100, state.phase === 'COMPLETE' ? '#FBE26A' : '#FF5A6E', 12);
      updateHudDom(true);
      return;
    }

    if (state.phase === 'SEARCHING' && state.time - state.lastProgressTime >= 5.5 && state.time > 8) {
      if (config.mode === 'fixed' && !allCovered) {
        state.phase = 'REACH_LIMIT';
        running = false;
        updateHudDom(true);
      } else if (config.mode === 'adaptive' && !allCovered) {
        const targetTri = chooseAdaptiveTarget(state.tri, true);
        if (!targetTri || !startReconfiguration(targetTri)) {
          state.phase = 'REACH_LIMIT';
          running = false;
        }
        updateHudDom(true);
      }
    }
  }

  function updateCoverageStat() {
    if (!validCount) return 0;
    return (litCount / validCount) * 100;
  }

  function addSpark(wx, wy, color, count = 8) {
    if (motionPaused) return;
    sparks.push({ wx, wy, color, count, start: performance.now(), duration: 460 });
  }

  // --- Camera Transform (supports zoom & pan) ---
  function getTransform() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.width / dpr;
    const h = canvas.height / dpr;
    const worldW = WORLD.xMax - WORLD.xMin;
    const worldH = WORLD.yMax - WORLD.yMin;
    const baseScale = Math.min((w - 28) / worldW, (h - 24) / worldH);
    const baseOx = (w - worldW * baseScale) * 0.5 - WORLD.xMin * baseScale;
    const baseOy = h - (h - worldH * baseScale) * 0.5 + WORLD.yMin * baseScale;

    const scale = baseScale * cam.zoom;
    const cx = w * 0.5;
    const cy = h * 0.5;
    const ox = cx + (baseOx - cx) * cam.zoom + cam.panX;
    const oy = cy + (baseOy - cy) * cam.zoom + cam.panY;

    return {
      w, h, scale, ox, oy,
      toSx: (wx) => ox + wx * scale,
      toSy: (wy) => oy - wy * scale,
      toWx: (sx) => (sx - ox) / scale,
      toWy: (sy) => (oy - sy) / scale
    };
  }

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    if (rect.width && rect.height) {
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    if (curveCanvas && curveCtx) {
      const cr = curveCanvas.getBoundingClientRect();
      if (cr.width && cr.height) {
        curveCanvas.width = Math.round(cr.width * dpr);
        curveCanvas.height = Math.round(cr.height * dpr);
        curveCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    }
    draw();
  }

  // --- Canvas Render ---
  function draw(now = performance.now()) {
    if (!state) return;
    const T = getTransform();
    ctx.clearRect(0, 0, T.w, T.h);

    const coastY = T.toSy(0);
    ctx.fillStyle = '#080B0E';
    ctx.fillRect(0, 0, T.w, T.h);

    // Subtle distance arcs centered on coastal midpoint (1400, 0)
    ctx.strokeStyle = 'rgba(212, 237, 255, 0.045)';
    ctx.lineWidth = 1;
    [500, 1000, 1500, 2000, 2500].forEach((r) => {
      ctx.beginPath();
      ctx.arc(T.toSx(1400), coastY, r * T.scale, Math.PI, 0);
      ctx.stroke();
    });

    // Metric background grid every 500 m
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.032)';
    for (let x = 0; x <= 2800; x += 500) {
      const sx = T.toSx(x);
      ctx.beginPath(); ctx.moveTo(sx, 0); ctx.lineTo(sx, coastY); ctx.stroke();
    }
    for (let y = 500; y <= 2500; y += 500) {
      const sy = T.toSy(y);
      ctx.beginPath(); ctx.moveTo(0, sy); ctx.lineTo(T.w, sy); ctx.stroke();
    }

    // Coastal landmass band below y = 0
    ctx.fillStyle = 'rgba(22, 156, 240, 0.055)';
    ctx.fillRect(0, coastY, T.w, Math.max(0, T.h - coastY));
    ctx.strokeStyle = 'rgba(212, 237, 255, 0.13)';
    ctx.beginPath();
    for (let sx = -T.h; sx < T.w + T.h; sx += 18) {
      ctx.moveTo(sx, coastY);
      ctx.lineTo(sx - 24, T.h);
    }
    ctx.stroke();

    ctx.strokeStyle = 'rgba(212, 237, 255, 0.58)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, coastY);
    ctx.lineTo(T.w, coastY);
    ctx.stroke();

    // Fine 15m Offscreen Micro-Grid clipped to convex search polygon
    refreshOffscreenGrid();
    ctx.save();
    ctx.beginPath();
    vertices.forEach((v, idx) => {
      if (idx === 0) ctx.moveTo(T.toSx(v[0]), T.toSy(v[1]));
      else ctx.lineTo(T.toSx(v[0]), T.toSy(v[1]));
    });
    ctx.closePath();
    ctx.clip();

    if (gridCanvas) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(
        gridCanvas,
        T.toSx(GRID_X0),
        T.toSy(GRID_Y0 + NY * CELL_SIZE),
        NX * CELL_SIZE * T.scale,
        NY * CELL_SIZE * T.scale
      );
    }

    // Transient afterglow flashes where FOV cone illuminated micro-cells
    if (!motionPaused && recentFlashes.length) {
      const nextFlashes = [];
      const side = Math.max(2, CELL_SIZE * T.scale * 1.05);
      for (const fl of recentFlashes) {
        const age = (now - fl.birth) / 420;
        if (age >= 1) continue;
        nextFlashes.push(fl);
        ctx.fillStyle = `rgba(212, 237, 255, ${(1 - age) * 0.72})`;
        ctx.fillRect(T.toSx(fl.cx) - side * 0.5, T.toSy(fl.cy) - side * 0.5, side, side);
      }
      recentFlashes = nextFlashes;
    }

    // Radar GridScan sweep wave
    if (scanWave.active && !motionPaused) {
      const wp = (now - scanWave.start) / scanWave.duration;
      if (wp >= 1) scanWave.active = false;
      else {
        const wy = T.toSy(wp * 2550);
        const grad = ctx.createLinearGradient(0, wy - 36, 0, wy + 36);
        grad.addColorStop(0, 'rgba(22, 156, 240, 0)');
        grad.addColorStop(0.5, 'rgba(22, 156, 240, 0.52)');
        grad.addColorStop(1, 'rgba(22, 156, 240, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, wy - 36, T.w, 72);
      }
    }
    ctx.restore();

    // Polygon boundary stroke
    ctx.strokeStyle = state.phase === 'RECONFIGURING'
      ? 'rgba(251, 226, 106, 0.78)'
      : state.phase === 'REACH_LIMIT' ? 'rgba(255, 130, 140, 0.72)' : 'rgba(212, 237, 255, 0.55)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    vertices.forEach((v, i) => {
      if (i === 0) ctx.moveTo(T.toSx(v[0]), T.toSy(v[1]));
      else ctx.lineTo(T.toSx(v[0]), T.toSy(v[1]));
    });
    ctx.closePath();
    ctx.stroke();

    // Highlight coastline edge v0 -> v1
    ctx.strokeStyle = '#169CF0';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(T.toSx(vertices[0][0]), T.toSy(vertices[0][1]));
    ctx.lineTo(T.toSx(vertices[1][0]), T.toSy(vertices[1][1]));
    ctx.stroke();

    // Active vertex drag convex feasible region whisper guide
    if (pointer.dragKind === 'vertex' && pointer.dragIdx >= 2) {
      const fPoly = computeVertexFeasiblePoly(vertices, pointer.dragIdx);
      if (fPoly.length >= 3) {
        ctx.save();
        ctx.strokeStyle = 'rgba(251, 226, 106, 0.35)';
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        fPoly.forEach((fp, fi) => {
          if (fi === 0) ctx.moveTo(T.toSx(fp[0]), T.toSy(fp[1]));
          else ctx.lineTo(T.toSx(fp[0]), T.toSy(fp[1]));
        });
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
      }
    }

    // Reconfiguration planned alignment (HOMING) & bisector spines (TRANSFER)
    if (state.transfer) {
      if (state.transfer.stage === 'HOMING') {
        state.transfer.srcTri.mobileIds.forEach((nid) => {
          const cur = state.pos.get(nid);
          const nom = state.transfer.srcTri.positions.get(nid);
          if (!cur || !nom || dist(cur.x, cur.y, nom.x, nom.y) <= 2) return;
          ctx.save();
          ctx.strokeStyle = 'rgba(251, 226, 106, 0.32)';
          ctx.lineWidth = 1.1;
          ctx.setLineDash([3, 4]);
          ctx.beginPath();
          ctx.moveTo(T.toSx(cur.x), T.toSy(cur.y));
          ctx.lineTo(T.toSx(nom.x), T.toSy(nom.y));
          ctx.stroke();
          ctx.restore();
        });
      } else {
        state.transfer.moves.forEach((m) => {
          if (m.status !== 'active') return;
          ctx.save();
          ctx.strokeStyle = 'rgba(251, 226, 106, 0.36)';
          ctx.lineWidth = 1.2;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          m.legs.forEach((l, li) => {
            if (li === 0) ctx.moveTo(T.toSx(l.start.x), T.toSy(l.start.y));
            ctx.lineTo(T.toSx(l.end.x), T.toSy(l.end.y));
          });
          ctx.stroke();
          ctx.restore();
        });
      }
    }

    // Forward FOV Sensor Cones + Uncertainty Ellipses
    const halfFov = ((config.fovDeg >= 355 ? 360 : config.fovDeg) * Math.PI) / 360;
    const isOmni = config.fovDeg >= 355;

    state.tri.mobileIds.forEach((nid) => {
      const u = state.pos.get(nid);
      if (!u) return;
      const sx = T.toSx(u.x);
      const sy = T.toSy(u.y);
      const radPx = (state.rEff.get(nid) || config.rangeM) * T.scale;
      const yw = state.yaw.get(nid) || Math.PI * 0.5;
      const isBad = state.violations?.badNodes.has(nid);
      const isHovered = pointer.hoverUav === nid;

      {
        const grad = ctx.createRadialGradient(sx, sy, 2, sx, sy, radPx);
        grad.addColorStop(0, isHovered ? 'rgba(22, 156, 240, 0.24)' : 'rgba(22, 156, 240, 0.11)');
        grad.addColorStop(1, 'rgba(22, 156, 240, 0.01)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        if (isOmni) {
          ctx.arc(sx, sy, radPx, 0, Math.PI * 2);
        } else {
          ctx.moveTo(sx, sy);
          ctx.arc(sx, sy, radPx, -yw - halfFov, -yw + halfFov);
          ctx.closePath();
        }
        ctx.fill();

        ctx.strokeStyle = isHovered ? 'rgba(212, 237, 255, 0.52)' : 'rgba(22, 156, 240, 0.26)';
        ctx.lineWidth = isHovered ? 1.2 : 0.8;
        ctx.stroke();
      }

      // Uncertainty ellipse
      const sig = state.sigma.get(nid) || 1;
      const sigPx = clamp((10 + sig * 1.9) * T.scale, 7, 34);
      ctx.strokeStyle = isBad
        ? 'rgba(255, 90, 110, 0.72)'
        : state.activeAux.has(nid) ? 'rgba(251, 226, 106, 0.72)' : 'rgba(212, 237, 255, 0.34)';
      ctx.lineWidth = isBad ? 1.4 : 0.9;
      ctx.beginPath();
      ctx.ellipse(sx, sy, sigPx * 1.15, sigPx * 0.85, -yw, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Ranging Ladder Dependency Edges + Soft-Red Diagnostics
    const badEdgeSet = new Set((state.violations?.badEdges || []).map((e) => `${e.u}:${e.p}`));
    const pulseT = motionPaused ? 0 : (now * 0.0011) % 1;

    state.tri.mobileIds.forEach((nid) => {
      const u = state.pos.get(nid);
      const ps = state.activeParents.get(nid) || [];
      const aux = state.activeAux.get(nid);
      const isHovered = pointer.hoverUav === nid;

      ps.forEach((pid, pIdx) => {
        const p = state.pos.get(pid) || BEACON_MAP.get(pid);
        if (!u || !p) return;
        const ax = T.toSx(p.x), ay = T.toSy(p.y);
        const bx = T.toSx(u.x), by = T.toSy(u.y);
        const isEdgeBad = badEdgeSet.has(`${nid}:${pid}`) || dist(u.x, u.y, p.x, p.y) > MAX_LINK_M;

        if (isEdgeBad) {
          ctx.save();
          ctx.strokeStyle = 'rgba(255, 90, 110, 0.9)';
          ctx.lineWidth = 1.8;
          ctx.setLineDash([5, 4]);
          ctx.beginPath();
          ctx.moveTo(ax, ay);
          ctx.lineTo(bx, by);
          ctx.stroke();
          ctx.restore();

          // Distance tag at midpoint
          const mx = 0.5 * (ax + bx);
          const my = 0.5 * (ay + by);
          const lbl = `${Math.round(dist(u.x, u.y, p.x, p.y))}m`;
          ctx.font = '600 10px "JetBrains Mono", monospace';
          const tw = ctx.measureText(lbl).width + 8;
          ctx.fillStyle = 'rgba(26, 10, 14, 0.9)';
          ctx.fillRect(mx - tw * 0.5, my - 9, tw, 17);
          ctx.strokeStyle = 'rgba(255, 90, 110, 0.75)';
          ctx.strokeRect(mx - tw * 0.5, my - 9, tw, 17);
          ctx.fillStyle = '#FF9AA8';
          ctx.textAlign = 'center';
          ctx.fillText(lbl, mx, my + 3);
        } else {
          ctx.strokeStyle = isHovered
            ? 'rgba(255, 255, 255, 0.94)'
            : aux
              ? 'rgba(22, 156, 240, 0.74)'
              : 'rgba(22, 156, 240, 0.45)';
          ctx.lineWidth = isHovered ? 1.8 : 1.1;
          ctx.beginPath();
          ctx.moveTo(ax, ay);
          ctx.lineTo(bx, by);
          ctx.stroke();

          if (!motionPaused && (running || isHovered || aux)) {
            const frac = (pulseT + (nid * 0.17 + pIdx * 0.5)) % 1;
            ctx.fillStyle = isHovered ? '#FFFFFF' : '#7FD0FF';
            ctx.beginPath();
            ctx.arc(ax + (bx - ax) * frac, ay + (by - ay) * frac, 2, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      });

      if (aux) {
        const ap = state.pos.get(aux) || BEACON_MAP.get(aux);
        if (u && ap) {
          ctx.save();
          ctx.strokeStyle = '#FBE26A';
          ctx.lineWidth = 1.6;
          ctx.setLineDash([5, 4]);
          ctx.beginPath();
          ctx.moveTo(T.toSx(ap.x), T.toSy(ap.y));
          ctx.lineTo(T.toSx(u.x), T.toSy(u.y));
          ctx.stroke();
          ctx.restore();
          ctx.strokeStyle = 'rgba(251, 226, 106, 0.85)';
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.arc(T.toSx(ap.x), T.toSy(ap.y), 12, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    });

    // Collision red rings
    (state.violations?.badPairs || []).forEach((pr) => {
      const a = state.pos.get(pr.u);
      const b = state.pos.get(pr.v);
      if (!a || !b) return;
      ctx.strokeStyle = 'rgba(255, 90, 110, 0.85)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(T.toSx(0.5 * (a.x + b.x)), T.toSy(0.5 * (a.y + b.y)), 18, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Coastal Beacons (bUAVs)
    BEACONS.forEach((b) => {
      const sx = T.toSx(b.x);
      const sy = T.toSy(b.y);
      ctx.fillStyle = '#080B0E';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(sx, sy - 8);
      ctx.lineTo(sx + 8, sy + 6);
      ctx.lineTo(sx - 8, sy + 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = 'rgba(212, 237, 255, 0.72)';
      ctx.font = BEACONS.length >= 10 ? '500 9px "JetBrains Mono", monospace' : '500 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`b${b.id - 99}`, sx, sy + 20);
    });

    // Search UAVs rendered as Directional Heading Chevrons
    const breath = motionPaused ? 0 : (Math.sin(now * 0.006) * 0.5 + 0.5);
    state.tri.mobileIds.forEach((nid) => {
      const u = state.pos.get(nid);
      if (!u) return;
      const sx = T.toSx(u.x);
      const sy = T.toSy(u.y);
      const yw = state.yaw.get(nid) || Math.PI * 0.5;
      const moving = state.activeAux.has(nid) || (state.transfer && state.transfer.moves.some((m) => m.id === nid && m.status === 'active'));
      const isBad = state.violations?.badNodes.has(nid);
      const isHovered = pointer.hoverUav === nid;

      if (isBad) {
        ctx.fillStyle = `rgba(255, 90, 110, ${0.14 + breath * 0.16})`;
        ctx.beginPath();
        ctx.arc(sx, sy, 16 + breath * 4, 0, Math.PI * 2);
        ctx.fill();
      }

      // Aerospace arrow aligned to -yaw (0 rad = right, pi/2 = up/offshore)
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(-yw);
      const s = isHovered ? 1.25 : 1.0;
      ctx.fillStyle = isBad ? '#FF5A6E' : moving ? '#FBE26A' : (isHovered ? '#FFFFFF' : '#169CF0');
      ctx.beginPath();
      ctx.moveTo(8 * s, 0);
      ctx.lineTo(-6 * s, -5.2 * s);
      ctx.lineTo(-3.4 * s, 0);
      ctx.lineTo(-6 * s, 5.2 * s);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#080B0E';
      ctx.lineWidth = 1.3;
      ctx.stroke();
      ctx.restore();
    });

    // Polygon Handles
    vertices.forEach((v, idx) => {
      const sx = T.toSx(v[0]);
      const sy = T.toSy(v[1]);
      const hot = pointer.hoverVertex === idx || (pointer.dragKind === 'vertex' && pointer.dragIdx === idx);
      if (hot) {
        ctx.strokeStyle = idx < 2 ? '#169CF0' : '#FBE26A';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(sx, sy, 13, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = idx < 2 ? '#169CF0' : '#FFFFFF';
      ctx.strokeStyle = '#080B0E';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(sx, sy, hot ? 6.5 : 4.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    // Polygon Add Vertex (+) midpoint cue on offshore edges
    if (pointer.hoverEdgeIdx >= 1 && pointer.hoverEdgePt && vertices.length < 8 && pointer.dragKind === null) {
      const sx = T.toSx(pointer.hoverEdgePt[0]);
      const sy = T.toSy(pointer.hoverEdgePt[1]);
      ctx.fillStyle = 'rgba(8, 11, 14, 0.9)';
      ctx.strokeStyle = '#FBE26A';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(sx, sy, 9.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(sx - 4, sy); ctx.lineTo(sx + 4, sy);
      ctx.moveTo(sx, sy - 4); ctx.lineTo(sx, sy + 4);
      ctx.stroke();
    }

    // ClickSpark bursts
    if (!motionPaused && sparks.length) {
      const nextSparks = [];
      for (const sp of sparks) {
        const p = (now - sp.start) / sp.duration;
        if (p >= 1) continue;
        nextSparks.push(sp);
        const sx = T.toSx(sp.wx);
        const sy = T.toSy(sp.wy);
        ctx.strokeStyle = sp.color;
        ctx.globalAlpha = 1 - p;
        ctx.lineWidth = 1.6;
        for (let k = 0; k < sp.count; k++) {
          const ang = (k / sp.count) * Math.PI * 2 + p * 0.4;
          const r1 = 6 + p * 18;
          const r2 = r1 + 6 * (1 - p * 0.5);
          ctx.beginPath();
          ctx.moveTo(sx + Math.cos(ang) * r1, sy + Math.sin(ang) * r1);
          ctx.lineTo(sx + Math.cos(ang) * r2, sy + Math.sin(ang) * r2);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }
      sparks = nextSparks;
    }

    // Metric Scale Bar (bottom-left)
    const targetPx = 88;
    const rawM = targetPx / Math.max(1e-4, T.scale);
    const niceSteps = [100, 200, 250, 500, 1000];
    const barM = niceSteps.reduce((prev, cur) => (Math.abs(cur - rawM) < Math.abs(prev - rawM) ? cur : prev), 500);
    const barPx = barM * T.scale;
    ctx.strokeStyle = 'rgba(212, 237, 255, 0.72)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(18, T.h - 16);
    ctx.lineTo(18, T.h - 11);
    ctx.lineTo(18 + barPx, T.h - 11);
    ctx.lineTo(18 + barPx, T.h - 16);
    ctx.stroke();
    ctx.fillStyle = 'rgba(212, 237, 255, 0.8)';
    ctx.font = '500 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`${barM} m`, 18, T.h - 20);

    // Crosshair & Hover Readout (Desktop Fine Pointer)
    if (pointer.active && finePointer.matches && !motionPaused) {
      ctx.save();
      ctx.strokeStyle = 'rgba(212, 237, 255, 0.2)';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(pointer.sx, 0); ctx.lineTo(pointer.sx, T.h);
      ctx.moveTo(0, pointer.sy); ctx.lineTo(T.w, pointer.sy);
      ctx.stroke();
      ctx.restore();

      const dict = I18N[lang];
      let tag = `X ${Math.round(pointer.wx)}m  Y ${Math.round(pointer.wy)}m`;
      if (pointer.hoverEdgeIdx >= 1) tag = dict.addVertex;
      else if (pointer.hoverVertex >= 0) tag = pointer.hoverVertex < 2 ? `${dict.shoreHint}  X ${Math.round(vertices[pointer.hoverVertex][0])}m` : dict.dragVertex;
      else if (pointer.hoverUav > 0) {
        const sig = (state.sigma.get(pointer.hoverUav) || 0).toFixed(1);
        const hop = state.tri.hopOf?.get(pointer.hoverUav) || '-';
        tag = !running
          ? `${dict.uav} #${pointer.hoverUav}  σ ${sig}m  ${dict.dragUav}`
          : `${dict.uav} #${pointer.hoverUav}  ${hop} ${dict.hops}  σ ${sig}m`;
        if (state.activeAux.has(pointer.hoverUav)) tag += `  [${dict.auxRef}]`;
      }

      ctx.font = '500 11px "JetBrains Mono", monospace';
      const padX = 8;
      const tw = ctx.measureText(tag).width + padX * 2;
      const bx = clamp(pointer.sx + 14, 8, T.w - tw - 8);
      const by = clamp(pointer.sy - 28, 8, T.h - 26);
      ctx.fillStyle = 'rgba(8, 11, 14, 0.9)';
      ctx.fillRect(bx, by, tw, 20);
      ctx.strokeStyle = pointer.hoverUav > 0 || pointer.hoverVertex >= 0 ? '#169CF0' : 'rgba(212, 237, 255, 0.35)';
      ctx.lineWidth = 1;
      ctx.strokeRect(bx, by, tw, 20);
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'left';
      ctx.fillText(tag, bx + padX, by + 13.5);
    }

    drawCurve();
  }

  function drawCurve() {
    if (!curveCtx || !curveCanvas || !state) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = curveCanvas.width / dpr;
    const h = curveCanvas.height / dpr;
    if (!w || !h) return;
    curveCtx.clearRect(0, 0, w, h);

    curveCtx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
    curveCtx.lineWidth = 1;
    curveCtx.beginPath();
    curveCtx.moveTo(0, h - 1);
    curveCtx.lineTo(w, h - 1);
    curveCtx.stroke();

    const hist = state.history;
    if (hist.length < 2) return;
    const maxT = Math.max(20, hist[hist.length - 1].t);
    for (let i = 1; i < hist.length; i++) {
      const a = hist[i - 1];
      const b = hist[i];
      curveCtx.strokeStyle = b.reconfig ? '#FBE26A' : '#169CF0';
      curveCtx.lineWidth = 2;
      curveCtx.beginPath();
      curveCtx.moveTo((a.t / maxT) * (w - 4) + 2, h - 2 - (a.cov / 100) * (h - 6));
      curveCtx.lineTo((b.t / maxT) * (w - 4) + 2, h - 2 - (b.cov / 100) * (h - 6));
      curveCtx.stroke();
    }
  }

  // --- HUD & Diagnostic Sync ---
  function triggerTopoDecrypt(overrideTarget) {
    const el = document.getElementById('gf-hud-topo');
    if (!el || !state) return;
    const target = overrideTarget || (state.transfer
      ? `${formatTopoLabel(state.tri.counts)} -> ${formatTopoLabel(state.transfer.dstTri.counts)}`
      : formatTopoLabel(state.tri.counts));
    if (topoDecryptFrame) cancelAnimationFrame(topoDecryptFrame);
    if (motionPaused) { el.textContent = target; return; }
    const start = performance.now();
    const chars = [...target];
    function step(now) {
      const p = Math.min(1, (now - start) / 320);
      const locked = Math.floor(p * chars.length);
      el.textContent = chars.map((c, idx) => (idx < locked || c === '-' || c === ' ' || c === '>' || c === ':' || c === '/' || c.charCodeAt(0) > 127 ? c : GLYPHS[Math.floor(Math.random() * 10)])).join('');
      if (p < 1) topoDecryptFrame = requestAnimationFrame(step);
      else el.textContent = target;
    }
    topoDecryptFrame = requestAnimationFrame(step);
  }

  let lastTopoText = '';
  function updateHudDom(force = false) {
    if (!state) return;
    const covEl = document.getElementById('gf-hud-cov');
    const timeEl = document.getElementById('gf-hud-time');
    const topoEl = document.getElementById('gf-hud-topo');
    const sigmaEl = document.getElementById('gf-hud-sigma');
    const handEl = document.getElementById('gf-hud-handovers');
    const statusChip = document.getElementById('gf-status-chip');
    const statusText = document.getElementById('gf-status-text');
    const banner = document.getElementById('gf-diag-banner');
    const bannerText = document.getElementById('gf-diag-text');
    const fixBtn = document.getElementById('gf-autofix-btn');

    const cov = updateCoverageStat();
    let maxSig = 0;
    state.sigma.forEach((v) => { if (v > maxSig) maxSig = v; });

    if (covEl) covEl.textContent = `${cov.toFixed(1)}%`;
    if (timeEl) timeEl.textContent = `${state.time.toFixed(1)} s`;

    const topoStr = state.transfer
      ? `${formatTopoLabel(state.tri.counts)} -> ${formatTopoLabel(state.transfer.dstTri.counts)}`
      : formatTopoLabel(state.tri.counts);
    if (topoEl && (force || topoStr !== lastTopoText)) {
      lastTopoText = topoStr;
      if (force) topoEl.textContent = topoStr;
      else triggerTopoDecrypt(topoStr);
    }

    if (sigmaEl) sigmaEl.textContent = `${maxSig.toFixed(1)} m`;
    if (handEl) handEl.textContent = String(state.handovers);

    if (statusChip && statusText) {
      statusChip.dataset.state = state.phase;
      statusText.textContent = (I18N[lang] && I18N[lang][state.phase]) || state.phase;
    }
    const runWrap = document.getElementById('gf-run-btn');
    if (runWrap) runWrap.dataset.state = state.phase;

    if (banner && bannerText) {
      const dict = I18N[lang];
      if (state.phase === 'INVALID' && state.violations) {
        banner.hidden = false;
        banner.dataset.kind = 'error';
        const labels = {
          shore: dict.errShore,
          collision: dict.errCollision,
          dag: dict.errDag,
          range: dict.errRange,
          collinear: dict.errCollinear
        };
        const firstMsg = labels[state.violations.types[0]] || dict.errRange;
        const extra = state.violations.types.length > 1 ? ` (+${state.violations.types.length - 1} ${dict.errAndMore})` : '';
        bannerText.textContent = `${firstMsg}${extra}`;
        if (fixBtn) fixBtn.hidden = false;
      } else if (state.phase === 'REACH_LIMIT') {
        banner.hidden = false;
        banner.dataset.kind = 'warn';
        bannerText.textContent = dict.diagReach;
        if (fixBtn) fixBtn.hidden = true;
      } else {
        banner.hidden = true;
      }
    }
    updateRunButton();
  }

  function updateRunButton() {
    const label = document.getElementById('gf-run-label');
    if (!label || !state) return;
    const dict = I18N[lang];
    if (running) label.textContent = dict.pause;
    else if (state.phase === 'READY' || state.phase === 'COMPLETE' || state.phase === 'REACH_LIMIT' || state.phase === 'INVALID') label.textContent = dict.run;
    else label.textContent = dict.resume;
  }

  // --- Main Loop ---
  function tick(now) {
    rafId = 0;
    const rawDt = lastFrameTime ? Math.min(0.05, (now - lastFrameTime) / 1000) : 0.016;
    lastFrameTime = now;

    if (running && state && (state.phase === 'SEARCHING' || state.phase === 'RECONFIGURING')) {
      const simDt = rawDt * config.speed;
      const substeps = Math.max(1, Math.ceil(simDt / 0.045));
      for (let s = 0; s < substeps; s++) stepSimulation(simDt / substeps);
      updateHudDom();
    }
    draw(now);
    const needsAnim = running || sparks.length > 0 || recentFlashes.length > 0 || scanWave.active ||
      Boolean(state?.violations) || (!motionPaused && pointer.active && finePointer.matches);
    if (needsAnim) rafId = requestAnimationFrame(tick);
  }

  function ensureAnimLoop() {
    if (!rafId) {
      lastFrameTime = performance.now();
      rafId = requestAnimationFrame(tick);
    }
  }

  // --- Pointer Hit Testing & Interactions ---
  function hitTest(sx, sy) {
    const T = getTransform();
    const wx = T.toWx(sx);
    const wy = T.toWy(sy);

    // Priority 1: polygon midpoint (+) handle
    let hoverEdgeIdx = -1;
    let hoverEdgePt = null;
    if (vertices.length < 8) {
      let minE = 18;
      for (let i = 1; i < vertices.length; i++) {
        const a = vertices[i];
        const b = vertices[(i + 1) % vertices.length];
        const mx = 0.5 * (a[0] + b[0]);
        const my = 0.5 * (a[1] + b[1]);
        const d = dist(sx, sy, T.toSx(mx), T.toSy(my));
        if (d < minE && dist(a[0], a[1], b[0], b[1]) >= 220) {
          minE = d;
          hoverEdgeIdx = i;
          hoverEdgePt = [mx, my];
        }
      }
    }

    // Priority 2: UAVs
    let hoverUav = -1;
    if (state) {
      let minU = 18;
      state.tri.mobileIds.forEach((nid) => {
        const u = state.pos.get(nid);
        if (!u) return;
        const d = dist(sx, sy, T.toSx(u.x), T.toSy(u.y));
        if (d < minU) { minU = d; hoverUav = nid; }
      });
    }

    // Priority 3: Polygon vertices
    let hoverVertex = -1;
    if (hoverUav < 0) {
      let minV = 18;
      vertices.forEach((v, idx) => {
        const d = dist(sx, sy, T.toSx(v[0]), T.toSy(v[1]));
        if (d < minV) { minV = d; hoverVertex = idx; }
      });
    }

    return { wx, wy, hoverVertex, hoverEdgeIdx, hoverEdgePt, hoverUav };
  }

  canvas.addEventListener('pointerdown', (e) => {
    const rect = canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    const hit = hitTest(sx, sy);
    pointer.active = true;
    pointer.sx = sx;
    pointer.sy = sy;
    pointer.wx = hit.wx;
    pointer.wy = hit.wy;
    pointer.hoverVertex = hit.hoverVertex;
    pointer.hoverEdgeIdx = hit.hoverEdgeIdx;
    pointer.hoverEdgePt = hit.hoverEdgePt;
    pointer.hoverUav = hit.hoverUav;

    // Insert edge vertex (+)
    if (hit.hoverEdgeIdx >= 1) {
      const preSnap = captureSetupSnapshot(true);
      const addedIdx = tryInsertPolygonVertex(hit.hoverEdgeIdx);
      if (addedIdx >= 2) {
        pushUndo(preSnap);
        pendingDrag = null;
        pointer.dragKind = 'vertex';
        pointer.dragIdx = addedIdx;
        canvas.setPointerCapture(e.pointerId);
        rebuildCells(state.phase === 'SEARCHING' || state.phase === 'RECONFIGURING');
        saveDraft();
        addSpark(vertices[addedIdx][0], vertices[addedIdx][1], '#FBE26A', 7);
        updateHudDom(true);
        ensureAnimLoop();
      }
      return;
    }

    // Drag polygon vertex
    if (hit.hoverVertex >= 0) {
      pendingDrag = {
        snapshot: captureSetupSnapshot(true),
        kind: 'vertex',
        idx: hit.hoverVertex,
        startX: vertices[hit.hoverVertex][0],
        startY: vertices[hit.hoverVertex][1]
      };
      pointer.dragKind = 'vertex';
      pointer.dragIdx = hit.hoverVertex;
      canvas.setPointerCapture(e.pointerId);
      canvas.style.cursor = 'grabbing';
      addSpark(vertices[hit.hoverVertex][0], vertices[hit.hoverVertex][1], hit.hoverVertex < 2 ? '#169CF0' : '#FBE26A', 6);
      ensureAnimLoop();
      return;
    }

    // Freely drag UAV initial position (pauses cleanly if active)
    if (hit.hoverUav > 0 && state.phase !== 'RECONFIGURING') {
      if (running) { running = false; updateRunButton(); }
      const uPos = state.pos.get(hit.hoverUav);
      pendingDrag = {
        snapshot: captureSetupSnapshot(true),
        kind: 'uav',
        idx: hit.hoverUav,
        startX: uPos.x,
        startY: uPos.y
      };
      pointer.dragKind = 'uav';
      pointer.dragIdx = hit.hoverUav;
      canvas.setPointerCapture(e.pointerId);
      canvas.style.cursor = 'grabbing';
      addSpark(uPos.x, uPos.y, '#169CF0', 6);
      ensureAnimLoop();
      return;
    }

    // Empty ocean: drag-pan camera when zoomed or on empty drag
    pointer.dragKind = 'pan';
    pointer.panOrigin = { sx, sy, panX: cam.panX, panY: cam.panY, moved: false };
    canvas.setPointerCapture(e.pointerId);
  });

  canvas.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    const T = getTransform();
    pointer.active = true;
    pointer.sx = sx;
    pointer.sy = sy;
    pointer.wx = T.toWx(sx);
    pointer.wy = T.toWy(sy);

    if (pointer.dragKind === 'vertex' && pointer.dragIdx >= 0) {
      vertices[pointer.dragIdx] = clampVertexMove(vertices, pointer.dragIdx, pointer.wx, pointer.wy);
      rebuildCells(state.phase === 'SEARCHING' || state.phase === 'RECONFIGURING');
      updateHudDom();
      draw();
      return;
    }

    if (pointer.dragKind === 'uav' && pointer.dragIdx > 0) {
      const nx = clamp(pointer.wx, 20, 2780);
      const ny = clamp(pointer.wy, -120, 2500);
      state.pos.set(pointer.dragIdx, { x: nx, y: ny });
      state.customPositions = true;
      state.tri.canDirectTransfer = false;
      recomputeUncertainties();
      const diag = validateFeasibility();
      state.violations = diag.ok ? null : diag;
      if (state.phase === 'INVALID' && diag.ok) state.phase = 'READY';
      else if (!diag.ok && (state.phase === 'READY' || state.phase === 'INVALID')) state.phase = 'INVALID';
      updateHudDom();
      draw();
      return;
    }

    if (pointer.dragKind === 'pan' && pointer.panOrigin) {
      const dx = sx - pointer.panOrigin.sx;
      const dy = sy - pointer.panOrigin.sy;
      if (Math.hypot(dx, dy) > 4) pointer.panOrigin.moved = true;
      cam.panX = clamp(pointer.panOrigin.panX + dx, -T.w * 0.75, T.w * 0.75);
      cam.panY = clamp(pointer.panOrigin.panY + dy, -T.h * 0.75, T.h * 0.75);
      draw();
      return;
    }

    const hit = hitTest(sx, sy);
    pointer.hoverVertex = hit.hoverVertex;
    pointer.hoverEdgeIdx = hit.hoverEdgeIdx;
    pointer.hoverEdgePt = hit.hoverEdgePt;
    pointer.hoverUav = hit.hoverUav;
    canvas.style.cursor = hit.hoverVertex >= 0 || hit.hoverUav > 0 ? 'grab' : (hit.hoverEdgeIdx >= 1 ? 'copy' : 'crosshair');
    draw();
  });

  const endPointer = (e) => {
    const kind = pointer.dragKind;
    const idx = pointer.dragIdx;
    const panMoved = pointer.panOrigin?.moved;
    pointer.dragKind = null;
    pointer.dragIdx = -1;
    pointer.panOrigin = null;
    try { canvas.releasePointerCapture(e.pointerId); } catch {}
    canvas.style.cursor = 'crosshair';

    if (pendingDrag) {
      let moved = false;
      if (pendingDrag.kind === 'vertex' && pendingDrag.idx >= 0 && vertices[pendingDrag.idx]) {
        moved = dist(pendingDrag.startX, pendingDrag.startY, vertices[pendingDrag.idx][0], vertices[pendingDrag.idx][1]) > 1.5;
      } else if (pendingDrag.kind === 'uav' && pendingDrag.idx > 0 && state?.pos.has(pendingDrag.idx)) {
        const cur = state.pos.get(pendingDrag.idx);
        moved = dist(pendingDrag.startX, pendingDrag.startY, cur.x, cur.y) > 1.5;
      }
      if (moved) {
        pushUndo(pendingDrag.snapshot);
        if (pendingDrag.kind === 'uav' && state?.time === 0) savedRunStart = null;
        saveDraft();
      }
      pendingDrag = null;
    } else if (kind === 'vertex' && idx >= 0) {
      saveDraft();
    }

    if (kind === 'vertex' && idx >= 0) {
      addSpark(vertices[idx][0], vertices[idx][1], '#169CF0', 8);
      if (!motionPaused) scanWave = { active: true, start: performance.now(), duration: 760 };
      ensureAnimLoop();
    } else if (kind === 'pan' && !panMoved && !running) {
      addSpark(pointer.wx, pointer.wy, '#169CF0', 5);
      ensureAnimLoop();
    }
  };
  canvas.addEventListener('pointerup', endPointer);
  canvas.addEventListener('pointercancel', endPointer);
  canvas.addEventListener('pointerleave', () => {
    if (!pointer.dragKind) {
      pointer.active = false;
      pointer.hoverVertex = -1;
      pointer.hoverEdgeIdx = -1;
      pointer.hoverEdgePt = null;
      pointer.hoverUav = -1;
      draw();
    }
  });

  // Double-click or Right-click offshore vertex deletes it cleanly (keeping convex >= 3)
  canvas.addEventListener('dblclick', (e) => {
    const rect = canvas.getBoundingClientRect();
    const hit = hitTest(e.clientX - rect.left, e.clientY - rect.top);
    if (hit.hoverVertex >= 2) {
      const preSnap = captureSetupSnapshot(true);
      if (tryDeletePolygonVertex(hit.hoverVertex)) {
        pushUndo(preSnap);
        rebuildCells(state.phase === 'SEARCHING' || state.phase === 'RECONFIGURING');
        saveDraft();
        addSpark(hit.wx, hit.wy, '#FBE26A', 6);
        updateHudDom(true);
        ensureAnimLoop();
      }
    }
  });

  canvas.addEventListener('contextmenu', (e) => {
    const rect = canvas.getBoundingClientRect();
    const hit = hitTest(e.clientX - rect.left, e.clientY - rect.top);
    if (hit.hoverVertex >= 2) {
      e.preventDefault();
      const preSnap = captureSetupSnapshot(true);
      if (tryDeletePolygonVertex(hit.hoverVertex)) {
        pushUndo(preSnap);
        rebuildCells(state.phase === 'SEARCHING' || state.phase === 'RECONFIGURING');
        saveDraft();
        addSpark(hit.wx, hit.wy, '#FBE26A', 6);
        updateHudDom(true);
        ensureAnimLoop();
      }
    }
  });

  // Ctrl / Meta + wheel cursor-centered zoom (never blocks normal page scroll)
  canvas.addEventListener('wheel', (e) => {
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    const before = getTransform();
    const wx = before.toWx(sx);
    const wy = before.toWy(sy);
    const factor = e.deltaY < 0 ? 1.12 : 0.89;
    cam.zoom = clamp(cam.zoom * factor, 0.65, 3.2);
    const after = getTransform();
    cam.panX += sx - after.toSx(wx);
    cam.panY += sy - after.toSy(wy);
    draw();
  }, { passive: false });

  // --- Controls Binding ---
  function bindChipGroup(selector, key, onChange) {
    const btns = [...document.querySelectorAll(selector)];
    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        btns.forEach((b) => b.classList.toggle('is-active', b === btn));
        onChange(btn.dataset[key]);
      });
    });
  }

  bindChipGroup('[data-gf-preset]', 'gfPreset', (preset) => {
    if (!PRESETS[preset]) return;
    pushUndo();
    config.preset = preset;
    vertices = PRESETS[preset].map((v) => [...v]);
    cam = { zoom: 1, panX: 0, panY: 0 };
    const hasCustom = Boolean(state?.customPositions || (savedRunStart && savedRunStart.customPositions));
    if (hasCustom) {
      if (state.time > 0 && savedRunStart) {
        restoreFormationSnapshot(savedRunStart, true);
      } else {
        running = false;
        recentFlashes = [];
        rebuildCells(false);
        recomputeUncertainties();
        const diag = validateFeasibility();
        state.violations = diag.ok ? null : diag;
        state.phase = diag.ok ? 'READY' : 'INVALID';
        if (!motionPaused) scanWave = { active: true, start: performance.now(), duration: 920 };
        updateHudDom(true);
        draw();
      }
    } else {
      savedRunStart = null;
      resetSimulation(true);
    }
    saveDraft();
    ensureAnimLoop();
  });

  function setSwarmSize(nextN) {
    const clampedN = clamp(Math.round(nextN), 2, 12);
    if (clampedN === config.swarmSize) return;
    pushUndo();
    config.swarmSize = clampedN;
    if (config.beaconCount > clampedN + 1) {
      config.beaconCount = clampedN + 1;
      rebuildBeacons(config.beaconCount);
      config.counts = resizeCountsForBays(config.counts, config.beaconCount - 1);
    }
    config.counts = adjustCountsForSize(config.counts, config.swarmSize);
    savedRunStart = null;
    resetSimulation(false);
    saveDraft();
  }

  function setBeaconCount(nextM) {
    const clampedM = clamp(Math.round(nextM), 2, config.swarmSize + 1);
    if (clampedM === config.beaconCount) return;
    pushUndo();
    config.beaconCount = clampedM;
    rebuildBeacons(config.beaconCount);
    config.counts = resizeCountsForBays(config.counts, config.beaconCount - 1);
    savedRunStart = null;
    resetSimulation(false);
    saveDraft();
  }

  function adjustBayCount(bayIdx, delta) {
    const bayCount = config.beaconCount - 1;
    if (bayCount <= 1 || bayIdx < 0 || bayIdx >= bayCount) return;
    const baseCounts = (state?.tri?.counts && state.tri.counts.length === bayCount && (running || state.time > 0))
      ? [...state.tri.counts]
      : [...config.counts];
    if (delta > 0) {
      if (baseCounts[bayIdx] >= config.swarmSize) return;
      let donor = -1;
      let donorVal = 0;
      let donorDist = Infinity;
      for (let i = 0; i < bayCount; i++) {
        if (i === bayIdx || baseCounts[i] <= 0) continue;
        const d = Math.abs(i - bayIdx);
        if (baseCounts[i] > donorVal || (baseCounts[i] === donorVal && d < donorDist)) {
          donorVal = baseCounts[i];
          donorDist = d;
          donor = i;
        }
      }
      if (donor < 0) return;
      pushUndo();
      baseCounts[donor] -= 1;
      baseCounts[bayIdx] += 1;
    } else {
      if (baseCounts[bayIdx] <= 0) return;
      let recipient = -1;
      let minDist = Infinity;
      for (let i = 0; i < bayCount; i++) {
        if (i === bayIdx || baseCounts[i] <= 0) continue;
        const d = Math.abs(i - bayIdx);
        if (d < minDist) { minDist = d; recipient = i; }
      }
      if (recipient < 0) recipient = bayIdx + 1 < bayCount ? bayIdx + 1 : bayIdx - 1;
      pushUndo();
      baseCounts[bayIdx] -= 1;
      baseCounts[recipient] += 1;
    }
    config.counts = baseCounts;
    savedRunStart = null;
    resetSimulation(false);
    saveDraft();
  }

  function focusBay(bayIdx) {
    const bayCount = config.beaconCount - 1;
    if (bayIdx < 0 || bayIdx >= bayCount) return;
    const cur = (state?.tri?.counts && (running || state.time > 0)) ? state.tri.counts : config.counts;
    if (cur[bayIdx] === config.swarmSize && !state?.customPositions && state.time === 0) return;
    pushUndo();
    config.counts = Array.from({ length: bayCount }, (_, i) => (i === bayIdx ? config.swarmSize : 0));
    savedRunStart = null;
    resetSimulation(false);
    saveDraft();
  }

  document.getElementById('gf-suav-dec')?.addEventListener('click', () => setSwarmSize(config.swarmSize - 1));
  document.getElementById('gf-suav-inc')?.addEventListener('click', () => setSwarmSize(config.swarmSize + 1));
  document.getElementById('gf-base-dec')?.addEventListener('click', () => setBeaconCount(config.beaconCount - 1));
  document.getElementById('gf-base-inc')?.addEventListener('click', () => setBeaconCount(config.beaconCount + 1));

  document.querySelectorAll('[data-gf-layout]').forEach((btn) => {
    btn.addEventListener('click', () => {
      pushUndo();
      const key = btn.dataset.gfLayout || 'split';
      config.counts = makePresetCounts(config.swarmSize, config.beaconCount - 1, key);
      savedRunStart = null;
      resetSimulation(false);
      saveDraft();
    });
  });

  document.getElementById('gf-bays-grid')?.addEventListener('click', (e) => {
    const adjBtn = e.target.closest('[data-bay-adj]');
    if (adjBtn) {
      adjustBayCount(Number(adjBtn.dataset.bayAdj), Number(adjBtn.dataset.delta));
      return;
    }
    const focusBtn = e.target.closest('[data-bay-focus]');
    if (focusBtn) {
      focusBay(Number(focusBtn.dataset.bayFocus));
    }
  });

  bindChipGroup('[data-gf-mode]', 'gfMode', (val) => {
    config.mode = val === 'fixed' ? 'fixed' : 'adaptive';
    if (running && state) {
      if (state.phase === 'REACH_LIMIT') state.phase = 'SEARCHING';
    } else if (state?.phase === 'REACH_LIMIT' && config.mode === 'adaptive') {
      state.phase = 'SEARCHING';
      running = true;
      ensureAnimLoop();
    }
    saveDraft();
    updateHudDom(true);
    draw();
  });

  bindChipGroup('[data-gf-speed]', 'gfSpeed', (val) => {
    config.speed = Number(val) || 3;
    saveDraft();
  });

  const rangeSlider = document.getElementById('gf-range-slider');
  const rangeOut = document.getElementById('gf-range-val');
  rangeSlider?.addEventListener('input', () => {
    config.rangeM = Number(rangeSlider.value) || 400;
    if (rangeOut) rangeOut.textContent = `${config.rangeM} m`;
    recomputeUncertainties();
    saveDraft();
    draw();
  });

  const fovSlider = document.getElementById('gf-fov-slider');
  const fovOut = document.getElementById('gf-fov-val');
  fovSlider?.addEventListener('input', () => {
    config.fovDeg = Number(fovSlider.value) || 100;
    if (fovOut) fovOut.textContent = `${config.fovDeg}°`;
    saveDraft();
    draw();
  });

  document.getElementById('gf-autofix-btn')?.addEventListener('click', () => {
    pushUndo();
    autoFixPositionsPreservingLadder();
    if (state.time === 0) savedRunStart = null;
    saveDraft();
    ensureAnimLoop();
  });

  document.getElementById('gf-zoom-in')?.addEventListener('click', () => {
    cam.zoom = clamp(cam.zoom * 1.25, 0.65, 3.2);
    draw();
  });
  document.getElementById('gf-zoom-out')?.addEventListener('click', () => {
    cam.zoom = clamp(cam.zoom / 1.25, 0.65, 3.2);
    draw();
  });
  document.getElementById('gf-zoom-fit')?.addEventListener('click', () => {
    cam = { zoom: 1, panX: 0, panY: 0 };
    draw();
  });

  document.getElementById('gf-run-btn')?.addEventListener('click', () => {
    if (state.phase === 'COMPLETE' || state.phase === 'REACH_LIMIT') {
      if (savedRunStart) restoreFormationSnapshot(savedRunStart, false);
      else resetSimulation(false);
    }
    if (!running) {
      const diag = validateFeasibility();
      if (!diag.ok) {
        state.violations = diag;
        state.phase = 'INVALID';
        running = false;
        updateHudDom(true);
        ensureAnimLoop();
        return;
      }
      if (state.time === 0) {
        savedRunStart = captureFormationSnapshot();
        saveDraft();
      }
      state.violations = null;
      running = true;
      if (state.phase === 'READY' || state.phase === 'INVALID') {
        state.phase = 'SEARCHING';
        state.lastProgressTime = state.time;
        state.lastProgressCov = updateCoverageStat();
        if (!motionPaused) scanWave = { active: true, start: performance.now(), duration: 920 };
        addSpark(1400, 140, '#169CF0', 10);
      }
    } else {
      running = false;
    }
    updateHudDom(true);
    ensureAnimLoop();
  });

  function performUndo() {
    if (!undoStack.length) return;
    const snap = undoStack.pop();
    applySetupSnapshot(snap, { keepPolicy: true, triggerWave: false });
    savedRunStart = snap.customPositions ? captureFormationSnapshot() : null;
    saveDraft();
    ensureAnimLoop();
  }

  document.getElementById('gf-undo-btn')?.addEventListener('click', performUndo);

  window.addEventListener('keydown', (e) => {
    if (!(e.metaKey || e.ctrlKey) || e.shiftKey || e.altKey || e.key.toLowerCase() !== 'z') return;
    if (!undoStack.length) return;
    if (document.querySelector('dialog[open]')) return;
    const active = document.activeElement;
    if (active && (
      active.tagName === 'TEXTAREA' ||
      active.tagName === 'SELECT' ||
      active.isContentEditable ||
      (active.tagName === 'INPUT' && active.type !== 'range')
    )) return;
    e.preventDefault();
    performUndo();
  });

  document.getElementById('gf-reset-btn')?.addEventListener('click', () => {
    if (state.time > 0) {
      if (savedRunStart) restoreFormationSnapshot(savedRunStart, true);
      else resetSimulation(true);
    } else {
      const isCustomized = state.customPositions || !verticesEqual(vertices, PRESETS[config.preset]);
      if (isCustomized) pushUndo();
      savedRunStart = null;
      vertices = PRESETS[config.preset].map((v) => [...v]);
      cam = { zoom: 1, panX: 0, panY: 0 };
      resetSimulation(true);
      saveDraft();
    }
    ensureAnimLoop();
  });

  window.addEventListener('sy:language', (e) => {
    lang = e.detail?.language === 'zh' ? 'zh' : 'en';
    renderBayControls();
    updateHudDom(true);
    draw();
  });

  window.addEventListener('sy:motion', (e) => {
    motionPaused = Boolean(e.detail?.paused) || matchMedia('(prefers-reduced-motion: reduce)').matches;
    draw();
  });

  window.addEventListener('resize', resizeCanvas, { passive: true });

  // Initialize cleanly (restore saved draft if available)
  resetSimulation(false);
  loadDraft();
  syncToolbarDom();
  resizeCanvas();
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries, obs) => {
      if (entries[0].isIntersecting) {
        if (!motionPaused) scanWave = { active: true, start: performance.now(), duration: 960 };
        ensureAnimLoop();
        obs.disconnect();
      }
    }, { threshold: 0.15 }).observe(canvas);
  }
})();
