(() => {
  'use strict';

  const canvas = document.getElementById('gf-canvas');
  const curveCanvas = document.getElementById('gf-curve');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const curveCtx = curveCanvas ? curveCanvas.getContext('2d') : null;

  const BEACON_XS = [0, 400, 800, 1200];
  const BEACONS = BEACON_XS.map((x, idx) => ({ id: 100 + idx, x, y: 0 }));
  const BEACON_MAP = new Map(BEACONS.map((b) => [b.id, b]));
  const CELL_SIZE = 44;
  const H_BERTH = 95;
  const H_CORRIDOR = 140;
  const BERTH_SPACING = 56;
  const MAX_LINK_M = 800;
  const NOMINAL_SENSOR_M = 195;
  const WORLD = { xMin: -120, xMax: 1320, yMin: -115, yMax: 1640 };
  const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789+-/.';

  const PRESETS = {
    narrow_deep: [
      [330, 0], [870, 0], [840, 680], [600, 1480], [360, 680]
    ],
    wide_coastal: [
      [20, 0], [1180, 0], [1160, 620], [600, 740], [40, 620]
    ],
    oblique_bay: [
      [80, 0], [980, 0], [1160, 640], [840, 1380], [170, 850]
    ]
  };

  const I18N = {
    en: {
      READY: 'READY',
      SEARCHING: 'SEARCHING',
      RECONFIGURING: 'RECONFIGURING',
      COMPLETE: 'COMPLETE',
      run: 'Run',
      pause: 'Pause',
      resume: 'Resume',
      dragHint: 'Drag vertex',
      shoreHint: 'Coastline lock',
      beacon: 'Beacon',
      uav: 'UAV',
      hops: 'hops',
      auxRef: '3rd Ref'
    },
    zh: {
      READY: '就绪',
      SEARCHING: '协同搜索中',
      RECONFIGURING: '拓扑重构中',
      COMPLETE: '搜索完成',
      run: '运行算法',
      pause: '暂停',
      resume: '继续',
      dragHint: '拖动顶点',
      shoreHint: '海岸锚定',
      beacon: '信标机',
      uav: '搜索机',
      hops: '跳',
      auxRef: '第三参考'
    }
  };

  let lang = document.documentElement.lang === 'zh-CN' ? 'zh' : 'en';
  let motionPaused = document.documentElement.classList.contains('motion-paused') ||
    matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');

  const config = {
    preset: 'narrow_deep',
    swarmSize: 6,
    formationKey: 'split',
    startOffset: 0,
    mode: 'adaptive',
    speed: 3
  };

  let vertices = PRESETS.narrow_deep.map((v) => [...v]);
  let cells = [];
  let state = null;
  let running = false;
  let rafId = 0;
  let lastFrameTime = 0;
  let simClockOffset = 0;

  // Visual overlays: GridScan wave, ClickSpark bursts, Crosshair pointer, decrypt
  let scanWave = { active: false, start: 0, duration: 900 };
  let sparks = [];
  let pointer = { active: false, sx: 0, sy: 0, wx: 0, wy: 0, hoverVertex: -1, hoverUav: -1, dragVertex: -1 };
  let topoDecryptFrame = 0;

  // --- Geometry & Convexity helpers ---
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function dist(ax, ay, bx, by) { return Math.hypot(ax - bx, ay - by); }
  function cross(ax, ay, bx, by, cx, cy) { return (bx - ax) * (cy - ay) - (by - ay) * (cx - ax); }

  function isStrictlyConvexCCW(pts) {
    const n = pts.length;
    if (n < 3) return false;
    let area2 = 0;
    for (let i = 0; i < n; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % n];
      const c = pts[(i + 2) % n];
      if (dist(a[0], a[1], b[0], b[1]) < 160) return false;
      if (cross(a[0], a[1], b[0], b[1], c[0], c[1]) <= 22000) return false;
      area2 += a[0] * b[1] - b[0] * a[1];
    }
    return area2 > 260000;
  }

  function pointInConvexPolygon(px, py, pts) {
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % pts.length];
      if (cross(a[0], a[1], b[0], b[1], px, py) < -1e-4) return false;
    }
    return true;
  }

  function clampVertexMove(oldPts, idx, rawX, rawY) {
    const cand = oldPts.map((p) => [...p]);
    let tx = rawX;
    let ty = rawY;
    if (idx === 0) {
      ty = 0;
      tx = clamp(tx, 0, oldPts[1][0] - 280);
    } else if (idx === 1) {
      ty = 0;
      tx = clamp(tx, oldPts[0][0] + 280, 1200);
    } else {
      tx = clamp(tx, 20, 1180);
      ty = clamp(ty, 210, 1520);
    }
    cand[idx] = [tx, ty];
    if (isStrictlyConvexCCW(cand)) return cand[idx];

    // Binary search along segment + slide along x/y axes for smooth CAD feel
    const ox = oldPts[idx][0];
    const oy = oldPts[idx][1];
    const trySlide = (ax, ay) => {
      const test = oldPts.map((p) => [...p]);
      test[idx] = [ax, ay];
      return isStrictlyConvexCCW(test);
    };
    if (idx >= 2 && trySlide(tx, oy)) return [tx, oy];
    if (idx >= 2 && trySlide(ox, ty)) return [ox, ty];

    let lo = 0;
    let hi = 1;
    let best = [ox, oy];
    for (let it = 0; it < 16; it++) {
      const mid = (lo + hi) * 0.5;
      const mx = ox + (tx - ox) * mid;
      const my = idx < 2 ? 0 : oy + (ty - oy) * mid;
      if (trySlide(mx, my)) {
        best = [mx, my];
        lo = mid;
      } else {
        hi = mid;
      }
    }
    return best;
  }

  // --- Route B Smooth-C Triangulation & Topological Planner ---
  function getPartitionCounts(swarmSize, key) {
    if (key === 'deep') return [0, swarmSize, 0];
    if (key === 'balanced') {
      const a = Math.floor(swarmSize / 3);
      const rem = swarmSize - a * 3;
      return [a + (rem > 1 ? 1 : 0), a + (rem > 0 ? 1 : 0), a];
    }
    const left = Math.ceil(swarmSize / 2);
    return [left, 0, swarmSize - left];
  }

  function assignUnitsByCounts(counts, prevTri) {
    // Maximize shared stationary prefix per interval relative to prevTri
    const units = [[], [], []];
    const used = new Set();
    if (prevTri && prevTri.units) {
      for (let r = 0; r < 3; r++) {
        const keep = Math.min(counts[r], prevTri.units[r].length);
        for (let k = 0; k < keep; k++) {
          const nid = prevTri.units[r][k];
          units[r].push(nid);
          used.add(nid);
        }
      }
    }
    const free = [];
    for (let id = 1; id <= counts[0] + counts[1] + counts[2]; id++) {
      if (!used.has(id)) free.push(id);
    }
    let ptr = 0;
    for (let r = 0; r < 3; r++) {
      while (units[r].length < counts[r]) {
        units[r].push(free[ptr++]);
      }
    }
    return units;
  }

  function isStrictlyAcute(a, b, c) {
    const ab2 = (b.x - a.x) ** 2 + (b.y - a.y) ** 2;
    const bc2 = (c.x - b.x) ** 2 + (c.y - b.y) ** 2;
    const ca2 = (a.x - c.x) ** 2 + (a.y - c.y) ** 2;
    return ab2 + bc2 > ca2 + 1e-4 && bc2 + ca2 > ab2 + 1e-4 && ca2 + ab2 > bc2 + 1e-4;
  }

  function buildTriangulation(counts, unitsInput, lateralShift = 0) {
    const units = unitsInput || assignUnitsByCounts(counts, null);
    const positions = new Map();
    const parents = new Map();
    const unitOf = new Map();
    const hopOf = new Map();
    const faces = new Map();
    const faceChains = new Map();
    const mobileIds = [];
    const topoOrder = [];

    for (let r = 0; r < 3; r++) {
      const list = units[r];
      if (!list.length) continue;
      const x0 = BEACON_XS[r];
      const span = BEACON_XS[r + 1] - x0;
      const scale = span / 400;
      const bLeft = BEACONS[r].id;
      const bRight = BEACONS[r + 1].id;
      const chain = [bLeft, bRight, ...list];

      for (let j = 1; j <= list.length; j++) {
        const nid = list[j - 1];
        const rDecay = 0.25;
        const rj = Math.pow(rDecay, j - 1);
        const alt = j % 2 === 0 ? 1 : -1;
        const dx400 = 200 + alt * 190 * (1 - rj);
        const y400 = 225 + 165 * ((j - 1) - 0.32 * (1 - rj) / (1 - rDecay));
        const px = x0 + dx400 * scale + lateralShift * (0.28 + 0.14 * Math.min(j, 4));
        const py = y400 * scale;
        positions.set(nid, { x: clamp(px, 20, 1180), y: py });
        parents.set(nid, [chain[j - 1], chain[j]]);
        unitOf.set(nid, r);
        hopOf.set(nid, j);
        mobileIds.push(nid);
        topoOrder.push(nid);

        const fChain = [];
        for (let k = j; k >= 1; k--) {
          fChain.push([chain[k - 1], chain[k], chain[k + 1]]);
        }
        faces.set(nid, fChain[0]);
        faceChains.set(nid, fChain);
      }
    }
    mobileIds.sort((a, b) => a - b);

    function coord(id) {
      return BEACON_MAP.get(id) || positions.get(id);
    }

    return { counts: [...counts], units, positions, parents, unitOf, hopOf, faces, faceChains, mobileIds, topoOrder, coord };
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
    const arr = BEACONS.map((b) => ({ id: b.id, d: dist(pt.x, pt.y, b.x, b.y) }))
      .sort((a, b) => a.d - b.d);
    return { parents: [arr[0].id, arr[1].id], aux: arr[2].id };
  }

  function dualWithdrawalLegs(tri, nid, berthPos) {
    const fChain = tri.faceChains.get(nid);
    let here = { ...tri.positions.get(nid) };
    const legs = [];
    const pushLeg = (end, ps, aux, kind) => {
      if (dist(here.x, here.y, end.x, end.y) > 1.5) {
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

    // Coastal transit along y = H_CORRIDOR partitioned at beacon boundaries
    const dir = berthPos.x >= portX ? 1 : -1;
    const cuts = BEACON_XS.filter((bx) => (dir > 0 ? bx > portX + 2 && bx < berthPos.x - 2 : bx < portX - 2 && bx > berthPos.x + 2));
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
    for (const nid of srcTri.topoOrder) {
      if (!dstTri.positions.has(nid)) continue;
      if (srcTri.unitOf.get(nid) !== dstTri.unitOf.get(nid)) continue;
      const sp = srcTri.parents.get(nid);
      const dp = dstTri.parents.get(nid);
      const sameParents = (sp[0] === dp[0] && sp[1] === dp[1]) || (sp[0] === dp[1] && sp[1] === dp[0]);
      if (!sameParents) continue;
      const ok = sp.every((p) => BEACON_MAP.has(p) || prefix.has(p));
      if (ok) prefix.add(nid);
    }
    return prefix;
  }

  function buildTransferPlan(curPositions, srcTri, dstTri) {
    // Plan withdrawals from curPositions (starting cleanly with local snap to srcTri tip/chain or direct spine)
    const prefix = computeSharedPrefix(srcTri, dstTri);
    const movingIds = srcTri.mobileIds.filter((id) => !prefix.has(id));
    if (!movingIds.length) return { prefix, moves: [], dstTri };

    const berthStart = 600 - 0.5 * (movingIds.length - 1) * BERTH_SPACING;
    const berthPosMap = new Map();
    const berthParMap = new Map();
    movingIds.forEach((nid, i) => {
      const bp = { x: berthStart + i * BERTH_SPACING, y: H_BERTH };
      berthPosMap.set(nid, bp);
      berthParMap.set(nid, closestBeacons(bp));
    });

    const withdrawMoves = [];
    for (let i = srcTri.topoOrder.length - 1; i >= 0; i--) {
      const nid = srcTri.topoOrder[i];
      if (prefix.has(nid)) continue;
      const legs = dualWithdrawalLegs(srcTri, nid, berthPosMap.get(nid));
      const cur = curPositions.get(nid);
      if (legs.length && dist(cur.x, cur.y, legs[0].start.x, legs[0].start.y) > 2) {
        legs.unshift({
          start: { ...cur },
          end: { ...legs[0].start },
          parents: [...srcTri.parents.get(nid)],
          aux: null,
          kind: 'align'
        });
      }
      withdrawMoves.push({
        id: nid,
        phase: 'W',
        unit: srcTri.unitOf.get(nid),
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

  // --- Lattice & Simulation State ---
  function rebuildCells(preserveExisting = false) {
    const next = [];
    let xs = vertices.map((v) => v[0]);
    let ys = vertices.map((v) => v[1]);
    const minX = Math.floor(Math.min(...xs) / CELL_SIZE) * CELL_SIZE;
    const maxX = Math.ceil(Math.max(...xs) / CELL_SIZE) * CELL_SIZE;
    const minY = 20;
    const maxY = Math.ceil(Math.max(...ys) / CELL_SIZE) * CELL_SIZE;

    const oldMap = preserveExisting ? new Map(cells.map((c) => [`${c.ix}_${c.iy}`, c])) : null;
    for (let y = minY; y <= maxY; y += CELL_SIZE) {
      for (let x = minX; x <= maxX; x += CELL_SIZE) {
        const cx = x + CELL_SIZE * 0.5;
        const cy = y + CELL_SIZE * 0.5;
        if (pointInConvexPolygon(cx, cy, vertices)) {
          const ix = Math.round(x / CELL_SIZE);
          const iy = Math.round(y / CELL_SIZE);
          const prev = oldMap?.get(`${ix}_${iy}`);
          next.push({
            ix, iy, cx, cy,
            lit: prev ? prev.lit : false,
            flash: prev ? prev.flash : 0
          });
        }
      }
    }
    cells = next;
  }

  function unitMaxReachY(k) {
    if (k <= 0) return 0;
    const rj = Math.pow(0.25, k - 1);
    const nomY = 225 + 165 * ((k - 1) - 0.32 * (1 - rj) / 0.75);
    return Math.min(1680, nomY * 1.12 + 195);
  }

  function unitXBand(r, k) {
    if (k <= 0) return [9999, -9999];
    const xL = BEACON_XS[r];
    const xR = BEACON_XS[r + 1];
    return [xL - 180, xR + 180];
  }

  function evaluatePartitionReach(counts, unsearched) {
    let reachable = 0;
    let activeCols = 0;
    for (let r = 0; r < 3; r++) if (counts[r] > 0) activeCols++;
    for (const c of unsearched) {
      let ok = false;
      for (let r = 0; r < 3; r++) {
        const k = counts[r];
        if (!k) continue;
        const [xmin, xmax] = unitXBand(r, k);
        if (c.cx >= xmin && c.cx <= xmax && c.cy <= unitMaxReachY(k)) {
          ok = true;
          break;
        }
      }
      if (ok) reachable++;
    }
    return { reachable, activeCols };
  }

  function candidatePartitions(N) {
    const out = [
      [N, 0, 0],
      [0, N, 0],
      [0, 0, N],
      getPartitionCounts(N, 'split'),
      getPartitionCounts(N, 'balanced')
    ];
    if (N >= 6) {
      out.push([Math.ceil(N * 0.65), Math.floor(N * 0.35), 0]);
      out.push([0, Math.floor(N * 0.35), Math.ceil(N * 0.65)]);
    }
    const unique = [];
    const seen = new Set();
    for (const c of out) {
      const key = c.join('-');
      if (!seen.has(key) && c[0] + c[1] + c[2] === N) {
        seen.add(key);
        unique.push(c);
      }
    }
    return unique;
  }

  function chooseAdaptiveTarget(curTri, unsearched) {
    if (unsearched.length < 4) return null;
    const N = curTri.mobileIds.length;
    const curEval = evaluatePartitionReach(curTri.counts, unsearched);
    const curRatio = curEval.reachable / unsearched.length;

    let best = null;
    let bestScore = -1e9;
    for (const cand of candidatePartitions(N)) {
      if (cand.join('-') === curTri.counts.join('-')) continue;
      const ev = evaluatePartitionReach(cand, unsearched);
      const ratio = ev.reachable / unsearched.length;
      if (ev.reachable < curEval.reachable && ratio < 0.94) continue;

      // Transit cost based on moving UAVs
      const fakeDst = buildTriangulation(cand, assignUnitsByCounts(cand, curTri), 0);
      const prefix = computeSharedPrefix(curTri, fakeDst);
      const movers = N - prefix.size;
      const curTimeEst = unsearched.length / Math.max(0.7, curEval.activeCols * 1.1) + (1 - curRatio) * 180;
      const candTimeEst = unsearched.length / Math.max(0.7, ev.activeCols * 1.1) + (1 - ratio) * 180 + movers * 4.2;

      const unlocksArea = ratio - curRatio >= 0.08 && ev.reachable - curEval.reachable >= 5;
      const bigSpeedup = curRatio >= 0.9 && ratio >= 0.93 && (curTimeEst - candTimeEst) / curTimeEst >= 0.24;
      if (!unlocksArea && !bigSpeedup) continue;

      const score = (ratio - curRatio) * 1000 + (curTimeEst - candTimeEst);
      if (score > bestScore) {
        bestScore = score;
        best = fakeDst;
      }
    }
    return best;
  }

  function resetSimulation(triggerWave = false) {
    running = false;
    simClockOffset = 0;
    rebuildCells(false);
    const counts = getPartitionCounts(config.swarmSize, config.formationKey);
    const tri = buildTriangulation(counts, null, config.startOffset);
    const pos = new Map();
    const vel = new Map();
    tri.positions.forEach((p, id) => {
      pos.set(id, { ...p });
      vel.set(id, { x: 0, y: 0 });
    });

    state = {
      time: 0,
      phase: 'READY',
      tri,
      pos,
      vel,
      activeParents: new Map([...tri.parents.entries()].map(([id, ps]) => [id, [...ps]])),
      activeAux: new Map(),
      sigma: new Map(),
      rEff: new Map(),
      handovers: 0,
      lastCheckTime: 0,
      cooldownUntil: 6.5,
      unitTargets: [null, null, null],
      transfer: null,
      history: [{ t: 0, cov: 0, reconfig: false }]
    };
    recomputeUncertainties();
    updateCoverageStat();
    if (triggerWave && !motionPaused) {
      scanWave = { active: true, start: performance.now(), duration: 880 };
    }
    updateHudDom(true);
    draw();
  }

  function recomputeUncertainties() {
    if (!state) return;
    const { tri, pos, activeParents, activeAux, sigma, rEff } = state;
    const inTransfer = new Set();
    if (state.transfer) {
      state.transfer.moves.forEach((m) => { if (m.status === 'active' || m.status === 'berthed') inTransfer.add(m.id); });
    }
    const order = inTransfer.size ? tri.mobileIds : tri.topoOrder;
    const loops = inTransfer.size ? 8 : 1;
    for (let pass = 0; pass < loops; pass++) {
      for (const nid of order) {
        const ps = activeParents.get(nid) || tri.parents.get(nid) || [100, 101];
        const aux = activeAux.get(nid);
        const u = pos.get(nid);
        const p1 = pos.get(ps[0]) || BEACON_MAP.get(ps[0]);
        const p2 = pos.get(ps[1]) || BEACON_MAP.get(ps[1]);
        if (!u || !p1 || !p2) continue;

        const d1 = Math.max(10, dist(u.x, u.y, p1.x, p1.y));
        const d2 = Math.max(10, dist(u.x, u.y, p2.x, p2.y));
        const crossMag = Math.abs((p1.x - u.x) * (p2.y - u.y) - (p1.y - u.y) * (p2.x - u.x));
        let sinT = crossMag / (d1 * d2);
        if (aux && (pos.get(aux) || BEACON_MAP.get(aux))) {
          sinT = Math.max(sinT, 0.72);
        }
        const s1 = BEACON_MAP.has(ps[0]) ? 0 : (sigma.get(ps[0]) || 0);
        const s2 = BEACON_MAP.has(ps[1]) ? 0 : (sigma.get(ps[1]) || 0);
        const noise = 0.45 + 0.0028 * Math.max(d1, d2);
        const val = Math.min(36, Math.hypot(s1, s2) * 0.72 + noise / Math.max(0.28, sinT));
        sigma.set(nid, val);
        rEff.set(nid, Math.max(125, NOMINAL_SENSOR_M - 3.4 * val));
      }
    }
  }

  function projectToParentConstraints(x, y, ps) {
    let px = clamp(x, -40, 1240);
    let py = clamp(y, 75, 1600);
    for (let iter = 0; iter < 3; iter++) {
      for (const pid of ps) {
        const anchor = state.pos.get(pid) || BEACON_MAP.get(pid);
        if (!anchor) continue;
        const dx = px - anchor.x;
        const dy = py - anchor.y;
        const d = Math.hypot(dx, dy);
        if (d > MAX_LINK_M) {
          px = anchor.x + (dx / d) * MAX_LINK_M;
          py = anchor.y + (dy / d) * MAX_LINK_M;
        }
      }
      py = Math.max(75, py);
    }
    return { x: px, y: py };
  }

  function pickTargetCellForUnit(r, k, anchorX, anchorY) {
    const [xmin, xmax] = unitXBand(r, k);
    const maxY = unitMaxReachY(k);
    let bestCell = null;
    let bestScore = Infinity;
    for (const c of cells) {
      if (c.lit) continue;
      if (c.cx < xmin - 120 || c.cx > xmax + 120 || c.cy > maxY + 120) continue;
      const d = dist(anchorX, anchorY, c.cx, c.cy);
      // Slight preference for clearing near-coast before pushing deep
      const score = d + c.cy * 0.12;
      if (score < bestScore) {
        bestScore = score;
        bestCell = c;
      }
    }
    return bestCell;
  }

  function stepSimulation(dt) {
    if (!state || state.phase === 'COMPLETE') return;
    state.time += dt;

    // 1. Transfer / Pipelined Reconfiguration step
    if (state.phase === 'RECONFIGURING' && state.transfer) {
      const tr = state.transfer;
      const doneSet = new Set();
      const activeSet = new Set();
      tr.moves.forEach((m) => {
        if (m.status === 'done') doneSet.add(`${m.phase}:${m.id}`);
        else if (m.status === 'active') activeSet.add(`${m.phase}:${m.id}`);
      });

      // Launch eligible withdrawing moves (reverse topo order)
      for (let i = 0; i < tr.moves.length; i++) {
        const m = tr.moves[i];
        if (m.status !== 'pending') continue;
        if (m.phase === 'W') {
          const childrenCleared = tr.moves
            .filter((o) => o.phase === 'W' && tr.srcTri.parents.get(o.id)?.includes(m.id))
            .every((o) => {
              if (o.status === 'done') return true;
              if (o.status !== 'active' || o.totalMoved < 70) return false;
              const activePs = state.activeParents.get(o.id) || [];
              return !activePs.includes(m.id);
            });
          if (!childrenCleared) continue;
          const prevSameUnit = tr.moves.slice(0, i).reverse().find((o) => o.phase === 'W' && o.unit === m.unit);
          if (prevSameUnit && prevSameUnit.status === 'active' && prevSameUnit.totalMoved < 75) continue;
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
          const parentsReady = tgtPs.every((pid) => {
            if (BEACON_MAP.has(pid) || tr.prefix.has(pid)) return true;
            return doneSet.has(`I:${pid}`);
          });
          if (!parentsReady) continue;
          const prevSameUnit = tr.moves.slice(0, i).reverse().find((o) => o.phase === 'I' && o.unit === m.unit);
          if (prevSameUnit && prevSameUnit.status === 'active' && prevSameUnit.totalMoved < 75) continue;
          m.status = 'active';
          m.legIdx = 0;
          m.legDist = 0;
        }
      }

      // Advance active moves
      const speed = 115;
      for (const m of tr.moves) {
        if (m.status !== 'active') continue;
        let rem = speed * dt;
        while (rem > 0 && m.legIdx < m.legs.length) {
          const leg = m.legs[m.legIdx];
          const len = Math.max(1e-3, dist(leg.start.x, leg.start.y, leg.end.x, leg.end.y));
          const left = len - m.legDist;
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
          if (m.phase === 'W') {
            state.activeParents.set(m.id, [...m.berthParents.parents]);
          } else {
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
        state.tri = tr.dstTri;
        state.transfer = null;
        state.activeAux.clear();
        state.activeParents = new Map([...state.tri.parents.entries()].map(([id, ps]) => [id, [...ps]]));
        state.unitTargets = [null, null, null];
        state.phase = 'SEARCHING';
        state.cooldownUntil = state.time + 12;
        triggerTopoDecrypt();
      }
    }

    // 2. Active Formation Sweep (always runs for stationary prefix / active units)
    const movingNow = new Set();
    if (state.transfer) {
      state.transfer.moves.forEach((m) => { if (m.phase === 'W' ? m.status !== 'done' : m.status !== 'done') movingNow.add(m.id); });
      // Prefix nodes are not in moves, and nodes whose I-move completed can also hold/scan
    }

    const tri = state.tri;
    for (let r = 0; r < 3; r++) {
      const list = tri.units[r];
      if (!list.length) continue;
      const tipId = list[list.length - 1];
      if (movingNow.has(tipId)) continue;
      const tipPos = state.pos.get(tipId);
      const tgt = pickTargetCellForUnit(r, list.length, tipPos.x, tipPos.y);
      state.unitTargets[r] = tgt;
      if (!tgt) continue;

      const desiredDeltaX = tgt.cx - tipPos.x;
      const desiredDeltaY = tgt.cy - tipPos.y;
      const norm = Math.hypot(desiredDeltaX, desiredDeltaY) || 1;
      const stepScale = Math.min(1, norm / 90);

      for (let j = 0; j < list.length; j++) {
        const nid = list[j];
        if (movingNow.has(nid)) continue;
        const cur = state.pos.get(nid);
        const nom = tri.positions.get(nid);
        const depthWeight = 0.22 + 0.78 * ((j + 1) / list.length);
        const rawX = nom.x + (tgt.cx - tri.positions.get(tipId).x) * depthWeight * 0.92;
        const rawY = nom.y + (tgt.cy - tri.positions.get(tipId).y) * depthWeight * 0.92;
        const clamped = projectToParentConstraints(rawX, rawY, tri.parents.get(nid));

        const vx = clamp((clamped.x - cur.x) * 1.15, -30, 30) * (0.45 + 0.55 * stepScale);
        const vy = clamp((clamped.y - cur.y) * 1.15, -30, 30) * (0.45 + 0.55 * stepScale);
        const nx = cur.x + vx * dt;
        const ny = cur.y + vy * dt;
        const proj = projectToParentConstraints(nx, ny, tri.parents.get(nid));
        state.pos.set(nid, proj);
      }
    }

    // Gentle inter-UAV safety separation across airborne non-berth nodes
    const ids = tri.mobileIds.filter((id) => !movingNow.has(id));
    for (let i = 0; i < ids.length; i++) {
      for (let k = i + 1; k < ids.length; k++) {
        const a = state.pos.get(ids[i]);
        const b = state.pos.get(ids[k]);
        const d = dist(a.x, a.y, b.x, b.y);
        if (d > 1e-3 && d < 36) {
          const push = (36 - d) * 0.5;
          const ux = (b.x - a.x) / d;
          const uy = (b.y - a.y) / d;
          state.pos.set(ids[i], { x: a.x - ux * push, y: Math.max(70, a.y - uy * push) });
          state.pos.set(ids[k], { x: b.x + ux * push, y: Math.max(70, b.y + uy * push) });
        }
      }
    }

    recomputeUncertainties();

    // 3. Illuminate polygon grid cells covered by any in-flight sUAV
    let newlyLit = 0;
    for (const c of cells) {
      if (c.flash > 0) c.flash = Math.max(0, c.flash - dt * 2.2);
      if (c.lit) continue;
      for (const nid of tri.mobileIds) {
        const p = state.pos.get(nid);
        const rad = state.rEff.get(nid) || NOMINAL_SENSOR_M;
        if (dist(p.x, p.y, c.cx, c.cy) <= rad) {
          c.lit = true;
          c.flash = 1.0;
          newlyLit += 1;
          break;
        }
      }
    }
    if (newlyLit >= 6 && sparks.length < 24) {
      const litSpot = cells.find((c) => c.flash > 0.95);
      if (litSpot) addSpark(litSpot.cx, litSpot.cy, '#169CF0', 5);
    }

    // 4. Online adaptive reconfiguration check
    const unsearched = cells.filter((c) => !c.lit);
    if (
      config.mode === 'adaptive' &&
      state.phase === 'SEARCHING' &&
      state.time >= state.cooldownUntil &&
      state.time - state.lastCheckTime >= 2.2
    ) {
      state.lastCheckTime = state.time;
      const targetTri = chooseAdaptiveTarget(state.tri, unsearched);
      if (targetTri) {
        state.transfer = buildTransferPlan(state.pos, state.tri, targetTri);
        if (state.transfer.moves.length) {
          state.phase = 'RECONFIGURING';
          triggerTopoDecrypt();
        }
      }
    }

    const cov = updateCoverageStat();
    const lastHist = state.history[state.history.length - 1];
    if (!lastHist || state.time - lastHist.t >= 1.2) {
      state.history.push({ t: state.time, cov, reconfig: state.phase === 'RECONFIGURING' });
    }

    // Terminate cleanly on 99.5%+ coverage OR fixed-formation plateau timeout when no unsearched cells remain reachable
    const reachableNow = evaluatePartitionReach(state.tri.counts, unsearched).reachable;
    const idleTimeout = state.phase === 'SEARCHING' && reachableNow === 0 && state.time > 10 &&
      (config.mode === 'fixed' || state.time >= state.cooldownUntil + 3);
    if ((cov >= 99.5 && state.phase !== 'RECONFIGURING') || idleTimeout || state.time >= 240) {
      state.phase = 'COMPLETE';
      running = false;
      updateRunButton();
      addSpark(600, 620, cov >= 99 ? '#FBE26A' : '#169CF0', 12);
    }
  }

  function updateCoverageStat() {
    if (!cells.length) return 0;
    const lit = cells.reduce((s, c) => s + (c.lit ? 1 : 0), 0);
    return (lit / cells.length) * 100;
  }

  function addSpark(wx, wy, color, count = 8) {
    if (motionPaused) return;
    sparks.push({ wx, wy, color, count, start: performance.now(), duration: 480 });
  }

  // --- Viewport & Rendering ---
  function getTransform() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.width / dpr;
    const h = canvas.height / dpr;
    const worldW = WORLD.xMax - WORLD.xMin;
    const worldH = WORLD.yMax - WORLD.yMin;
    const scale = Math.min((w - 28) / worldW, (h - 24) / worldH);
    const ox = (w - worldW * scale) * 0.5 - WORLD.xMin * scale;
    const oy = h - (h - worldH * scale) * 0.5 + WORLD.yMin * scale;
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

  function draw(now = performance.now()) {
    if (!state) return;
    const T = getTransform();
    ctx.clearRect(0, 0, T.w, T.h);

    // 1. Dark ocean & coastline background
    const coastY = T.toSy(0);
    ctx.fillStyle = '#080B0E';
    ctx.fillRect(0, 0, T.w, T.h);

    // Subtle distance rings / sea contours from coastal center (600, 0)
    ctx.strokeStyle = 'rgba(212, 237, 255, 0.045)';
    ctx.lineWidth = 1;
    [400, 800, 1200, 1600].forEach((r) => {
      ctx.beginPath();
      ctx.arc(T.toSx(600), coastY, r * T.scale, Math.PI, 0);
      ctx.stroke();
    });

    // Subtle coordinate grid lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.035)';
    for (let x = 0; x <= 1200; x += 200) {
      const sx = T.toSx(x);
      ctx.beginPath(); ctx.moveTo(sx, 0); ctx.lineTo(sx, coastY); ctx.stroke();
    }
    for (let y = 200; y <= 1400; y += 200) {
      const sy = T.toSy(y);
      ctx.beginPath(); ctx.moveTo(0, sy); ctx.lineTo(T.w, sy); ctx.stroke();
    }

    // Land band below coastline (y <= 0)
    ctx.fillStyle = 'rgba(22, 156, 240, 0.06)';
    ctx.fillRect(0, coastY, T.w, T.h - coastY);
    ctx.strokeStyle = 'rgba(212, 237, 255, 0.14)';
    ctx.beginPath();
    for (let sx = -T.h; sx < T.w + T.h; sx += 18) {
      ctx.moveTo(sx, coastY);
      ctx.lineTo(sx - 24, T.h);
    }
    ctx.stroke();

    // Crisp coastline datum y = 0
    ctx.strokeStyle = 'rgba(212, 237, 255, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, coastY);
    ctx.lineTo(T.w, coastY);
    ctx.stroke();

    // 2. GridScan wave progress
    let waveY = -999;
    if (scanWave.active && !motionPaused) {
      const wp = (now - scanWave.start) / scanWave.duration;
      if (wp >= 1) scanWave.active = false;
      else waveY = wp * 1620;
    }

    // 3. Convex Search Polygon & Luminous Squares Grid
    ctx.save();
    ctx.beginPath();
    vertices.forEach((v, idx) => {
      const sx = T.toSx(v[0]);
      const sy = T.toSy(v[1]);
      if (idx === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    });
    ctx.closePath();
    ctx.clip();

    const cellPx = CELL_SIZE * T.scale;
    const gap = Math.max(1, cellPx * 0.08);
    for (const c of cells) {
      const sx = T.toSx(c.cx - CELL_SIZE * 0.5) + gap * 0.5;
      const sy = T.toSy(c.cy + CELL_SIZE * 0.5) + gap * 0.5;
      const side = Math.max(2, cellPx - gap);
      const waveDist = waveY > -100 ? Math.abs(c.cy - waveY) : 9999;
      const waveBoost = waveDist < 120 ? (1 - waveDist / 120) * 0.45 : 0;

      if (c.lit) {
        const f = motionPaused ? 0 : c.flash;
        const alpha = 0.26 + f * 0.52 + waveBoost * 0.35;
        ctx.fillStyle = f > 0.35
          ? `rgba(212, 237, 255, ${Math.min(0.88, alpha)})`
          : `rgba(22, 156, 240, ${Math.min(0.62, alpha)})`;
        ctx.fillRect(sx, sy, side, side);
        ctx.strokeStyle = `rgba(140, 215, 255, ${0.28 + f * 0.5})`;
        ctx.lineWidth = 0.8;
        ctx.strokeRect(sx, sy, side, side);
      } else {
        ctx.fillStyle = `rgba(148, 166, 184, ${0.06 + waveBoost * 0.25})`;
        ctx.fillRect(sx, sy, side, side);
        ctx.strokeStyle = `rgba(148, 166, 184, ${0.15 + waveBoost * 0.45})`;
        ctx.lineWidth = 0.7;
        ctx.strokeRect(sx, sy, side, side);
      }
    }

    if (waveY > -100) {
      const wy = T.toSy(waveY);
      const grad = ctx.createLinearGradient(0, wy - 28, 0, wy + 28);
      grad.addColorStop(0, 'rgba(22, 156, 240, 0)');
      grad.addColorStop(0.5, 'rgba(22, 156, 240, 0.45)');
      grad.addColorStop(1, 'rgba(22, 156, 240, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, wy - 28, T.w, 56);
    }
    ctx.restore();

    // Polygon outer hairline + highlighted shoreline bottom edge
    ctx.strokeStyle = state.phase === 'RECONFIGURING' ? 'rgba(251, 226, 106, 0.72)' : 'rgba(212, 237, 255, 0.48)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    vertices.forEach((v, i) => {
      const sx = T.toSx(v[0]);
      const sy = T.toSy(v[1]);
      if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
    });
    ctx.closePath();
    ctx.stroke();

    // Shoreline edge accent v0 -> v1
    ctx.strokeStyle = '#169CF0';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(T.toSx(vertices[0][0]), T.toSy(vertices[0][1]));
    ctx.lineTo(T.toSx(vertices[1][0]), T.toSy(vertices[1][1]));
    ctx.stroke();

    // 4. Planned Reconfiguration Bisector Spines & 3rd Auxiliary Reference Links
    if (state.transfer) {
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

    // 5. Localization Uncertainty Ellipses & Certified Sensing Footprints
    state.tri.mobileIds.forEach((nid) => {
      const u = state.pos.get(nid);
      if (!u) return;
      const sx = T.toSx(u.x);
      const sy = T.toSy(u.y);
      const radPx = (state.rEff.get(nid) || NOMINAL_SENSOR_M) * T.scale;
      const isHovered = pointer.hoverUav === nid;

      // Subtle sensing footprint ring
      ctx.fillStyle = isHovered ? 'rgba(22, 156, 240, 0.14)' : 'rgba(22, 156, 240, 0.035)';
      ctx.beginPath();
      ctx.arc(sx, sy, radPx, 0, Math.PI * 2);
      ctx.fill();
      if (isHovered) {
        ctx.strokeStyle = 'rgba(212, 237, 255, 0.45)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Amplified visual covariance ring (minimum visible + scaled by σ)
      const sig = state.sigma.get(nid) || 1;
      const sigPx = clamp((10 + sig * 2.1) * T.scale, 8, 42);
      ctx.strokeStyle = state.activeAux.has(nid) ? 'rgba(251, 226, 106, 0.72)' : 'rgba(212, 237, 255, 0.35)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(sx, sy, sigPx * 1.15, sigPx * 0.85, 0, 0, Math.PI * 2);
      ctx.stroke();
    });

    // 6. Ranging Dependency DAG Edges + Telemetry Pulses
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
        ctx.strokeStyle = isHovered
          ? 'rgba(255, 255, 255, 0.92)'
          : aux ? 'rgba(22, 156, 240, 0.72)' : 'rgba(22, 156, 240, 0.45)';
        ctx.lineWidth = isHovered ? 1.8 : 1.15;
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(bx, by);
        ctx.stroke();

        // Telemetry pulse along parent -> child edge
        if (!motionPaused && (running || isHovered || aux)) {
          const frac = (pulseT + (nid * 0.17 + pIdx * 0.5)) % 1;
          ctx.fillStyle = isHovered ? '#FFFFFF' : '#7FD0FF';
          ctx.beginPath();
          ctx.arc(ax + (bx - ax) * frac, ay + (by - ay) * frac, 2.1, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      // 3rd Auxiliary Reference Link (Gold dashed + lock ring)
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
          ctx.strokeStyle = 'rgba(251, 226, 106, 0.8)';
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.arc(T.toSx(ap.x), T.toSy(ap.y), 11, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    });

    // 7. Coastal Beacon UAVs (bUAVs)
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
      ctx.font = '500 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`b${b.id - 99}`, sx, sy + 20);
    });

    // 8. Search UAVs (sUAVs)
    state.tri.mobileIds.forEach((nid) => {
      const u = state.pos.get(nid);
      if (!u) return;
      const sx = T.toSx(u.x);
      const sy = T.toSy(u.y);
      const moving = state.activeAux.has(nid) || (state.transfer && state.transfer.moves.some((m) => m.id === nid && m.status === 'active'));
      const isHovered = pointer.hoverUav === nid;

      ctx.fillStyle = moving ? '#FBE26A' : (isHovered ? '#FFFFFF' : '#169CF0');
      ctx.beginPath();
      ctx.arc(sx, sy, isHovered ? 6 : 4.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#080B0E';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    });

    // 9. Draggable Polygon Handles
    vertices.forEach((v, idx) => {
      const sx = T.toSx(v[0]);
      const sy = T.toSy(v[1]);
      const hot = pointer.hoverVertex === idx || pointer.dragVertex === idx;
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
      ctx.arc(sx, sy, hot ? 6.5 : 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    // 10. ClickSpark Micro-Bursts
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

    // 11. Crosshair Tactical Readout (Desktop Fine Pointer)
    if (pointer.active && finePointer.matches && !motionPaused) {
      ctx.save();
      ctx.strokeStyle = 'rgba(212, 237, 255, 0.22)';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(pointer.sx, 0); ctx.lineTo(pointer.sx, T.h);
      ctx.moveTo(0, pointer.sy); ctx.lineTo(T.w, pointer.sy);
      ctx.stroke();
      ctx.restore();

      const dict = I18N[lang];
      let tag = `X ${Math.round(pointer.wx)}m  Y ${Math.round(pointer.wy)}m`;
      if (pointer.hoverVertex >= 0) {
        tag = pointer.hoverVertex < 2 ? `${dict.shoreHint}  X ${Math.round(vertices[pointer.hoverVertex][0])}m` : dict.dragHint;
      } else if (pointer.hoverUav > 0) {
        const sig = (state.sigma.get(pointer.hoverUav) || 0).toFixed(1);
        const hop = state.tri.hopOf.get(pointer.hoverUav) || 1;
        tag = `${dict.uav} #${pointer.hoverUav}  ${hop} ${dict.hops}  σ ${sig}m`;
        if (state.activeAux.has(pointer.hoverUav)) tag += `  [${dict.auxRef}]`;
      }
      ctx.font = '500 11px "JetBrains Mono", monospace';
      const padX = 8;
      const tw = ctx.measureText(tag).width + padX * 2;
      const bx = clamp(pointer.sx + 14, 8, T.w - tw - 8);
      const by = clamp(pointer.sy - 28, 8, T.h - 26);
      ctx.fillStyle = 'rgba(8, 11, 14, 0.88)';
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

  // --- HUD & DecryptedText Sync ---
  function triggerTopoDecrypt(overrideTarget) {
    const el = document.getElementById('gf-hud-topo');
    if (!el || !state) return;
    const target = overrideTarget || (state.transfer ? `${state.tri.counts.join('-')} -> ${state.transfer.dstTri.counts.join('-')}` : state.tri.counts.join('-'));
    if (topoDecryptFrame) cancelAnimationFrame(topoDecryptFrame);
    if (motionPaused) {
      el.textContent = target;
      return;
    }
    const start = performance.now();
    const chars = [...target];
    function step(now) {
      const p = Math.min(1, (now - start) / 320);
      const locked = Math.floor(p * chars.length);
      el.textContent = chars.map((c, idx) => (idx < locked || c === '-' || c === ' ' || c === '>' ? c : GLYPHS[Math.floor(Math.random() * 10)])).join('');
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

    const cov = updateCoverageStat();
    let maxSig = 0;
    state.sigma.forEach((v) => { if (v > maxSig) maxSig = v; });

    if (covEl) covEl.textContent = `${cov.toFixed(1)}%`;
    if (timeEl) timeEl.textContent = `${state.time.toFixed(1)} s`;
    const topoStr = state.transfer
      ? `${state.tri.counts.join('-')} -> ${state.transfer.dstTri.counts.join('-')}`
      : state.tri.counts.join('-');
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
    updateRunButton();
  }

  function updateRunButton() {
    const label = document.getElementById('gf-run-label');
    if (!label || !state) return;
    const dict = I18N[lang];
    if (running) label.textContent = dict.pause;
    else if (state.phase === 'READY' || state.phase === 'COMPLETE') label.textContent = dict.run;
    else label.textContent = dict.resume;
  }

  // --- Main Loop ---
  function tick(now) {
    rafId = 0;
    const rawDt = lastFrameTime ? Math.min(0.05, (now - lastFrameTime) / 1000) : 0.016;
    lastFrameTime = now;

    if (running && state && state.phase !== 'COMPLETE') {
      const simDt = rawDt * config.speed;
      const substeps = Math.max(1, Math.ceil(simDt / 0.04));
      for (let s = 0; s < substeps; s++) {
        stepSimulation(simDt / substeps);
      }
      updateHudDom();
    }
    draw(now);
    const needsAnim = running || sparks.length > 0 || scanWave.active || (!motionPaused && pointer.active && finePointer.matches);
    if (needsAnim) rafId = requestAnimationFrame(tick);
  }

  function ensureAnimLoop() {
    if (!rafId) {
      lastFrameTime = performance.now();
      rafId = requestAnimationFrame(tick);
    }
  }

  // --- Pointer / Touch Interaction on Polygon Vertices & UAVs ---
  function hitTest(sx, sy) {
    const T = getTransform();
    const wx = T.toWx(sx);
    const wy = T.toWy(sy);
    let hoverVertex = -1;
    let minV = 20;
    vertices.forEach((v, idx) => {
      const d = dist(sx, sy, T.toSx(v[0]), T.toSy(v[1]));
      if (d < minV) { minV = d; hoverVertex = idx; }
    });
    let hoverUav = -1;
    if (hoverVertex < 0 && state) {
      let minU = 18;
      state.tri.mobileIds.forEach((nid) => {
        const u = state.pos.get(nid);
        if (!u) return;
        const d = dist(sx, sy, T.toSx(u.x), T.toSy(u.y));
        if (d < minU) { minU = d; hoverUav = nid; }
      });
    }
    return { wx, wy, hoverVertex, hoverUav };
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
    pointer.hoverUav = hit.hoverUav;

    if (hit.hoverVertex >= 0) {
      pointer.dragVertex = hit.hoverVertex;
      canvas.setPointerCapture(e.pointerId);
      canvas.style.cursor = 'grabbing';
      addSpark(vertices[hit.hoverVertex][0], vertices[hit.hoverVertex][1], hit.hoverVertex < 2 ? '#169CF0' : '#FBE26A', 6);
      ensureAnimLoop();
    } else if (!running) {
      addSpark(hit.wx, hit.wy, '#169CF0', 6);
      ensureAnimLoop();
    }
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

    if (pointer.dragVertex >= 0) {
      const nextPt = clampVertexMove(vertices, pointer.dragVertex, pointer.wx, pointer.wy);
      vertices[pointer.dragVertex] = nextPt;
      if (state.phase === 'READY' || state.phase === 'COMPLETE') {
        resetSimulation(false);
      } else {
        rebuildCells(true);
        updateHudDom();
      }
      draw();
      return;
    }

    const hit = hitTest(sx, sy);
    pointer.hoverVertex = hit.hoverVertex;
    pointer.hoverUav = hit.hoverUav;
    canvas.style.cursor = hit.hoverVertex >= 0 ? 'grab' : (hit.hoverUav > 0 ? 'pointer' : 'crosshair');
    draw();
  });

  const endDrag = (e) => {
    if (pointer.dragVertex >= 0) {
      const idx = pointer.dragVertex;
      pointer.dragVertex = -1;
      try { canvas.releasePointerCapture(e.pointerId); } catch {}
      canvas.style.cursor = 'grab';
      addSpark(vertices[idx][0], vertices[idx][1], '#169CF0', 8);
      if (!motionPaused) scanWave = { active: true, start: performance.now(), duration: 760 };
      ensureAnimLoop();
    }
  };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);
  canvas.addEventListener('pointerleave', () => {
    if (pointer.dragVertex < 0) {
      pointer.active = false;
      pointer.hoverVertex = -1;
      pointer.hoverUav = -1;
      draw();
    }
  });

  // --- Controls Binding ---
  function bindChipGroup(selector, key, onChange) {
    const btns = [...document.querySelectorAll(selector)];
    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        btns.forEach((b) => b.classList.toggle('is-active', b === btn));
        const val = btn.dataset[key];
        onChange(val);
      });
    });
  }

  bindChipGroup('[data-gf-preset]', 'gfPreset', (preset) => {
    if (!PRESETS[preset]) return;
    config.preset = preset;
    vertices = PRESETS[preset].map((v) => [...v]);
    resetSimulation(true);
    ensureAnimLoop();
  });

  bindChipGroup('[data-gf-size]', 'gfSize', (val) => {
    config.swarmSize = Number(val) || 6;
    resetSimulation(false);
  });

  bindChipGroup('[data-gf-form]', 'gfForm', (val) => {
    config.formationKey = val || 'split';
    resetSimulation(false);
  });

  bindChipGroup('[data-gf-mode]', 'gfMode', (val) => {
    config.mode = val === 'fixed' ? 'fixed' : 'adaptive';
    if (running && state) updateHudDom();
    else resetSimulation(false);
  });

  bindChipGroup('[data-gf-speed]', 'gfSpeed', (val) => {
    config.speed = Number(val) || 3;
  });

  const offsetSlider = document.getElementById('gf-offset-slider');
  const offsetOut = document.getElementById('gf-offset-val');
  offsetSlider?.addEventListener('input', () => {
    config.startOffset = Number(offsetSlider.value) || 0;
    if (offsetOut) offsetOut.textContent = `${config.startOffset > 0 ? '+' : ''}${config.startOffset} m`;
    resetSimulation(false);
  });

  document.getElementById('gf-run-btn')?.addEventListener('click', () => {
    if (state.phase === 'COMPLETE') {
      resetSimulation(false);
    }
    running = !running;
    if (running && state.phase === 'READY') {
      state.phase = 'SEARCHING';
      if (!motionPaused) scanWave = { active: true, start: performance.now(), duration: 880 };
      addSpark(600, 120, '#169CF0', 10);
    }
    updateHudDom();
    ensureAnimLoop();
  });

  document.getElementById('gf-reset-btn')?.addEventListener('click', () => {
    resetSimulation(true);
    ensureAnimLoop();
  });

  window.addEventListener('sy:language', (e) => {
    lang = e.detail?.language === 'zh' ? 'zh' : 'en';
    updateHudDom(true);
    draw();
  });

  window.addEventListener('sy:motion', (e) => {
    motionPaused = Boolean(e.detail?.paused) || matchMedia('(prefers-reduced-motion: reduce)').matches;
    draw();
  });

  window.addEventListener('resize', resizeCanvas, { passive: true });

  // Initialize once layout paints
  resetSimulation(false);
  resizeCanvas();
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries, obs) => {
      if (entries[0].isIntersecting) {
        if (!motionPaused) scanWave = { active: true, start: performance.now(), duration: 920 };
        ensureAnimLoop();
        obs.disconnect();
      }
    }, { threshold: 0.15 }).observe(canvas);
  }
})();
