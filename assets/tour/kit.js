/* ============================================================
   ORIS 3D tour, part 1 of 3: the building kit.
   Materials, walls with arched openings, furniture and plants.
   All sizes are in metres. x = east, z = south, y = up.
   Furniture faces south (+z) unless it is turned with `ry`.
   ============================================================ */
window.OrisKit = (function () {
  const T = window.THREE, PI = Math.PI;

  // ---- small repeatable random generator, so every visit looks the same ----
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const rr = (a, b) => a + (b - a) * rnd();
  const pick = (a) => a[Math.floor(rnd() * a.length)];

  // ---- tileable noise for the textures ----
  const lat = Float32Array.from({ length: 4096 }, () => rnd());
  function noise(x, y, px, py) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
    const i0 = ((xi % px) + px) % px, i1 = (i0 + 1) % px, j0 = (((yi % py) + py) % py) * 61, j1 = ((((yi + 1) % py) + py) % py) * 61;
    const a = lat[(i0 + j0) & 4095], b = lat[(i1 + j0) & 4095], c = lat[(i0 + j1) & 4095], d = lat[(i1 + j1) & 4095];
    return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
  }
  function fbm(u, v, fx, fy, oct) {
    let s = 0, a = 0.5, n = 0;
    for (let o = 0; o < oct; o++) { s += a * noise(u * fx, v * fy, fx, fy); n += a; a *= 0.5; fx *= 2; fy *= 2; }
    return s / n;
  }
  const hex = (h) => [(h >> 16) & 255, (h >> 8) & 255, h & 255];

  function canvasOf(w, h) { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; }
  function pixels(size, fn) {
    const c = canvasOf(size, size), x = c.getContext("2d"), im = x.createImageData(size, size), d = im.data;
    for (let j = 0, k = 0; j < size; j++) for (let i = 0; i < size; i++, k += 4) {
      const p = fn(i / size, j / size); d[k] = p[0]; d[k + 1] = p[1]; d[k + 2] = p[2]; d[k + 3] = 255;
    }
    x.putImageData(im, 0, 0);
    return c;
  }
  function tex(c, metres, data) {
    const t = new T.CanvasTexture(c);
    if (metres) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(1 / metres, 1 / metres); }
    t.colorSpace = data ? T.NoColorSpace : T.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }
  const shade = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
  const mottled = (h, amt, f) => { const c = hex(h); return (u, v) => shade(c, 1 - amt / 2 + amt * fbm(u, v, f, f, 4)); };

  // floor and wall coverings laid in rows (planks, bricks, paving)
  function rows({ cols, rows, offset, colors, gap, gapColor, grain, size = 512 }) {
    const tones = Array.from({ length: cols * rows }, () => [hex(pick(colors)), rr(0.93, 1.05), rnd()]);
    const g = hex(gapColor);
    return pixels(size, (u, v) => {
      const r = Math.floor(v * rows), fv = v * rows - r;
      let uu = u * cols + (r % 2 ? offset : 0) + (offset === 0.37 ? r * 0.37 : 0);
      uu = ((uu % cols) + cols) % cols;
      const c = Math.floor(uu), fu = uu - c, t = tones[r * cols + c];
      const du = Math.min(fu, 1 - fu) / cols, dv = Math.min(fv, 1 - fv) / rows;
      if (Math.min(du, dv) < gap) return g;
      const n = grain ? fbm(u, v + t[2], 4, 96, 3) : fbm(u + t[2], v, 24, 24, 3);
      return shade(t[0], t[1] * (0.9 + 0.2 * n));
    });
  }

  // ---- materials (made once, when the first tour opens) ----
  let M = null;
  function materials() {
    if (M) return M;
    const std = (o) => new T.MeshStandardMaterial(Object.assign({ roughness: 0.85 }, o));
    const tx = (size, fn, metres) => tex(pixels(size, fn), metres);
    const plaster = (h) => std({ map: tx(256, mottled(h, 0.1, 5), 2.6), roughness: 0.95 });
    const linen = (h) => { const c = hex(h); return std({ map: tx(128, (u, v) => shade(c, 0.9 + 0.07 * Math.sin(u * PI * 64) * Math.sin(v * PI * 64) + 0.1 * fbm(u, v, 16, 16, 2)), 0.28), roughness: 1 }); };
    const wood = (a, r) => { const c = hex(a); return std({ map: tx(256, (u, v) => shade(c, 0.82 + 0.3 * fbm(u, v, 3, 48, 3)), 1.1), roughness: r }); };
    const stone = hex(0xd9c6aa);
    const travertine = tx(512, (u, v) => {
      const band = fbm(u, v, 3, 22, 4), pit = fbm(u, v, 24, 90, 2);
      return shade(stone, 0.86 + 0.26 * band - (pit > 0.74 ? 0.16 : 0));
    }, 1.4);
    const tiled = (o, metres, rough, bump) => { const c = rows(o), m = tex(c, metres); return std({ map: m, roughness: rough, bumpMap: bump ? m : null, bumpScale: bump || 1 }); };
    const gradient = (draw) => { const c = canvasOf(128, 128), x = c.getContext("2d"); draw(x); return tex(c, 0); };
    const aoTex = gradient((x) => { const im = x.createImageData(128, 128); for (let j = 0; j < 128; j++) for (let i = 0; i < 128; i++) { im.data[(j * 128 + i) * 4 + 3] = 255 * 0.36 * Math.pow(j / 127, 2.4); } x.putImageData(im, 0, 0); });
    const blobTex = gradient((x) => { const im = x.createImageData(128, 128); for (let j = 0; j < 128; j++) for (let i = 0; i < 128; i++) { const f = (t) => Math.min(1, (1 - Math.abs(t * 2 - 1)) * 3.2); const s = f(i / 127) * f(j / 127); im.data[(j * 128 + i) * 4 + 3] = 255 * 0.5 * s * s * (3 - 2 * s); } x.putImageData(im, 0, 0); });
    const shadowy = (map) => { const m = new T.MeshBasicMaterial({ color: 0x2a1a10, map, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); m.userData = { rawUV: true, flat: true }; return m; };
    const glow = (h, k) => std({ color: h, emissive: h, emissiveIntensity: k });

    // ripples for water
    const H = (u, v) => fbm(u, v, 5, 5, 4), e = 1 / 256;
    const ripples = tex(pixels(256, (u, v) => { const dx = (H(u + e, v) - H(u - e, v)) * 9, dy = (H(u, v + e) - H(u, v - e)) * 9, l = Math.hypot(dx, dy, 1); return [128 - 127 * dx / l, 128 - 127 * dy / l, 127 + 127 / l]; }), 2.6, true);

    M = {
      plaster: plaster(0xf2e8d9), white: plaster(0xfaf6ee), sand: plaster(0xe2cdb0), terracotta: plaster(0xb9694a), forestWall: plaster(0x3b5a47),
      oakFloor: tiled({ cols: 1, rows: 8, offset: 0.37, colors: [0xc49a6c, 0xb98f62, 0xcba478, 0xbf9669], gap: 0.0016, gapColor: 0x6d4d30, grain: true, size: 1024 }, 1.6, 0.55),
      cotto: tiled({ cols: 4, rows: 8, offset: 0.5, colors: [0xb8694a, 0xc27a58, 0xa95c40, 0xc98a66, 0xb2714f], gap: 0.005, gapColor: 0xcdb698, size: 1024 }, 1.3, 0.8, 1.2),
      paving: tiled({ cols: 2, rows: 2, offset: 0, colors: [0xe3d6c1, 0xddceb6, 0xe8dcc9], gap: 0.003, gapColor: 0xa8977e }, 1.6, 0.8),
      marble: tiled({ cols: 2, rows: 2, offset: 0, colors: [0xe6d8c3, 0xe0d0b8, 0xe9ddca], gap: 0.0015, gapColor: 0xb7a588 }, 2, 0.22),
      zellige: tiled({ cols: 8, rows: 8, offset: 0, colors: [0x5a7d68, 0x658a73, 0x50725e, 0x718f7b], gap: 0.006, gapColor: 0xd9cdb9 }, 0.8, 0.25),
      poolTile: tiled({ cols: 8, rows: 8, offset: 0, colors: [0x7fc0bb, 0x8accc4, 0x74b4b2], gap: 0.005, gapColor: 0xd6e6e0 }, 1.2, 0.4),
      travertine: std({ map: travertine, roughness: 0.6 }), travertineRough: std({ map: travertine, color: 0xe8ddd0, roughness: 0.95 }),
      oak: wood(0xbd9468, 0.6), walnut: wood(0x6f4a31, 0.55), teak: wood(0xa57548, 0.75),
      linen: linen(0xeee5d6), linenSand: linen(0xd3bfa1), linenForest: linen(0x3f5f4b), linenTerra: linen(0xbd6a48), linenGrey: linen(0x8d8578), linenDark: linen(0x4a4741),
      brass: std({ color: 0xcfa348, metalness: 0.9, roughness: 0.32 }), black: std({ color: 0x2b2a28, roughness: 0.5, metalness: 0.3 }),
      chrome: std({ color: 0xd8d4cc, metalness: 0.9, roughness: 0.2 }), ceramic: std({ color: 0xf6f1e8, roughness: 0.3 }), clay: std({ map: tx(128, mottled(0xa9583a, 0.25, 6), 0.5) }),
      cabinet: std({ color: 0x4c6a58, roughness: 0.6 }), cabinetLight: std({ color: 0xe9dfce, roughness: 0.6 }), darkGlass: std({ color: 0x3a4a4a, roughness: 0.12, metalness: 0.4 }),
      paper: std({ color: 0xf5eee2 }), bookA: std({ color: 0xb35c3b }), bookB: std({ color: 0x2c4d38 }), soil: std({ color: 0x4a3526 }), bark: wood(0x8a7058, 1),
      glow: glow(0xffdba6, 1.7), led: glow(0xffc870, 2.2), fire: glow(0xff7a2c, 1.1),
      glass: std({ color: 0xdfeeea, transparent: true, opacity: 0.1, roughness: 0.04, depthWrite: false }),
      curtain: std({ color: 0xfdf7ec, transparent: true, opacity: 0.86, side: T.DoubleSide, roughness: 1 }),
      grass: std({ map: tx(512, (u, v) => { const a = fbm(u, v, 90, 90, 2), b = fbm(u, v, 4, 4, 3), k = 0.62 + 0.55 * a + 0.2 * b; return [116 * k, 142 * k, 70 * k]; }, 2.2), roughness: 1 }),
      water: std({ color: 0x3f9a9c, transparent: true, opacity: 0.66, roughness: 0.06, metalness: 0.1, normalMap: ripples, normalScale: new T.Vector2(0.35, 0.35) }),
      foliage: std({ vertexColors: true, side: T.DoubleSide, roughness: 0.75 }),
      ao: shadowy(aoTex), blob: shadowy(blobTex),
    };
    // the underside of a leaf is lit like the top, which keeps plants from going black
    M.glass.userData.noShadow = M.water.userData.noShadow = M.curtain.userData.noShadow = true;
    return M;
  }

  // flat coverings from a drawing (art, rugs, the logo)
  const artCache = {};
  function drawn(key, w, h, paint, opts) {
    if (!artCache[key]) {
      const c = canvasOf(w, h); paint(c.getContext("2d"), w, h);
      const m = new T.MeshStandardMaterial(Object.assign({ map: tex(c, 0), roughness: 0.95 }, opts));
      m.userData = { rawUV: true };
      artCache[key] = m;
    }
    return artCache[key];
  }

  /* ---------- a builder: one per tour ---------- */
  function Builder() {
    materials(); seed = 7;
    const batches = new Map();           // geometry is merged per material, so the whole home is a handful of draws
    const solids = [];                   // rectangles the visitor can't walk through
    const lights = [];
    const fol = { pos: [], nor: [], col: [] };
    let layer = "main", S = new T.Matrix4();
    const v3 = new T.Vector3(), nm = new T.Matrix4();

    function at(x, y, z, ry, fn) { const keep = S; S = keep.clone().multiply(new T.Matrix4().makeRotationY(ry || 0).setPosition(x, y, z)); fn(); S = keep; }
    function on(name, fn) { const keep = layer; layer = name; fn(); layer = keep; }

    // texture coordinates in metres, chosen by the way each face points
    function metreUV(g) {
      const p = g.attributes.position, uv = new Float32Array(p.count * 2), a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3();
      for (let i = 0; i < p.count; i += 3) {
        a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1).sub(a); c.fromBufferAttribute(p, i + 2).sub(a); b.cross(c);
        const ax = Math.abs(b.x), ay = Math.abs(b.y), az = Math.abs(b.z);
        for (let k = i; k < i + 3; k++) {
          const X = p.getX(k), Y = p.getY(k), Z = p.getZ(k);
          const [u, v] = ay >= ax && ay >= az ? [X, Z] : ax >= az ? [Z, Y] : [X, Y];
          uv[k * 2] = u; uv[k * 2 + 1] = v;
        }
      }
      g.setAttribute("uv", new T.BufferAttribute(uv, 2));
    }

    function put(geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
      const g = geo.index ? geo.toNonIndexed() : geo.clone();
      for (const k of Object.keys(g.attributes)) if (!["position", "normal", "uv"].includes(k)) g.deleteAttribute(k);
      g.morphAttributes = {}; g.clearGroups && g.clearGroups();
      if (!mat.userData.rawUV) metreUV(g);
      nm.makeRotationFromEuler(new T.Euler(rx, ry, rz)).setPosition(x, y, z).premultiply(S);
      g.applyMatrix4(nm);
      const key = layer + "|" + mat.uuid;
      if (!batches.has(key)) batches.set(key, { layer, mat, list: [] });
      batches.get(key).list.push(g);
    }
    const box = (w, h, d, mat, x, y, z, rx, ry, rz) => put(new T.BoxGeometry(w, h, d), mat, x, y, z, rx, ry, rz);       // centred
    const slab = (w, h, d, mat, x, y, z) => box(w, h, d, mat, x, y + h / 2, z);                                        // stands on y
    const soft = (w, h, d, mat, x, y, z, r = 0.06, rx, ry, rz) => put(new T.RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), mat, x, y, z, rx, ry, rz);
    const cyl = (r1, r2, h, mat, x, y, z, seg = 24, rx, ry, rz) => put(new T.CylinderGeometry(r1, r2, h, seg), mat, x, y, z, rx, ry, rz);
    const ball = (r, mat, x, y, z) => put(new T.SphereGeometry(r, 20, 14), mat, x, y, z);
    const lathe = (pts, mat, x, y, z) => put(new T.LatheGeometry(pts.map((p) => new T.Vector2(p[0], p[1])), 32), mat, x, y, z);

    function solid(w, d, x = 0, z = 0, tall = 0) {
      let a = Infinity, b = Infinity, c = -Infinity, e = -Infinity;
      for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { v3.set(x + i * w / 2, 0, z + j * d / 2).applyMatrix4(S); a = Math.min(a, v3.x); b = Math.min(b, v3.z); c = Math.max(c, v3.x); e = Math.max(e, v3.z); }
      solids.push([a, b, c, e, tall]); // tall = also hides the signposts behind it
    }
    function blob(w, d, x = 0, z = 0) { put(new T.PlaneGeometry(w, d), M.blob, x, 0.024, z, -PI / 2); }
    function lamp(x, y, z, power, reach, color = 0xffd6a0) { v3.set(x, y, z).applyMatrix4(S); lights.push({ p: v3.clone(), power, reach, color, layer }); }

    /* ----- structure ----- */
    function floor(x1, z1, x2, z2, mat, y = 0, th = 0.12) { box(x2 - x1, th, z2 - z1, mat, (x1 + x2) / 2, y - th / 2, (z1 + z2) / 2); }
    function floorWithHole(x1, z1, x2, z2, h, mat, y, th) {
      floor(x1, z1, x2, h[1], mat, y, th); floor(x1, h[3], x2, z2, mat, y, th);
      floor(x1, h[1], h[0], h[3], mat, y, th); floor(h[2], h[1], x2, h[3], mat, y, th);
    }
    function pool(x1, z1, x2, z2, depth = 1.2, level = -0.1) {
      const w = x2 - x1, d = z2 - z1, cx = (x1 + x2) / 2, cz = (z1 + z2) / 2;
      box(w, 0.1, d, M.poolTile, cx, -depth - 0.05, cz);
      box(0.1, depth, d, M.poolTile, x1 - 0.05, -depth / 2 - 0.03, cz); box(0.1, depth, d, M.poolTile, x2 + 0.05, -depth / 2 - 0.03, cz);
      box(w, depth, 0.1, M.poolTile, cx, -depth / 2 - 0.03, z1 - 0.05); box(w, depth, 0.1, M.poolTile, cx, -depth / 2 - 0.03, z2 + 0.05);
      put(new T.PlaneGeometry(w, d), M.water, cx, level, cz, -PI / 2);
      for (const [a, b, c, e] of [[w + 0.7, 0.35, cx, z1 - 0.175], [w + 0.7, 0.35, cx, z2 + 0.175], [0.35, d, x1 - 0.175, cz], [0.35, d, x2 + 0.175, cz]]) box(a, 0.07, b, M.travertine, c, 0.005, e);
      solid(w, d, cx, cz);
    }

    // outline of an opening, from its left foot over the arch to its right foot
    const archOf = (o) => { const r = o.w / 2, rise = o.arch === false ? 0 : Math.min(r, o.rise || r); return { r, rise, spring: o.h - rise }; };
    function trace(p, cx, o, grow, base) {
      const { r, rise, spring } = archOf(o), R = r + grow;
      p.lineTo(cx - R, spring + (rise ? 0 : grow));
      if (rise) p.absellipse(cx, spring, R, rise + grow, PI, 0, true); else p.lineTo(cx + R, spring + grow);
      p.lineTo(cx + R, base);
    }
    const extr = (s, d) => new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 20 });

    /* a wall from (x1,z1) to (x2,z2); openings are measured from its start.
       opening: {at, w, h, sill, arch, rise, glass, curtain, bars} */
    function wall(x1, z1, x2, z2, opt = {}) {
      const alongX = z1 === z2, L = alongX ? x2 - x1 : z2 - z1;
      const { h = 3, t = 0.2, mat = M.plaster, ops = [], y = 0, ao = true, frame = M.brass, walk = true } = opt;
      const doors = ops.filter((o) => !o.sill).sort((a, b) => a.at - b.at), wins = ops.filter((o) => o.sill);
      at(x1, y, z1, alongX ? 0 : -PI / 2, () => {
        const s = new T.Shape(); s.moveTo(0, 0);
        for (const o of doors) { s.lineTo(o.at - o.w / 2, 0); trace(s, o.at, o, 0, 0); }
        s.lineTo(L, 0); s.lineTo(L, h); s.lineTo(0, h); s.lineTo(0, 0);
        for (const o of wins) { const p = new T.Path(); p.moveTo(o.at - o.w / 2, o.sill); trace(p, o.at, o, 0, o.sill); p.lineTo(o.at - o.w / 2, o.sill); s.holes.push(p); }
        put(extr(s, t), mat, 0, 0, -t / 2);

        for (const o of ops) {
          const { r, rise, spring } = archOf(o), base = o.sill || 0;
          if (o.frame !== false) {
            const f = new T.Shape(); f.moveTo(o.at - r - 0.045, base); trace(f, o.at, o, 0.045, base);
            const q = r - 0.012, qr = rise - 0.012; // just inside the opening, so trim and wall never share a surface
            f.lineTo(o.at + q, base); f.lineTo(o.at + q, rise ? spring : spring - 0.012);
            if (rise) f.absellipse(o.at, spring, q, qr, 0, PI, false); else f.lineTo(o.at - q, spring - 0.012);
            f.lineTo(o.at - q, base); f.lineTo(o.at - r - 0.045, base);
            put(extr(f, t + 0.05), o.trim || frame, 0, 0, -t / 2 - 0.025);
            if (o.sill) box(o.w + 0.2, 0.05, t + 0.14, M.travertine, o.at, base - 0.02, 0);
          }
          if (o.glass) {
            const g = new T.Shape(); g.moveTo(o.at - r, base); trace(g, o.at, o, 0, base); g.lineTo(o.at - r, base);
            put(new T.ShapeGeometry(g, 20), o.glass === "dark" ? M.darkGlass : M.glass, 0, 0, 0);
            const n = o.bars ?? 1;
            for (let i = 1; i <= n; i++) { const dx = -r + (o.w * i) / (n + 1), top = spring + (rise ? rise * Math.sqrt(1 - (dx / r) ** 2) : 0); box(0.035, top - base, 0.05, frame, o.at + dx, (top + base) / 2, 0); }
            if (rise) box(o.w, 0.035, 0.05, frame, o.at, spring, 0);
          }
          if (o.curtain) at(o.at, 0, o.curtain * (t / 2 + 0.16), 0, () => { for (const k of [-1, 1]) drape(k * (r + 0.28), 0.62, o.h + 0.2); cyl(0.014, 0.014, o.w + 1.5, M.brass, 0, o.h + 0.2, 0, 8, 0, 0, PI / 2); });
        }
        // what blocks walking, and the soft shading where walls meet floors and ceilings
        let from = 0; const runs = [];
        for (const o of doors) { if (o.glass) continue; runs.push([from, o.at - o.w / 2]); from = o.at + o.w / 2; }
        runs.push([from, L]);
        for (const [a, b] of runs) if (walk && b - a > 0.01) solid(b - a, t, (a + b) / 2, 0, 1);
        if (ao) {
          let f2 = 0; const full = [];
          for (const o of doors) { full.push([f2, o.at - o.w / 2]); f2 = o.at + o.w / 2; }
          full.push([f2, L]);
          for (const [a, b] of full) if (b - a > 0.05) for (const k of [-1, 1]) {
            put(new T.PlaneGeometry(b - a, 0.55), M.ao, (a + b) / 2, 0.012, k * (t / 2 + 0.275), -PI / 2, 0, k > 0 ? PI : 0);
            put(new T.PlaneGeometry(b - a, 0.35), M.ao, (a + b) / 2, 0.175, k * (t / 2 + 0.006), k > 0 ? 0 : 0, k > 0 ? 0 : PI, 0);
          }
          for (const k of [-1, 1]) put(new T.PlaneGeometry(L, 0.45), M.ao, L / 2, h - 0.225, k * (t / 2 + 0.006), 0, k > 0 ? 0 : PI, PI);
        }
      });
    }
    function drape(x, w, h) {
      const g = new T.PlaneGeometry(w, h, 36, 1), p = g.attributes.position;
      for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin((p.getX(i) / w) * PI * 11) * 0.045);
      g.computeVertexNormals(); put(g, M.curtain, x, h / 2 + 0.01, 0);
    }
    // ceiling + roof; hidden in the floor-plan view
    function roof(x1, z1, x2, z2, h = 3, o = {}) {
      on("roof", () => {
        const e = o.over ?? 0.35, w = x2 - x1, d = z2 - z1, cx = (x1 + x2) / 2, cz = (z1 + z2) / 2;
        box(w + e * 2, 0.28, d + e * 2, M.white, cx, h + 0.14, cz);
        box(w + e * 2 + 0.12, 0.08, d + e * 2 + 0.12, o.trim || M.terracotta, cx, h + 0.32, cz);
        if (o.beams) for (let i = 0; i < o.beams; i++) { const k = (i + 0.5) / o.beams; o.along === "x" ? box(w - 0.2, 0.16, 0.13, M.oak, cx, h - 0.08, z1 + d * k) : box(0.13, 0.16, d - 0.2, M.oak, x1 + w * k, h - 0.08, cz); }
      });
    }
    function column(x, z, h = 2.9, r = 0.16, mat = M.travertine) {
      slab(r * 3, 0.14, r * 3, mat, x, 0, z); cyl(r * 0.88, r, h - 0.34, mat, x, h / 2, z, 28);
      put(new T.TorusGeometry(r * 1.04, 0.035, 10, 28), mat, x, 0.18, z, PI / 2); put(new T.TorusGeometry(r * 0.98, 0.035, 10, 28), mat, x, h - 0.2, z, PI / 2);
      slab(r * 2.9, 0.16, r * 2.9, mat, x, h - 0.16, z); blob(r * 5, r * 5, x, z); solid(r * 2.6, r * 2.6, x, z);
    }

    /* ----- furniture (each is placed with at()) ----- */
    function legs(w, d, h, mat, r = 0.022) { for (const i of [-1, 1]) for (const j of [-1, 1]) cyl(r, r * 0.8, h, mat, i * w / 2, h / 2, j * d / 2, 10); }
    function cushion(x, y, z, mat, s = 0.46, tilt = -0.25, ry = 0) { soft(s, s, 0.16, mat, x, y, z, 0.075, tilt, ry, rr(-0.06, 0.06)); }
    function sofa(w = 2.4, fab = M.linen, pil = [M.linenTerra, M.linenForest]) {
      const d = 0.98, n = Math.max(1, Math.round((w - 0.4) / 0.85)), cw = (w - 0.44) / n;
      blob(w + 0.5, d + 0.5); solid(w, d); legs(w - 0.25, d - 0.25, 0.12, M.walnut, 0.03);
      soft(w, 0.24, d, fab, 0, 0.24, 0, 0.07);
      soft(w, 0.6, 0.24, fab, 0, 0.5, -d / 2 + 0.12, 0.1);
      for (const k of [-1, 1]) soft(0.22, 0.46, d, fab, k * (w / 2 - 0.11), 0.4, 0, 0.1);
      for (let i = 0; i < n; i++) { const x = -w / 2 + 0.22 + cw * (i + 0.5); soft(cw - 0.015, 0.19, d - 0.28, fab, x, 0.43, 0.1, 0.075); soft(cw - 0.03, 0.44, 0.2, fab, x, 0.7, -0.2, 0.09, -0.2); }
      cushion(-w / 2 + 0.48, 0.73, 0.02, pil[0], 0.48, -0.32, 0.18); if (pil[1]) cushion(w / 2 - 0.48, 0.73, 0.02, pil[1], 0.48, -0.32, -0.18);
      if (n > 2) cushion(-w / 2 + 0.86, 0.69, 0.1, M.linenSand, 0.4, -0.35, 0.1);
    }
    function armchair(fab = M.linenSand) {
      blob(1.15, 1.15); solid(0.8, 0.8); cyl(0.3, 0.34, 0.1, M.walnut, 0, 0.05, 0);
      cyl(0.41, 0.39, 0.3, fab, 0, 0.25, 0, 32);
      // wrap-around back: a thick arc, open at the front
      const s = new T.Shape(); s.absarc(0, 0, 0.4, -0.75, PI + 0.75, false); s.absarc(0, 0, 0.3, PI + 0.75, -0.75, true);
      put(new T.ExtrudeGeometry(s, { depth: 0.32, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.06, bevelSegments: 5, curveSegments: 30 }), fab, 0, 0.36, 0, -PI / 2);
      soft(0.56, 0.16, 0.56, fab, 0, 0.45, 0.05, 0.075);
    }
    function pouf(r = 0.42, fab = M.linenSand) { blob(r * 2.7, r * 2.7); solid(r * 1.8, r * 1.8); lathe([[0, 0.02], [r * 0.9, 0.02], [r, 0.1], [r, 0.3], [r * 0.9, 0.4], [0, 0.43]], fab); }
    function coffeeTable(r = 0.52, mat = M.travertine) { blob(r * 2.6, r * 2.6); solid(r * 1.8, r * 1.8); cyl(r * 0.5, r * 0.62, 0.28, mat, 0, 0.14, 0, 36); cyl(r, r, 0.07, mat, 0, 0.315, 0, 48); books(-0.12, 0.35, 0.05); bowl(0.2, 0.35, -0.08); }
    function books(x, y, z, ry = 0.25) { box(0.32, 0.035, 0.23, M.bookB, x, y + 0.018, z, 0, ry); box(0.28, 0.03, 0.2, M.paper, x, y + 0.05, z, 0, ry - 0.15); box(0.25, 0.03, 0.18, M.bookA, x, y + 0.08, z, 0, ry + 0.1); }
    function bowl(x, y, z, s = 1, mat = M.ceramic) { lathe([[0, 0], [0.05 * s, 0], [0.13 * s, 0.05 * s], [0.155 * s, 0.1 * s], [0.14 * s, 0.1 * s], [0.11 * s, 0.05 * s], [0, 0.02 * s]], mat, x, y, z); }
    function vase(x, y, z, s = 1, mat = M.ceramic, stems = 7) {
      lathe([[0, 0], [0.07 * s, 0], [0.12 * s, 0.1 * s], [0.11 * s, 0.2 * s], [0.045 * s, 0.28 * s], [0.055 * s, 0.33 * s], [0.04 * s, 0.33 * s]], mat, x, y, z);
      for (let i = 0; i < stems; i++) { const a = rr(0, 6.3), l = rr(0.3, 0.55) * s, tx = Math.cos(a) * l * 0.45, tz = Math.sin(a) * l * 0.45; for (let k = 0.35; k <= 1; k += 0.09) leafQuad(x + tx * k, y + 0.3 * s + l * k, z + tz * k, 0.05 * s, 0.1 * s, [0.42, 0.52, 0.34]); }
    }
    function rug(w, d, style = "a") {
      const m = drawn("rug" + style + (w > d), 512, 384, (x, W, H) => {
        const pal = { a: ["#e9dcc6", "#b9694a", "#cfae86"], b: ["#dccab0", "#3f5f4b", "#a98d68"], c: ["#efe6d8", "#c9a24a", "#d9c3a2"] }[style];
        x.fillStyle = pal[0]; x.fillRect(0, 0, W, H);
        x.strokeStyle = pal[1]; x.lineWidth = 7; x.strokeRect(20, 20, W - 40, H - 40); x.strokeStyle = pal[2]; x.lineWidth = 3; x.strokeRect(34, 34, W - 68, H - 68);
        for (let i = 0; i < 4; i++) { const cx = 104 + i * 102; for (let k = 3; k > 0; k--) { x.beginPath(); x.ellipse(cx, H / 2 + 52, 15 * k, 34 * k, 0, PI, 0); x.strokeStyle = k % 2 ? pal[1] : pal[2]; x.lineWidth = 4; x.stroke(); } }
        for (let i = 0; i < 9000; i++) { x.fillStyle = `rgba(${rnd() > 0.5 ? "255,250,240" : "70,45,30"},${rnd() * 0.1})`; x.fillRect(rnd() * W, rnd() * H, 2, 2); }
      });
      const g = new T.PlaneGeometry(w, d); put(g, m, 0, 0.018, 0, -PI / 2);
    }
    function roundRug(r, style) {
      const m = drawn("rrug", 512, 512, (x) => { for (let i = 24; i > 0; i--) { x.fillStyle = i % 2 ? "#cdb795" : "#bfa682"; x.beginPath(); x.arc(256, 256, i * 10.6, 0, 7); x.fill(); } });
      put(new T.CircleGeometry(r, 64), m, 0, 0.018, 0, -PI / 2);
    }
    function chair(fab = M.linen, wood = M.oak) {
      solid(0.46, 0.46); blob(0.7, 0.7); legs(0.38, 0.38, 0.44, wood); soft(0.48, 0.08, 0.47, fab, 0, 0.47, 0, 0.035);
      for (const k of [-1, 1]) cyl(0.016, 0.02, 0.44, wood, k * 0.2, 0.68, -0.21, 10, -0.1);
      soft(0.46, 0.24, 0.05, fab, 0, 0.8, -0.235, 0.024, -0.1);
    }
    function diningRound(r = 0.68, n = 4) { blob(r * 2.4, r * 2.4); solid(r * 1.7, r * 1.7); cyl(0.2, 0.34, 0.7, M.travertine, 0, 0.35, 0, 36); cyl(r, r, 0.045, M.oak, 0, 0.735, 0, 56); vase(0, 0.757, 0, 1); for (let i = 0; i < n; i++) { const a = (i / n) * 2 * PI + PI / 4; at(Math.sin(a) * (r + 0.24), 0, Math.cos(a) * (r + 0.24), a + PI, () => chair()); } }
    function diningLong(w = 2.4, per = 3) {
      blob(w + 0.3, 1.4); solid(w, 0.95); slab(w, 0.055, 0.98, M.oak, 0, 0.715, 0);
      for (const k of [-1, 1]) slab(0.12, 0.715, 0.7, M.travertine, k * (w / 2 - 0.45), 0, 0);
      vase(0, 0.77, 0, 1.05); bowl(-w * 0.28, 0.77, 0.05, 1.1, M.clay);
      for (let i = 0; i < per; i++) { const x = -w / 2 + (w / per) * (i + 0.5); at(x, 0, -0.68, 0, () => chair()); at(x, 0, 0.68, PI, () => chair()); }
    }
    function stool() { cyl(0.18, 0.17, 0.07, M.linenSand, 0, 0.66, 0); legs(0.24, 0.24, 0.63, M.brass, 0.012); put(new T.TorusGeometry(0.165, 0.009, 8, 24), M.brass, 0, 0.25, 0, PI / 2); blob(0.55, 0.55); solid(0.34, 0.34); }
    function island(w = 2.4, n = 3) {
      blob(w + 0.5, 1.4); solid(w, 0.95); slab(w - 0.1, 0.1, 0.66, M.black, 0, 0, -0.06); slab(w - 0.04, 0.78, 0.7, M.travertineRough, 0, 0.1, -0.08); slab(w + 0.06, 0.05, 1.0, M.travertine, 0, 0.88, 0);
      bowl(-w * 0.26, 0.93, 0, 1.3, M.clay); vase(w * 0.3, 0.93, -0.1, 0.9); for (let i = 0; i < n; i++) at(-w / 2 + (w / n) * (i + 0.5), 0, 0.72, 0, stool);
    }
    // kitchen along a wall: backs onto z=0, faces +z
    function kitchen(w = 4.4, h = 2.9) {
      const tall = 1.25, run = w - tall; solid(w, 0.66, w / 2, 0.33); blob(w + 0.3, 1.1, w / 2, 0.4);
      for (let i = 0; i < 2; i++) { slab(tall / 2 - 0.01, 2.3, 0.62, M.cabinet, tall / 4 + (i * tall) / 2, 0.08, 0.31); box(0.018, 0.5, 0.025, M.brass, tall / 2 + (i ? 0.06 : -0.06), 1.2, 0.64); }
      slab(run, 0.08, 0.54, M.black, tall + run / 2, 0, 0.27);
      const n = Math.round(run / 0.6), cw = run / n;
      for (let i = 0; i < n; i++) { const x = tall + cw * (i + 0.5); slab(cw - 0.012, 0.78, 0.6, M.cabinet, x, 0.08, 0.3); box(cw * 0.42, 0.018, 0.025, M.brass, x, 0.76, 0.615); }
      slab(run + 0.02, 0.045, 0.66, M.travertine, tall + run / 2, 0.86, 0.33);
      box(run, h - 0.95, 0.02, M.zellige, tall + run / 2, (h + 0.9) / 2, 0.012);
      const hx = tall + run * 0.62; // hood + hob
      slab(0.62, 0.012, 0.5, M.black, hx, 0.905, 0.32);
      const s = new T.Shape(); s.moveTo(-0.5, 0); s.lineTo(0.5, 0); s.quadraticCurveTo(0.24, 0.3, 0.22, h - 1.72); s.lineTo(-0.22, h - 1.72); s.quadraticCurveTo(-0.24, 0.3, -0.5, 0); put(extr(s, 0.44), M.plaster, hx, 1.72, 0.02); box(1.04, 0.05, 0.48, M.brass, hx, 1.72, 0.25);
      for (const y of [1.45, 1.82]) { const sw = run * 0.36; box(sw, 0.035, 0.24, M.oak, tall + sw / 2 + 0.08, y, 0.14); for (let i = 0; i < 4; i++) i % 2 ? bowl(tall + 0.25 + i * sw * 0.23, y + 0.02, 0.14, 0.7) : cyl(0.045, 0.04, 0.13, i ? M.clay : M.ceramic, tall + 0.25 + i * sw * 0.23, y + 0.085, 0.14, 18); }
      const sx = tall + run * 0.22; slab(0.56, 0.01, 0.4, M.chrome, sx, 0.9, 0.34); cyl(0.014, 0.014, 0.3, M.brass, sx, 1.05, 0.12, 10); put(new T.TorusGeometry(0.08, 0.013, 8, 18, PI), M.brass, sx, 1.2, 0.2, 0, PI / 2); vase(w - 0.25, 0.905, 0.25, 0.8, M.clay);
    }
    function pendant(x, z, top, y, kind = "dome") {
      on("roof", () => { cyl(0.006, 0.006, top - y, M.black, x, (top + y) / 2, z, 6); });
      if (kind === "tube") { cyl(0.045, 0.045, 0.62, M.brass, x, y, z, 20); cyl(0.036, 0.036, 0.01, M.glow, x, y - 0.312, z, 16); }
      else if (kind === "globe") { ball(0.15, M.glow, x, y, z); cyl(0.05, 0.05, 0.06, M.brass, x, y + 0.16, z); }
      else { lathe([[0.03, 0.2], [0.1, 0.18], [0.2, 0.08], [0.24, 0], [0.225, 0], [0.18, 0.07], [0.03, 0.17]], M.linenSand, x, y, z); ball(0.06, M.glow, x, y + 0.06, z); }
    }
    function floorLamp() { cyl(0.15, 0.16, 0.03, M.travertine, 0, 0.015, 0); cyl(0.012, 0.012, 1.5, M.brass, 0, 0.76, 0, 10); lathe([[0.13, 0.3], [0.21, 0], [0.205, 0], [0.125, 0.3]], M.linen, 0, 1.42, 0); ball(0.07, M.glow, 0, 1.53, 0); lamp(0, 1.5, 0, 3.5, 4.5); blob(0.5, 0.5); solid(0.3, 0.3); }
    function tableLamp(x, y, z) { lathe([[0, 0], [0.06, 0], [0.09, 0.09], [0.05, 0.2], [0.015, 0.24]], M.clay, x, y, z); lathe([[0.1, 0.17], [0.15, 0], [0.145, 0], [0.095, 0.17]], M.linen, x, y + 0.24, z); ball(0.045, M.glow, x, y + 0.3, z); lamp(x, y + 0.36, z, 1.8, 3); }
    // headboard at the back (-z), foot towards +z
    function bed(w = 1.8, throwMat = M.linenTerra) {
      const L = 2.1; blob(w + 0.6, L + 0.5); solid(w + 0.1, L);
      slab(w + 0.14, 0.24, L + 0.05, M.oak, 0, 0.07, 0); soft(w, 0.28, L - 0.04, M.ceramic, 0, 0.42, 0.01, 0.08); soft(w + 0.07, 0.17, L * 0.7, M.linen, 0, 0.53, 0.32, 0.08); soft(w + 0.1, 0.18, 0.55, throwMat, 0, 0.535, 0.74, 0.08);
      const n = 7; for (let i = 0; i < n; i++) soft((w + 0.5) / n - 0.01, 1.0, 0.12, M.linenSand, -(w + 0.5) / 2 + ((w + 0.5) / n) * (i + 0.5), 0.72, -L / 2 - 0.05, 0.05);
      for (const k of [-1, 1]) { soft(w / 2 - 0.1, 0.42, 0.17, M.linen, k * w / 4, 0.77, -0.82, 0.08, -0.45); soft(w / 2 - 0.2, 0.36, 0.15, M.linenSand, k * w / 4, 0.77, -0.64, 0.07, -0.5); }
      soft(0.55, 0.28, 0.14, throwMat, 0, 0.74, -0.48, 0.065, -0.5);
      for (const k of [-1, 1]) at(k * (w / 2 + 0.38), 0, -L / 2 + 0.25, 0, () => { slab(0.46, 0.4, 0.4, M.oak, 0, 0.1, 0); box(0.14, 0.015, 0.02, M.brass, 0, 0.32, 0.205); legs(0.36, 0.3, 0.1, M.brass, 0.014); solid(0.46, 0.42); blob(0.7, 0.7); tableLamp(0, 0.5, 0); });
    }
    function bench(w = 1.4, fab = M.linenSand) { soft(w, 0.14, 0.42, fab, 0, 0.42, 0, 0.06); legs(w - 0.2, 0.28, 0.36, M.oak); blob(w + 0.3, 0.7); solid(w, 0.42); }
    function wardrobe(w = 2.4, h = 2.5) { slab(w, h, 0.6, M.cabinetLight, 0, 0, 0.3); const n = Math.round(w / 0.6); for (let i = 1; i < n; i++) box(0.008, h - 0.1, 0.01, M.linenGrey, -w / 2 + (w / n) * i, h / 2, 0.602); for (let i = 0; i < n; i++) box(0.018, 0.4, 0.025, M.brass, -w / 2 + (w / n) * (i + (i % 2 ? 0.12 : 0.88)), 1.1, 0.615); solid(w, 0.6, 0, 0.3); blob(w + 0.2, 1, 0, 0.45); }
    function consoleTable(w = 1.3) { slab(w, 0.05, 0.36, M.oak, 0, 0.78, 0); for (const k of [-1, 1]) { const g = new T.Shape(); g.moveTo(-0.17, 0); g.lineTo(0.17, 0); g.lineTo(0.17, 0.78); g.lineTo(-0.17, 0.78); put(extr(g, 0.05), M.oak, k * (w / 2 - 0.12) - 0.025, 0, 0, 0, PI / 2); } solid(w, 0.4); blob(w + 0.2, 0.6); vase(-w * 0.28, 0.83, 0, 1.05, M.clay); books(w * 0.2, 0.83, 0); }
    function art(w, h, style, x, y, z) {
      const m = drawn("art" + style, 384, 512, (c, W, H) => {
        const f = { a: ["#efe2cd", "#b35c3b", "#d4af37", "#2c4d38"], b: ["#e6d7c3", "#2c4d38", "#b35c3b", "#f5eee2"], c: ["#f4ece0", "#d4af37", "#2c4d38", "#b35c3b"] }[style];
        c.fillStyle = f[0]; c.fillRect(0, 0, W, H);
        const arch = (cx, b, r, t, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(cx - r, b); c.lineTo(cx - r, t + r); c.arc(cx, t + r, r, PI, 0); c.lineTo(cx + r, b); c.fill(); };
        arch(W * 0.42, H * 0.84, 104, H * 0.26, f[1]); arch(W * 0.42, H * 0.84, 62, H * 0.42, f[0]); arch(W * 0.68, H * 0.84, 58, H * 0.5, f[3]); c.fillStyle = f[2]; c.beginPath(); c.arc(W * 0.72, H * 0.24, 40, 0, 7); c.fill(); c.fillRect(W * 0.1, H * 0.84, W * 0.8, 5);
        for (let i = 0; i < 6000; i++) { c.fillStyle = `rgba(80,50,30,${rnd() * 0.07})`; c.fillRect(rnd() * W, rnd() * H, 2, 2); }
      });
      box(w + 0.07, h + 0.07, 0.03, M.oak, x, y, z + 0.015); put(new T.PlaneGeometry(w, h), m, x, y, z + 0.034);
    }
    function mirror(x, y, z, w = 0.8, h = 1.5) { const s = new T.Shape(); s.moveTo(-w / 2, 0); trace(s, 0, { w, h }, 0, 0); put(extr(s, 0.02), M.chrome, x, y, z); const f = new T.Shape(); f.moveTo(-w / 2 - 0.04, -0.04); trace(f, 0, { w, h }, 0.04, -0.04); put(extr(f, 0.015), M.brass, x, y, z); }
    function door(x, y, z, mat = M.cabinet) { const s = new T.Shape(); s.moveTo(-0.5, 0); trace(s, 0, { w: 1, h: 2.3 }, 0, 0); put(extr(s, 0.06), mat, x, y, z); const f = new T.Shape(); f.moveTo(-0.6, 0); trace(f, 0, { w: 1, h: 2.3 }, 0.1, 0); put(extr(f, 0.03), M.travertine, x, y, z); ball(0.035, M.brass, x + 0.38, 1.05, z + 0.1); }
    function fireplace(h = 3) { slab(1.9, h, 0.45, M.sand, 0, 0, 0.22); const s = new T.Shape(); s.moveTo(-0.5, 0); trace(s, 0, { w: 1, h: 0.9 }, 0, 0); put(extr(s, 0.02), M.black, 0, 0.35, 0.445); slab(2.2, 0.3, 0.7, M.travertine, 0, 0, 0.35); for (let i = 0; i < 5; i++) cyl(0.035, 0.04, 0.5, M.bark, rr(-0.2, 0.2), 0.42, 0.52, 10, 0, rr(-0.5, 0.5), PI / 2); for (let i = 0; i < 6; i++) put(new T.SphereGeometry(rr(0.035, 0.06), 8, 6), M.fire, rr(-0.22, 0.22), 0.48, 0.52); lamp(0, 0.8, 0.9, 4, 4, 0xff9a50); solid(2.2, 0.7, 0, 0.35); blob(2.5, 1.2, 0, 0.45); bowl(0.7, 0.3, 0.5, 1.2, M.clay); }
    function bathtub() { blob(2.2, 1.2); solid(1.75, 0.85); const o = (r, y) => [r, y]; const g = new T.LatheGeometry([o(0, 0), o(0.34, 0), o(0.4, 0.3), o(0.43, 0.58), o(0.4, 0.58), o(0.36, 0.3), o(0.3, 0.16), o(0, 0.14)].map((p) => new T.Vector2(...p)), 40); g.scale(2, 1, 1); put(g, M.ceramic); cyl(0.015, 0.015, 0.95, M.brass, 0, 0.47, -0.55, 10); cyl(0.013, 0.013, 0.26, M.brass, 0, 0.94, -0.42, 10, PI / 2); }

    /* ----- outdoors ----- */
    function lounger() { blob(1, 2.3); solid(0.7, 1.95); slab(0.68, 0.06, 1.95, M.teak, 0, 0.24, 0); legs(0.56, 1.7, 0.24, M.teak, 0.03); soft(0.64, 0.11, 1.28, M.linen, 0, 0.355, 0.31, 0.05); soft(0.64, 0.11, 0.75, M.linen, 0, 0.52, -0.58, 0.05, 0.55); soft(0.5, 0.11, 0.24, M.linenTerra, 0, 0.72, -0.72, 0.05, 0.55); }
    function parasol(h = 2.6, r = 1.5, mat = M.linen) { cyl(0.28, 0.3, 0.08, M.travertine, 0, 0.04, 0); cyl(0.028, 0.03, h, M.teak, 0, h / 2, 0, 12); const g = new T.CylinderGeometry(0.03, r, 0.5, 8, 1, true); put(g, mat, 0, h - 0.2, 0); const g2 = g.clone(); g2.scale(0.995, 0.99, 0.995); const ix = g2.index.array; for (let i = 0; i < ix.length; i += 3) { const a = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = a; } const n = g2.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i)); put(g2, mat, 0, h - 0.21, 0); ball(0.05, M.teak, 0, h + 0.07, 0); solid(0.5, 0.5); }
    function pergola(x1, z1, x2, z2, h = 2.7, mat = M.white, slats = 9) {
      for (const x of [x1, x2]) for (const z of [z1, z2]) { slab(0.28, h, 0.28, mat, x, 0, z); solid(0.28, 0.28, x, z); blob(0.7, 0.7, x, z); }
      on("roof", () => { for (const z of [z1, z2]) box(x2 - x1 + 0.28, 0.3, 0.28, mat, (x1 + x2) / 2, h + 0.15, z); for (const x of [x1, x2]) box(0.28, 0.3, z2 - z1, mat, x, h + 0.15, (z1 + z2) / 2); for (let i = 0; i < slats; i++) box(0.09, 0.15, z2 - z1 + 0.9, M.teak, x1 + ((x2 - x1) * (i + 0.5)) / slats, h + 0.375, (z1 + z2) / 2); });
    }
    function lantern(x, y, z, hang) { box(0.2, 0.02, 0.2, M.black, x, y, z); box(0.13, 0.22, 0.13, M.glow, x, y + 0.13, z); for (const i of [-1, 1]) for (const j of [-1, 1]) box(0.014, 0.28, 0.014, M.black, x + i * 0.085, y + 0.14, z + j * 0.085); cyl(0.02, 0.15, 0.1, M.black, x, y + 0.33, z, 4, 0, PI / 4); if (hang) cyl(0.007, 0.007, hang, M.black, x, y + 0.38 + hang / 2, z, 6); }
    function fountain(r = 0.9) { solid(r * 2, r * 2); blob(r * 2.8, r * 2.8); lathe([[0, 0], [r, 0], [r, 0.42], [r - 0.16, 0.42], [r - 0.16, 0.12], [0, 0.12]], M.travertine); put(new T.CircleGeometry(r - 0.15, 40), M.water, 0, 0.33, 0, -PI / 2); lathe([[0, 0.1], [0.13, 0.1], [0.09, 0.6], [0.12, 0.9], [0.42, 1.02], [0.45, 1.09], [0.4, 1.09], [0.1, 1], [0, 1]], M.travertine); put(new T.CircleGeometry(0.39, 32), M.water, 0, 1.075, 0, -PI / 2); lathe([[0, 1], [0.05, 1], [0.05, 1.35], [0.09, 1.42], [0, 1.48]], M.travertine); }

    /* ----- plants: thousands of small leaves written into one shape ----- */
    const A = new T.Vector3(), N = new T.Vector3(), nMat = { m: null };
    function vert(x, y, z, nx, ny, nz, c, k) {
      A.set(x, y, z).applyMatrix4(S); N.set(nx, ny, nz).transformDirection(S);
      fol.pos.push(A.x, A.y, A.z); fol.nor.push(N.x, N.y, N.z); fol.col.push(c[0] * k, c[1] * k, c[2] * k);
    }
    const green = [[0.075, 0.17, 0.055], [0.1, 0.22, 0.07], [0.14, 0.26, 0.08], [0.06, 0.14, 0.06]], olive = [[0.2, 0.25, 0.13], [0.15, 0.21, 0.1], [0.25, 0.3, 0.18]], lush = [[0.13, 0.27, 0.05], [0.2, 0.34, 0.07], [0.09, 0.22, 0.05]];
    const blooms = { pink: [0.75, 0.13, 0.24], terra: [0.72, 0.2, 0.08], white: [0.85, 0.8, 0.7], gold: [0.8, 0.48, 0.06] };
    // one leaf; the normal points the way the whole plant faces, for soft shading
    function leafQuad(x, y, z, w, l, c, n, k = 1) {
      const a = rr(0, 2 * PI), t = rr(-0.9, 0.9), ux = Math.cos(a), uz = Math.sin(a), dx = -uz * Math.cos(t), dy = Math.sin(t), dz = ux * Math.cos(t);
      const nn = n || [rr(-0.4, 0.4), 0.9, rr(-0.4, 0.4)], P = [[x - dx * l / 2, y - dy * l / 2, z - dz * l / 2], [x + ux * w / 2, y, z + uz * w / 2], [x + dx * l / 2, y + dy * l / 2, z + dz * l / 2], [x - ux * w / 2, y, z - uz * w / 2]];
      for (const i of [0, 1, 2, 0, 2, 3]) vert(...P[i], ...nn, c, k);
    }
    function cloud(x, y, z, rx, ry, rz, n, size, cols, flower, share = 0.08) {
      for (let i = 0; i < n; i++) {
        const u = rr(-1, 1), a = rr(0, 2 * PI), s = Math.sqrt(1 - u * u), d = Math.pow(rnd(), 0.28), nx = s * Math.cos(a), ny = u, nz = s * Math.sin(a);
        const f = flower && ny > -0.2 && d > 0.85 && rnd() < share * 3, c = f ? flower : pick(cols);
        leafQuad(x + nx * rx * d, y + ny * ry * d, z + nz * rz * d, size * rr(0.5, 0.8) * (f ? 0.8 : 1), size * rr(0.9, 1.5) * (f ? 0.6 : 1), c, [nx, ny * 0.8 + 0.45, nz], f ? 1 : (0.75 + 0.65 * d) * (0.8 + 0.3 * ny) * rr(0.85, 1.2));
      }
    }
    function bush(s = 0.5, flower, cols = green) { blob(s * 2.6, s * 2.6); cloud(0, s * 0.72, 0, s, s * 0.8, s, Math.round(1500 * Math.max(0.4, s)), 0.085, cols, flower); }
    function hedge(x1, z1, x2, z2, h = 1.6, far) {
      const w = Math.max(x2 - x1, 0.5), d = Math.max(z2 - z1, 0.5), cx = (x1 + x2) / 2, cz = (z1 + z2) / 2; solid(w, d, cx, cz);
      slab(w - 0.12, h - 0.06, d - 0.12, M.hedgeCore || (M.hedgeCore = new T.MeshStandardMaterial({ color: 0x35502a, roughness: 1 })), cx, 0, cz);
      const dens = far ? 45 : 110, sz = far ? 0.2 : 0.13;
      const face = (n, fn) => { for (let i = 0; i < n; i++) { const [p, q] = fn(); leafQuad(...p, sz * 0.7, sz * 1.3, pick(green), q, rr(0.8, 1.35)); } };
      face(w * d * dens, () => [[cx + rr(-w, w) / 2, h + rr(-0.05, 0.05), cz + rr(-d, d) / 2], [0, 1, 0]]);
      for (const k of [-1, 1]) { face(w * h * dens, () => [[cx + rr(-w, w) / 2, rr(0, h), cz + k * d / 2], [0, 0.5, k]]); face(d * h * dens, () => [[cx + k * w / 2, rr(0, h), cz + rr(-d, d) / 2], [k, 0.5, 0]]); }
    }
    function tree(h = 4, r = 1.5, cols = olive, n = 2200, flower) {
      const k = Math.min(1, h / 3.4); n *= k < 1 ? 1.3 : 2.2;
      blob(1, 1); solid(0.4, 0.4);
      const limb = (p, rad) => put(new T.TubeGeometry(new T.CatmullRomCurve3(p.map((q) => new T.Vector3(...q))), 10, rad, 8), M.bark), t = h - r;
      limb([[0, 0, 0], [0.07, t * 0.4, 0.05], [-0.04, t * 0.75, -0.03], [0, t, 0]], 0.1 * k * k);
      const lobes = 7; for (let i = 0; i < lobes; i++) { const a = (i / lobes) * 2 * PI + rr(0, 0.5), q = i === 0 ? 0 : r * 0.55, x = Math.cos(a) * q, z = Math.sin(a) * q, y = t + r * (i === 0 ? 0.75 : rr(0.1, 0.55)); limb([[0, t * 0.7, 0], [x * 0.4, t * 0.95, z * 0.4], [x, y, z]], 0.045 * k * k); const s = r * rr(0.5, 0.66); cloud(x, y, z, s, s * 0.8, s, n / lobes, 0.045 + 0.075 * k, cols, flower); }
    }
    function palm(h = 6, lean = 0.5) {
      const a = rr(0, 6.3), lx = Math.cos(a) * lean, lz = Math.sin(a) * lean; blob(1, 1); solid(0.4, 0.4);
      put(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(0, 0, 0), new T.Vector3(lx * 0.2, h * 0.4, lz * 0.2), new T.Vector3(lx, h, lz)]), 16, 0.13, 10), M.bark);
      for (let i = 0; i < 17; i++) { const b = (i / 17) * 2 * PI + rr(-0.15, 0.15), up = rr(0.2, 1.15), L = rr(1.9, 2.5); frond(lx, h, lz, b, up, L, lush); }
    }
    // a feathered palm leaf
    function frond(x, y, z, b, up, L, cols) {
      const cb = Math.cos(b), sb = Math.sin(b), c = pick(cols), seg = 26; let px = x, py = y, pz = z, e = up;
      for (let i = 1; i <= seg; i++) {
        const s = i / seg, st = L / seg; e -= (1.9 * s + 0.35) / seg * 1.5; px += Math.cos(e) * cb * st; pz += Math.cos(e) * sb * st; py += Math.sin(e) * st;
        const l = L * 0.27 * Math.sin(PI * Math.min(1, 0.14 + s * 0.84)) + 0.05, k = rr(0.75, 1.25);
        for (const q of [-1, 1]) { const ox = -sb * q, oz = cb * q, tx = px + ox * l * 0.8 + cb * l * 0.45, tz = pz + oz * l * 0.8 + sb * l * 0.45, ty = py - l * 0.38; const n = [ox * 0.35, 0.95, oz * 0.35]; vert(px - cb * 0.035, py, pz - sb * 0.035, ...n, c, k * 0.8); vert(px + cb * 0.035, py, pz + sb * 0.035, ...n, c, k * 0.8); vert(tx, ty, tz, ...n, c, k * 1.15); }
      }
    }
    // broad, glossy leaves like the plant in the ORIS lobby
    function broadleaf(s = 1, n = 11) {
      for (let i = 0; i < n; i++) {
        const b = (i / n) * 2 * PI * 1.618 * 3, cb = Math.cos(b), sb = Math.sin(b), L = s * rr(0.75, 1.15), W = L * 0.17, stem = s * rr(0.25, 0.75) * (1 - 0.3 * (i / n)), c = pick(green), seg = 10;
        let e = rr(1.15, 1.45), x = 0, y = 0, z = 0; const P = [[0, 0, 0, 0]];
        for (let j = 0; j < 4; j++) { const st = stem / 4; x += Math.cos(e) * cb * st; z += Math.cos(e) * sb * st; y += Math.sin(e) * st; P.push([x, y, z, 0.012 * s]); }
        for (let j = 1; j <= seg; j++) { const q = j / seg; e -= (0.14 + q * 0.18) * (i % 3 ? 1 : 0.5); const st = L / seg; x += Math.cos(e) * cb * st; z += Math.cos(e) * sb * st; y += Math.sin(e) * st; P.push([x, y, z, W * Math.pow(Math.sin(PI * Math.min(1, Math.pow(q, 0.75) * 0.985 + 0.01)), 0.8)]); }
        for (let j = 1; j < P.length; j++) { const p = P[j - 1], q = P[j], k = 0.8 + (0.5 * j) / P.length; for (const g of [-1, 1]) { const o = (r) => [r[0] - sb * g * r[3], r[1] + r[3] * 0.38, r[2] + cb * g * r[3]], a = o(p), d = o(q), nn = [sb * g * 0.35 + cb * 0.25, 0.9, -cb * g * 0.35 + sb * 0.25], kk = k * (g > 0 ? 1 : 1.3); for (const v of [p, q, a, a, q, d]) vert(v[0], v[1], v[2], ...nn, c, kk); } }
      }
    }
    function pot(r = 0.26, h = 0.5, mat = M.travertineRough) { lathe([[0, 0], [r * 0.72, 0], [r, h * 0.5], [r * 0.96, h * 0.85], [r * 0.86, h], [r * 0.76, h], [r * 0.78, h * 0.88], [0, h * 0.88]], mat); cyl(r * 0.77, r * 0.77, 0.01, M.soil, 0, h * 0.89, 0); blob(r * 3.2, r * 3.2); solid(r * 1.8, r * 1.8); }
    function potted(s = 1, kind = "leaf", mat) { const h = 0.48 * s; pot(0.27 * s, h, mat); at(0, h * 0.88, 0, 0, () => { if (kind === "leaf") broadleaf(1.05 * s); else if (kind === "palm") for (let i = 0; i < 12; i++) frond(0, 0.05, 0, i * 2.4, rr(0.7, 1.35), 1.15 * s, green); else { const k = solids.length; tree(1.6 * s, 0.5 * s, olive, 900); solids.length = k; } }); }
    function tufts(x1, z1, x2, z2, n, h = 0.35) { for (let i = 0; i < n; i++) { const x = rr(x1, x2), z = rr(z1, z2), c = pick(lush); for (let j = 0; j < 9; j++) { const a = rr(0, 6.3), l = h * rr(0.6, 1.2), ox = Math.cos(a), oz = Math.sin(a); vert(x - oz * 0.012, 0, z + ox * 0.012, 0, 1, 0, c, 0.6); vert(x + oz * 0.012, 0, z - ox * 0.012, 0, 1, 0, c, 0.6); vert(x + ox * l * 0.5, l, z + oz * l * 0.5, 0, 1, 0, c, 1.2); } } }
    function steps(x, z1, z2, w = 1.5, d = 0.55, gap = 0.28) { for (let z = z1; z < z2; z += d + gap) slab(w, 0.04, d, M.travertineRough, x, -0.012, z + d / 2); }
    function treeline(cx, cz, rad, n = 26) { for (let i = 0; i < n; i++) { const a = (i / n) * 2 * PI + rr(-0.08, 0.08), r = rad * rr(1, 1.3), s = rr(2, 3.6); cloud(cx + Math.cos(a) * r, s * 0.85, cz + Math.sin(a) * r, s * 1.35, s, s * 1.35, 750, 0.42, pick([green, olive, lush])); } }

    function finish() {
      const out = [];
      for (const b of batches.values()) {
        const g = T.mergeGeometries(b.list, false); b.list.forEach((x) => x.dispose());
        const m = new T.Mesh(g, b.mat), see = b.mat.userData; m.userData.layer = b.layer;
        m.castShadow = !see.flat && !see.noShadow; m.receiveShadow = !see.flat;
        if (see.flat) m.renderOrder = 1; if (b.mat === M.water) m.renderOrder = 2; if (b.mat === M.glass) m.renderOrder = 3;
        out.push(m);
      }
      const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(fol.pos, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(fol.nor, 3)); g.setAttribute("color", new T.Float32BufferAttribute(fol.col, 3));
      const m = new T.Mesh(g, M.foliage); m.castShadow = m.receiveShadow = true; m.userData.layer = "main"; out.push(m);
      return { meshes: out, solids, lights };
    }

    return { M, rr, pick, blooms, green, olive, lush, at, on, put, box, slab, soft, cyl, ball, lathe, solid, blob, lamp, floor, floorWithHole, pool, wall, roof, column, sofa, armchair, pouf, coffeeTable, books, bowl, vase, rug, roundRug, chair, diningRound, diningLong, island, kitchen, pendant, floorLamp, tableLamp, bed, bench, wardrobe, consoleTable, art, mirror, door, fireplace, bathtub, lounger, parasol, pergola, lantern, fountain, cloud, bush, hedge, tree, palm, broadleaf, pot, potted, tufts, steps, treeline, drawn, archShape(o, grow = 0) { const s = new T.Shape(); s.moveTo(-o.w / 2 - grow, 0); trace(s, 0, o, grow, 0); return s; }, extr, finish };
  }
  return { Builder, canvasOf };
})();
