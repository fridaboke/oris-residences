/* ============================================================
   ORIS 3D tour, part 3 of 3: the viewer.
   Draws the place, moves the visitor and runs the buttons.
   ============================================================ */
window.OrisTour = (function () {
  const T = window.THREE, EYE = 1.6, PI = Math.PI;
  const calm = matchMedia("(prefers-reduced-motion: reduce)"), touch = matchMedia("(pointer: coarse)").matches;
  const $ = (s) => document.querySelector("#tour " + s);
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2);

  let ren, cam, scene, sun, env, sky, place = null, builtKey = null, raf = 0, open = false, dirty = true, last = 0, ratio = 1, slow = 0;
  const me = { x: 0, z: 0, yaw: 0, pitch: 0, vy: 0, vp: 0 }, plan = { on: false, a: 0.5, e: 0.95, d: 20, t: 0 }, keys = {};
  let trip = null, guided = null, here = null, ring, labels = [];

  function setup() {
    if (ren) return;
    ren = new T.WebGLRenderer({ canvas: $("canvas"), antialias: true, powerPreference: "high-performance" });
    ren.toneMapping = T.ACESFilmicToneMapping; ren.toneMappingExposure = 0.92;
    ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFShadowMap; ren.shadowMap.autoUpdate = false;
    cam = new T.PerspectiveCamera(68, 1, 0.06, 260); cam.rotation.order = "YXZ";
    // one painted sky gives the background, the soft fill light and the reflections
    const c = window.OrisKit.canvasOf(1024, 512), x = c.getContext("2d"), g = x.createLinearGradient(0, 0, 0, 512);
    [[0, "#5f9bd0"], [0.28, "#8fbde0"], [0.44, "#cfe0e6"], [0.5, "#f4e8d4"], [0.52, "#cbbd98"], [1, "#a8916c"]].forEach((s) => g.addColorStop(...s)); x.fillStyle = g; x.fillRect(0, 0, 1024, 512);
    let s = 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 15; i++) { const cx = r() * 1024, cy = 95 + r() * 110, w = 40 + r() * 80; for (let j = 0; j < 26; j++) { const px = cx + (r() - 0.5) * w * 2, py = cy + (r() - 0.5) * w * 0.3, q = w * (0.14 + r() * 0.26); for (const o of [-1024, 0, 1024]) { const b = x.createRadialGradient(px + o, py, 0, px + o, py, q); b.addColorStop(0, "rgba(255,252,246,.17)"); b.addColorStop(1, "rgba(255,252,246,0)"); x.fillStyle = b; x.fillRect(px + o - q, py - q, q * 2, q * 2); } } }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
    sky = new T.Mesh(new T.SphereGeometry(200, 40, 24), new T.MeshBasicMaterial({ map: t, side: T.BackSide, fog: false, toneMapped: false }));
    const pm = new T.PMREMGenerator(ren), es = new T.Scene(); es.add(sky); env = pm.fromScene(es, 0.02, 1, 400).texture; pm.dispose();
    controls();
  }

  function build(key) {
    if (builtKey === key) return;
    if (scene) scene.traverse((o) => o.geometry && o !== sky && o.geometry.dispose());
    const k = window.OrisKit.Builder(); place = window.OrisScenes[key](k); const b = k.finish(); place.solids = b.solids;
    scene = new T.Scene(); scene.add(sky); scene.environment = env; scene.environmentIntensity = 0.62; scene.fog = new T.Fog(0xdfe3da, 45, 190);
    place.roof = []; for (const m of b.meshes) { scene.add(m); if (m.userData.layer === "roof") place.roof.push(m); }
    scene.add(new T.HemisphereLight(0xfff4e2, 0xc9a67e, 0.75));
    sun = new T.DirectionalLight(0xffe3bd, 4.1); const [cx, , cz] = place.centre, h = place.span * 0.72;
    const L = Math.hypot(...place.sun); sun.position.set(cx + (place.sun[0] / L) * 50, (place.sun[1] / L) * 50, cz + (place.sun[2] / L) * 50); sun.target.position.set(cx, 0, cz);
    sun.castShadow = true; sun.shadow.mapSize.setScalar(touch ? 2048 : 4096); Object.assign(sun.shadow.camera, { left: -h, right: h, top: h, bottom: -h, near: 5, far: 110 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; sun.shadow.radius = 2.5;
    scene.add(sun, sun.target);
    for (const l of b.lights.slice(0, touch ? 4 : 7)) { const p = new T.PointLight(l.color, l.power, l.reach, 1.6); p.position.copy(l.p); scene.add(p); }
    ring = new T.Mesh(new T.TorusGeometry(0.2, 0.014, 8, 40), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85, depthWrite: false })); ring.rotation.x = -PI / 2; ring.visible = false; scene.add(ring);
    k.M.water.envMap = env; k.M.water.envMapIntensity = 1.3; k.M.brass.envMapIntensity = 1.5; place.water && (place.ripples = k.M.water.normalMap);
    builtKey = key;
    // buttons and floor signs, one per named stop
    $(".t-stops").replaceChildren(); $(".t-labels").replaceChildren(); labels = [];
    for (const [id, s] of Object.entries(place.stops)) {
      if (!s[0]) continue;
      const chip = document.createElement("button"); chip.type = "button"; chip.textContent = s[0]; chip.onclick = () => { stopGuide(); goTo(id); }; $(".t-stops").append(chip);
      const sign = document.createElement("button"); sign.type = "button"; sign.tabIndex = -1; sign.className = "t-sign"; sign.innerHTML = "<i></i><span></span>"; sign.lastChild.textContent = s[0]; sign.onclick = chip.onclick; $(".t-labels").append(sign);
      labels.push({ id, chip, sign, s });
    }
  }

  /* ---------- moving around ---------- */
  const facing = (x, z, l) => ({ yaw: Math.atan2(-(l[0] - x), -(l[2] - z)), pitch: clamp(Math.atan2(l[1] - EYE, Math.hypot(l[0] - x, l[2] - z)), -0.5, 0.4) });
  function blocked(x, z, r = 0.22) {
    const b = place.bounds; if (x < b[0] + r || z < b[1] + r || x > b[2] - r || z > b[3] - r) return true;
    return place.solids.some((s) => x > s[0] - r && x < s[2] + r && z > s[1] - r && z < s[3] + r);
  }
  function clearTo(x1, z1, x2, z2, r) { // how far along the line you can walk, 0..1
    const n = Math.max(1, Math.ceil(Math.hypot(x2 - x1, z2 - z1) / 0.08));
    for (let i = 1; i <= n; i++) if (blocked(x1 + ((x2 - x1) * i) / n, z1 + ((z2 - z1) * i) / n, r)) return (i - 1) / n;
    return 1;
  }
  const hidden = (x1, z1, x2, z2) => place.solids.some((s) => { // is a wall in the way?
    if (!s[4]) return false; let a = 0, b = 1;
    for (const [p, d, lo, hi] of [[x1, x2 - x1, s[0], s[2]], [z1, z2 - z1, s[1], s[3]]]) { if (Math.abs(d) < 1e-6) { if (p < lo || p > hi) return false; continue; } let u = (lo - p) / d, v = (hi - p) / d; if (u > v) [u, v] = [v, u]; a = Math.max(a, u); b = Math.min(b, v); if (a > b) return false; }
    return true;
  });
  function route(to) { // shortest way along the connected stops
    const S = place.stops, dist = {}, prev = {}, todo = new Set(Object.keys(S));
    for (const id of todo) { const d = Math.hypot(S[id][1] - me.x, S[id][2] - me.z); dist[id] = id === here && d < 0.1 ? 0 : clearTo(me.x, me.z, S[id][1], S[id][2], 0.15) === 1 ? d : Infinity; }
    while (todo.size) { let c = null; for (const id of todo) if (c === null || dist[id] < dist[c]) c = id; todo.delete(c); if (c === to || dist[c] === Infinity) break; for (const n of S[c][4]) { const d = dist[c] + Math.hypot(S[n][1] - S[c][1], S[n][2] - S[c][2]); if (d < dist[n]) { dist[n] = d; prev[n] = c; } } }
    if (dist[to] === Infinity) return null;
    const out = [to]; while (prev[out[0]]) out.unshift(prev[out[0]]);
    return out.map((id) => [S[id][1], S[id][2]]);
  }
  function arrive(id) { here = id; labels.forEach((l) => l.chip.toggleAttribute("aria-current", l.id === id)); const c = labels.find((l) => l.id === id); if (c) { const r = $(".t-stops"); r.scrollTo({ left: c.chip.offsetLeft - r.clientWidth / 2 + c.chip.offsetWidth / 2, behavior: calm.matches ? "auto" : "smooth" }); $(".t-live").textContent = "You are at: " + c.s[0]; } }
  function place_(id) { const s = place.stops[id], f = facing(s[1], s[2], s[3]); Object.assign(me, { x: s[1], z: s[2], yaw: f.yaw, pitch: f.pitch, vy: 0, vp: 0 }); trip = null; arrive(id); dirty = true; }
  function goTo(id, done) {
    photo(false); if (plan.on) setPlan(false);
    const s = place.stops[id], pts = route(id); me.vy = me.vp = 0;
    if (!pts || calm.matches) { const c = $("canvas"); c.style.opacity = 0; setTimeout(() => { place_(id); c.style.opacity = 1; done && done(); }, calm.matches ? 120 : 260); return; }
    travel([[me.x, me.z], ...pts], facing(s[1], s[2], s[3]), () => { arrive(id); done && done(); });
  }
  function travel(pts, end, done) {
    const len = []; let L = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); len.push(d); L += d; }
    trip = { pts, len, L, end, done, t: 0, dur: Math.max(0.9, L / 2.7 + 0.5), y0: me.yaw, p0: me.pitch }; dirty = true;
  }
  const turn = (a, b) => { let d = (b - a) % (2 * PI); if (d > PI) d -= 2 * PI; if (d < -PI) d += 2 * PI; return d; };
  const along = (d) => { let i = 0; while (i < trip.len.length - 1 && d > trip.len[i]) d -= trip.len[i++]; const k = trip.len[i] ? clamp(d / trip.len[i], 0, 1) : 1, a = trip.pts[i], b = trip.pts[i + 1]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; };
  function stepTrip(dt) {
    trip.t += dt / trip.dur; const t = Math.min(1, trip.t), d = ease(t) * trip.L; [me.x, me.z] = along(d);
    if (trip.end) {
      // look where you are walking, then settle on the view
      const a = along(Math.min(trip.L, d + 1.1)), far = Math.hypot(a[0] - me.x, a[1] - me.z), w = trip.L > 2.5 ? clamp((1 - t) * 2.6 - 0.3, 0, 1) : 0, head = far > 0.3 && w > 0 ? Math.atan2(-(a[0] - me.x), -(a[1] - me.z)) : trip.end.yaw;
      const want = trip.end.yaw + turn(trip.end.yaw, head) * w, rate = 1 - Math.exp(-dt * (t > 0.7 ? 6 : 3.4));
      me.yaw += turn(me.yaw, want) * rate; me.pitch += (trip.end.pitch * (1 - w) - 0.04 * w - me.pitch) * rate;
      if (t >= 1 && Math.abs(turn(me.yaw, trip.end.yaw)) > 0.006) return;
    }
    if (t >= 1) { const f = trip.done; trip = null; f && f(); }
  }

  function setPlan(on) { if (plan.on === on) return; plan.on = on; trip = null; place.roof.forEach((m) => (m.visible = !on)); ren.shadowMap.needsUpdate = true; plan.d = place.span * (cam.aspect < 1 ? 1.5 : 1.12); plan.a = 0.45; plan.e = 0.98; $(".t-plan").setAttribute("aria-pressed", on); $("").classList.toggle("is-plan", on); ring.visible = false; if (on) { photo(false); stopGuide(); } hint(on ? "Drag to turn the plan. Choose a room to step inside." : ""); dirty = true; }
  function photo(on) { $("").classList.toggle("is-photo", on); $(".t-photo").setAttribute("aria-pressed", on); if (on) stopGuide(); }
  function stopGuide() { if (!guided) return; clearTimeout(guided.timer); guided = null; $(".t-play").setAttribute("aria-pressed", false); $(".t-play span").textContent = "Guided tour"; }
  function startGuide() {
    setPlan(false); photo(false); const ids = labels.map((l) => l.id); let i = Math.max(0, ids.indexOf(here)); if (i === ids.length - 1) i = 0; // from the last stop, begin again
    const g = (guided = { timer: 0, pan: 0 }); $(".t-play").setAttribute("aria-pressed", true); $(".t-play span").textContent = "Stop tour";
    const next = () => { if (guided !== g) return; g.pan = 0; goTo(ids[i], () => { if (guided !== g) return; g.pan = calm.matches ? 0 : 1; i++; g.timer = setTimeout(i < ids.length ? next : stopGuide, 5200); }); }; next();
  }
  let hintT; function hint(t) { const h = $(".t-hint"); clearTimeout(hintT); h.textContent = t || h.textContent; h.classList.toggle("on", !!t); if (t) hintT = setTimeout(() => h.classList.remove("on"), 6500); }

  /* ---------- mouse, touch and keyboard ---------- */
  function controls() {
    const c = $("canvas"), ptr = new Map(); let moved = 0, pinch = 0;
    const floorAt = (e) => { const r = c.getBoundingClientRect(), v = new T.Vector3(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2, 0.5).unproject(cam).sub(cam.position).normalize(); if (v.y > -0.05) return null; const t = -cam.position.y / v.y; return t > 16 ? null : [cam.position.x + v.x * t, cam.position.z + v.z * t]; };
    const zoom = (k) => { if (plan.on) plan.d = clamp(plan.d * k, place.span * 0.5, place.span * 2.4); else { fov = clamp(fov * k, 0.55, 1.15); size(); } dirty = true; };
    c.addEventListener("pointerdown", (e) => { c.setPointerCapture(e.pointerId); ptr.set(e.pointerId, [e.clientX, e.clientY]); moved = ptr.size > 1 ? 99 : 0; pinch = 0; stopGuide(); me.vy = me.vp = 0; hint(""); });
    c.addEventListener("pointermove", (e) => {
      const p = ptr.get(e.pointerId);
      if (!p) { if (!touch && !plan.on && !trip) { const f = floorAt(e), ok = f && clearTo(me.x, me.z, f[0], f[1]) === 1; ring.visible = !!ok; if (ok) ring.position.set(f[0], 0.04, f[1]); dirty = true; } return; }
      const dx = e.clientX - p[0], dy = e.clientY - p[1]; p[0] = e.clientX; p[1] = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
      if (ptr.size === 2) { const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) zoom(pinch / d); pinch = d; return; }
      if (moved < 6) return; ring.visible = false;
      const k = ((cam.fov * PI) / 180 / c.clientHeight) * 1.15;
      if (plan.on) { plan.a -= dx * 0.006; plan.e = clamp(plan.e + dy * 0.005, 0.35, 1.5); } else { if (trip) trip.end = null; me.yaw += dx * k; me.pitch = clamp(me.pitch + dy * k, -1.2, 1.2); me.vy = dx * k * 60; me.vp = dy * k * 60; me.at = performance.now(); }
      dirty = true;
    });
    const up = (e) => { if (!ptr.delete(e.pointerId)) return; if (performance.now() - (me.at || 0) > 60) me.vy = me.vp = 0; if (e.type === "pointerup" && moved < 6 && !plan.on) { const f = floorAt(e); if (f) { const k = clearTo(me.x, me.z, f[0], f[1]), q = [me.x + (f[0] - me.x) * k, me.z + (f[1] - me.z) * k]; if (Math.hypot(q[0] - me.x, q[1] - me.z) > 0.25) { ring.visible = false; arrive(null); travel([[me.x, me.z], q], null); } } } };
    c.addEventListener("pointerup", up); c.addEventListener("pointercancel", up); c.addEventListener("pointerleave", () => { if (ring) ring.visible = false; dirty = true; });
    c.addEventListener("wheel", (e) => { e.preventDefault(); zoom(Math.exp(clamp(e.deltaY, -120, 120) * 0.0011)); }, { passive: false });
    const map = { ArrowUp: "f", w: "f", ArrowDown: "b", s: "b", ArrowLeft: "l", ArrowRight: "r", a: "sl", d: "sr" };
    addEventListener("keydown", (e) => { const k = map[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (!open || !k || e.ctrlKey || e.metaKey || e.altKey) return; e.preventDefault(); stopGuide(); photo(false); if (trip && !plan.on) trip = null; keys[k] = 1; dirty = true; });
    addEventListener("keyup", (e) => { delete keys[map[e.key.length === 1 ? e.key.toLowerCase() : e.key]]; }); addEventListener("blur", () => { for (const k in keys) delete keys[k]; });
    new ResizeObserver(size).observe($(".t-view"));
    $(".t-plan").onclick = () => setPlan(!plan.on); $(".t-photo").onclick = () => photo(!$("").classList.contains("is-photo")); $(".t-play").onclick = () => (guided ? stopGuide() : startGuide());
  }
  let fov = 1;
  function size() { const v = $(".t-view"), w = v.clientWidth, h = v.clientHeight; if (!w || !h || !ren) return; ren.setPixelRatio(Math.min(devicePixelRatio || 1, 2) * ratio); ren.setSize(w, h, false); cam.aspect = w / h; const across = 84 * (PI / 180); cam.fov = clamp(((2 * Math.atan(Math.tan(across / 2) / cam.aspect)) * 180) / PI, 52, 78) * fov; cam.updateProjectionMatrix(); dirty = true; }

  /* ---------- drawing ---------- */
  const v = new T.Vector3();
  function frame(now) {
    if (!open) return; raf = requestAnimationFrame(frame);
    const raw = (now - last) / 1000, dt = Math.min(0.05, raw); last = now; if (document.hidden || $("").classList.contains("is-photo")) return;
    if (trip) { stepTrip(dt); dirty = true; }
    else if (!plan.on) {
      const f = (keys.f || 0) - (keys.b || 0), q = (keys.sr || 0) - (keys.sl || 0), r = (keys.l || 0) - (keys.r || 0);
      if (r) { me.yaw += r * 1.5 * dt; dirty = true; }
      if (f || q) { const s = (2.3 * dt) / Math.hypot(f, q), dx = (-Math.sin(me.yaw) * f + Math.cos(me.yaw) * q) * s, dz = (-Math.cos(me.yaw) * f - Math.sin(me.yaw) * q) * s; if (!blocked(me.x + dx, me.z)) me.x += dx; if (!blocked(me.x, me.z + dz)) me.z += dz; if (here) arrive(null); dirty = true; }
      if (guided && guided.pan) { me.yaw -= dt * 0.11; dirty = true; }
      if (Math.abs(me.vy) + Math.abs(me.vp) > 0.01 && !calm.matches) { me.yaw += me.vy * dt; me.pitch = clamp(me.pitch + me.vp * dt, -1.2, 1.2); const k = Math.exp(-dt * 6); me.vy *= k; me.vp *= k; dirty = true; }
    } else if (keys.l || keys.r) { plan.a += ((keys.r || 0) - (keys.l || 0)) * dt * 1.3; dirty = true; }
    if (place.ripples && !calm.matches) { place.ripples.offset.set(now * 0.000018, now * 0.000012); dirty = true; }
    if (!dirty) return; dirty = false;
    if (plan.on) { const [cx, , cz] = place.centre; cam.position.set(cx + Math.sin(plan.a) * Math.cos(plan.e) * plan.d, Math.sin(plan.e) * plan.d, cz + Math.cos(plan.a) * Math.cos(plan.e) * plan.d); cam.lookAt(cx, 0, cz); }
    else { cam.position.set(me.x, EYE, me.z); cam.rotation.set(me.pitch, me.yaw, 0); }
    sky.position.copy(cam.position); scene.fog.near = plan.on ? 400 : 45; scene.fog.far = plan.on ? 900 : 190;
    ren.render(scene, cam); signs();
    // slower computers get a slightly softer picture instead of a jerky one
    slow = raw > 0.045 && raw < 0.5 ? slow + 1 : Math.max(0, slow - 0.5); if (slow > 25 && ratio > 0.5) { ratio = Math.max(0.5, ratio * 0.75); slow = 0; size(); }
  }
  function signs() {
    const W = $(".t-view").clientWidth, H = $(".t-view").clientHeight;
    const taken = []; // when two names would overlap, the second shows only its marker
    for (const l of labels) {
      const [, x, z] = l.s; v.set(x, plan.on ? 0.4 : 0.05, z).project(cam); const d = Math.hypot(x - cam.position.x, z - cam.position.z);
      const show = v.z < 1 && Math.abs(v.x) < 0.95 && Math.abs(v.y) < 0.92 && (plan.on || (l.id !== here && !trip && d > 1.2 && d < 17 && !hidden(me.x, me.z, x, z)));
      l.sign.hidden = !show; if (!show) continue;
      const sx = ((v.x + 1) / 2) * W, sy = ((1 - v.y) / 2) * H, half = l.s[0].length * 4 + 14, clash = taken.some((t) => Math.abs(t[0] - sx) < t[2] + half && Math.abs(t[1] - sy) < 34);
      l.sign.classList.toggle("mute", clash); l.sign.title = l.s[0]; if (!clash) taken.push([sx, sy, half]);
      l.sign.style.transform = `translate(-50%,-50%) translate(${(((v.x + 1) / 2) * W).toFixed(1)}px,${(((1 - v.y) / 2) * H).toFixed(1)}px)`;
    }
  }

  async function start(key) {
    await Promise.race([Promise.all([document.fonts.load("200px Marcellus"), document.fonts.load("40px Jost")]), new Promise((r) => setTimeout(r, 1500))]).catch(() => {});
    setup(); build(key); open = true; plan.on = true; setPlan(false); fov = 1; size(); place_(place.start); ren.shadowMap.needsUpdate = true; last = performance.now(); dirty = true; cancelAnimationFrame(raf);
    ren.render(scene, cam); raf = requestAnimationFrame(frame);
    hint(touch ? "Drag to look around. Tap the floor to walk." : "Drag to look around. Click the floor to walk, or use the arrow keys.");
  }
  function stop() { open = false; stopGuide(); cancelAnimationFrame(raf); trip = null; for (const k in keys) delete keys[k]; }
  // used by the automatic checks
  const inspect = () => ({ place, me, trip, here, plan: plan.on, blocked, clearTo, calls: ren.info.render.calls, triangles: ren.info.render.triangles, jump: place_, look: (y, p) => { me.yaw = y; me.pitch = p; dirty = true; } });
  return { start, stop, inspect };
})();
