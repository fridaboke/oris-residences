/* ============================================================
   ORIS photo tour.
   Each stop is one real 360° photo wrapped around the visitor.
   To use your own photos: put <name>-4k.webp (4096 x 2048) and
   <name>-8k.webp (8192 x 4096) in assets/tour/photos and change
   the names in places.js.
   ============================================================ */
window.OrisTour = (function () {
  const PI = Math.PI, RAD = PI / 180, $ = (s) => document.querySelector("#tour " + s);
  const calm = matchMedia("(prefers-reduced-motion: reduce)"), touch = matchMedia("(pointer: coarse)").matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = (t) => t * t * (3 - 2 * t);
  const src = (f, size) => `assets/tour/photos/${f}-${size}.webp`;

  let gl, loc, maxTex = 4096, stops = [], here = -1, open = false, dirty = true, raf = 0, last = 0, job = 0, zoom = 1, aspect = 1;
  let now = null, old = null, fade = 1;                  // the photo on screen, and the one fading out
  const me = { yaw: 0, pitch: 0, vy: 0, vp: 0 }, keys = {};
  let guided = null, sign = null;

  /* ---------- drawing a photo all around the visitor ---------- */
  const VERT = "attribute vec2 p;varying vec2 v;void main(){v=p;gl_Position=vec4(p,0.,1.);}";
  const FRAG = `precision highp float;varying vec2 v;uniform sampler2D a,b;uniform vec4 va,vb;uniform float mixing,aspect;
  vec3 look(sampler2D t,vec4 c){vec3 d=normalize(vec3(v.x*c.z*aspect,v.y*c.z,-1.));
    float s=sin(c.y),k=cos(c.y);d=vec3(d.x,d.y*k-d.z*s,d.y*s+d.z*k);
    return texture2D(t,vec2(c.x+atan(d.x,-d.z)/6.28318531,.5-asin(clamp(d.y,-1.,1.))/3.14159265)).rgb;}
  void main(){vec3 n=look(b,vb);if(mixing<1.)n=mix(look(a,va),n,mixing);gl_FragColor=vec4(n,1.);}`;
  function setup() {
    if (gl && !gl.isContextLost()) return;
    const c = $("canvas"), first = !gl;
    gl = c.getContext("webgl", { antialias: false, alpha: false, powerPreference: "high-performance" });
    if (!gl || gl.isContextLost()) { gl = null; throw new Error("This browser can't show 360° photos"); }
    const prog = gl.createProgram();
    for (const [type, code] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) { const s = gl.createShader(type); gl.shaderSource(s, code); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(prog, s); }
    gl.linkProgram(prog); gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const p = gl.getAttribLocation(prog, "p"); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
    loc = {}; for (const n of ["a", "b", "va", "vb", "mixing", "aspect"]) loc[n] = gl.getUniformLocation(prog, n);
    gl.uniform1i(loc.a, 0); gl.uniform1i(loc.b, 1); maxTex = gl.getParameter(gl.MAX_TEXTURE_SIZE); now = old = null;
    if (first) { controls(); c.addEventListener("webglcontextlost", (e) => { e.preventDefault(); now = old = null; }); c.addEventListener("webglcontextrestored", () => { if (open) { setup(); const i = here; here = -1; goTo(i); } }); }
  }
  const picture = async (url) => { const i = new Image(); i.src = url; await i.decode(); return i; };
  function texture(img) {
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img); return t;
  }
  const drop = (o) => o && gl.deleteTexture(o.tex);

  /* ---------- stepping from photo to photo ---------- */
  async function goTo(i, done) {
    photo(false); const s = stops[i], my = ++job; if (i === here) { done && done(); return; }
    mark(i); $("").classList.add("is-stepping");
    const wait = setTimeout(() => my === job && hint("Loading the next photo…"), 700);
    let img; try { img = await picture(src(s.photo, "4k")); } catch (e) { clearTimeout(wait); if (my !== job) return; $("").classList.remove("is-stepping"); if (!now) throw e; mark(here); stopGuide(); hint("That photo didn't load. Please try again."); return; }
    clearTimeout(wait); if (my !== job || !open) return;
    if (now) hint("");
    drop(old); old = now ? { ...now, yaw: me.yaw, pitch: me.pitch, zoom } : null;
    now = { tex: texture(img), sharp: false }; fade = old && !calm.matches ? 0 : 1; zoom = 1;
    here = i; Object.assign(me, { yaw: s.look[0] * 2 * PI, pitch: (s.look[1] || 0) * RAD, vy: 0, vp: 0 });
    $("").classList.remove("is-stepping"); $(".t-live").textContent = "You are at: " + s.name; dirty = true; putSign(); done && done();
    if (i + 1 < stops.length) new Image().src = src(stops[i + 1].photo, "4k"); // fetch the next one early
    const need = ($(".t-view").clientWidth * Math.min(devicePixelRatio || 1, 2)) / (2 * Math.atan(tan() * aspect)) * 2 * PI;
    if (!touch && maxTex >= 8192 && need > 4600 && !navigator.connection?.saveData) try { // sharper copy for big screens
      const big = await picture(src(s.photo, "8k")); while (fade < 1 && my === job) await new Promise((r) => setTimeout(r, 60));
      if (my !== job || !open || !now) return; const t = texture(big); drop(now); now = { tex: t, sharp: true }; dirty = true;
    } catch (e) { /* the first copy stays */ }
  }
  function mark(i) { stops.forEach((s, j) => s.chip.toggleAttribute("aria-current", i === j)); const c = stops[i]?.chip, r = $(".t-stops"); if (c) r.scrollTo({ left: i === 0 ? 0 : c.offsetLeft - r.clientWidth / 2 + c.offsetWidth / 2, behavior: calm.matches ? "auto" : "smooth" }); }
  function putSign() { // a marker on the floor that leads to the next photo
    const n = (here + 1) % stops.length; sign.hidden = true; sign.lastChild.textContent = stops[n].name; sign.setAttribute("aria-label", "Go to " + stops[n].name); sign.onclick = () => { stopGuide(); goTo(n); };
  }

  function photo(on) { $("").classList.toggle("is-photo", on); $(".t-photo").setAttribute("aria-pressed", on); if (on) stopGuide(); }
  function stopGuide() { if (!guided) return; clearTimeout(guided.timer); guided = null; $(".t-play").setAttribute("aria-pressed", false); $(".t-play span").textContent = "Guided tour"; }
  function startGuide() {
    photo(false); let i = here === stops.length - 1 ? 0 : here; const g = (guided = { timer: 0, pan: 0 });
    $(".t-play").setAttribute("aria-pressed", true); $(".t-play span").textContent = "Stop tour";
    const next = () => { if (guided !== g) return; goTo(i, () => { if (guided !== g) return; g.pan = calm.matches ? 0 : 1; i++; g.timer = setTimeout(i < stops.length ? next : stopGuide, 8000); }); }; next();
  }
  let hintT; function hint(t) { const h = $(".t-hint"); clearTimeout(hintT); if (t) { h.textContent = t; hintT = setTimeout(() => h.classList.remove("on"), 6000); } h.classList.toggle("on", !!t); }

  /* ---------- mouse, touch and keyboard ---------- */
  function controls() {
    const c = $("canvas"), ptr = new Map(); let pinch = 0, at = 0;
    const closer = (k) => { zoom = clamp(zoom * k, 0.45, 1.25); dirty = true; };
    c.addEventListener("pointerdown", (e) => { c.setPointerCapture(e.pointerId); ptr.set(e.pointerId, [e.clientX, e.clientY]); pinch = 0; stopGuide(); me.vy = me.vp = 0; hint(""); });
    c.addEventListener("pointermove", (e) => {
      const p = ptr.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; p[0] = e.clientX; p[1] = e.clientY;
      if (ptr.size === 2) { const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch && d) closer(pinch / d); pinch = d; return; }
      const k = (2 * tan()) / c.clientHeight, t = performance.now(), s = Math.max(8, t - at) / 1000; at = t;
      me.yaw -= dx * k; me.pitch = clamp(me.pitch + dy * k, -1.25, 1.25); me.vy = clamp((-dx * k) / s, -4, 4); me.vp = clamp((dy * k) / s, -4, 4); dirty = true;
    });
    const up = (e) => { if (ptr.delete(e.pointerId) && performance.now() - at > 60) me.vy = me.vp = 0; }; c.addEventListener("pointerup", up); c.addEventListener("pointercancel", up);
    c.addEventListener("wheel", (e) => { e.preventDefault(); closer(Math.exp(clamp(e.deltaY, -120, 120) * 0.0011)); }, { passive: false });
    const map = { ArrowUp: "u", ArrowDown: "d", ArrowLeft: "l", ArrowRight: "r" };
    c.addEventListener("keydown", (e) => { const k = map[e.key]; if (!k || e.ctrlKey || e.metaKey || e.altKey) return; e.preventDefault(); stopGuide(); photo(false); keys[k] = 1; });
    const clear = () => { for (const k in keys) delete keys[k]; }; addEventListener("keyup", (e) => { delete keys[map[e.key]]; }); addEventListener("blur", clear); c.addEventListener("blur", clear);
    new ResizeObserver(size).observe($(".t-view"));
    $(".t-photo").onclick = () => photo(!$("").classList.contains("is-photo")); $(".t-play").onclick = () => (guided ? stopGuide() : startGuide());
  }
  // half the height of the view, as a slope: about 100° across on wide screens, never too tall on phones
  const tan = (z = zoom) => clamp(Math.tan(50 * RAD) / aspect, Math.tan(27 * RAD), Math.tan(41 * RAD)) * z;
  function size() { const v = $(".t-view"), w = v.clientWidth, h = v.clientHeight, c = $("canvas"), r = Math.min(devicePixelRatio || 1, 2); if (!w || !h || !gl) return; c.width = Math.round(w * r); c.height = Math.round(h * r); gl.viewport(0, 0, c.width, c.height); aspect = w / h; dirty = true; }

  function draw() {
    const o = old, f = ease(fade); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, now.tex); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, o ? o.tex : now.tex);
    gl.uniform1f(loc.aspect, aspect); gl.uniform1f(loc.mixing, f);
    if (o) gl.uniform4f(loc.va, o.yaw / (2 * PI), o.pitch, tan(o.zoom) * (1 - 0.28 * f), 0); // step forward as it fades
    gl.uniform4f(loc.vb, (me.yaw / (2 * PI)) % 1, me.pitch, tan() * (1 + 0.1 * (1 - f)), 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
    // floor marker
    const a = (stops[here].look[0] + (aspect < 1 ? 0.03 : 0.07)) * 2 * PI - me.yaw, e = -17 * RAD, x = Math.cos(e) * Math.sin(a), y = Math.sin(e), z = -Math.cos(e) * Math.cos(a), cp = Math.cos(me.pitch), sp = Math.sin(me.pitch), y2 = y * cp + z * sp, z2 = z * cp - y * sp;
    const sx = x / -z2 / (tan() * aspect), sy = y2 / -z2 / tan(), show = z2 < -0.1 && fade >= 1 && !$("").classList.contains("is-stepping") && Math.abs(sx) < 0.94 && Math.abs(sy) < 0.9; sign.hidden = !show;
    if (show) sign.style.transform = `translate(-50%,-50%) translate(${(((sx + 1) / 2) * 100 * $(".t-view").clientWidth / 100).toFixed(1)}px,${(((1 - sy) / 2) * $(".t-view").clientHeight).toFixed(1)}px)`;
  }
  function frame(t) {
    if (!open) return; raf = requestAnimationFrame(frame); const dt = Math.min(0.05, (t - last) / 1000); last = t; if (!now || document.hidden) return;
    if (fade < 1) { fade = Math.min(1, fade + dt / 0.9); if (fade >= 1) { drop(old); old = null; } dirty = true; }
    const r = (keys.r || 0) - (keys.l || 0), u = (keys.u || 0) - (keys.d || 0);
    if (r || u) { me.yaw += r * 1.3 * dt; me.pitch = clamp(me.pitch + u * 0.9 * dt, -1.25, 1.25); dirty = true; }
    if (guided?.pan) { me.yaw += dt * 0.16; dirty = true; }
    if (Math.abs(me.vy) + Math.abs(me.vp) > 0.01 && !calm.matches && performance.now() - last < 1e4) { const held = $("canvas").matches(":active"); if (!held) { me.yaw += me.vy * dt; me.pitch = clamp(me.pitch + me.vp * dt, -1.25, 1.25); const k = Math.exp(-dt * 5); me.vy *= k; me.vp *= k; dirty = true; } }
    if (dirty) { dirty = false; draw(); }
  }

  async function start(key) {
    setup(); stop(); open = true; drop(now); drop(old); now = old = null; here = -1; zoom = 1; photo(false);
    $(".t-labels").replaceChildren(); $(".t-stops").replaceChildren();
    sign = document.createElement("button"); sign.type = "button"; sign.className = "t-sign"; sign.innerHTML = "<i></i><span></span>"; sign.hidden = true; $(".t-labels").append(sign);
    stops = window.OrisPlaces[key].map((s, i) => { const chip = document.createElement("button"); chip.type = "button"; chip.textContent = s.name; chip.onclick = () => { stopGuide(); goTo(i); }; $(".t-stops").append(chip); return { ...s, chip }; });
    size(); await goTo(0);
  }
  // the first photo is on screen before this resolves; the sharper copy arrives on its own
  async function begin(key) { await Promise.race([start(key), new Promise((ok, no) => { const t0 = performance.now(), c = setInterval(() => { if (now) { clearInterval(c); ok(); } else if (!open || performance.now() - t0 > 30000) { clearInterval(c); open ? no(new Error("The photo took too long")) : ok(); } }, 30); })]); if (!open) return; size(); draw(); last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); setTimeout(() => open && mark(here), 60); /* the button row can only scroll once it is visible */ hint(touch ? "Drag to look around. Pinch to zoom." : "Drag to look around. Scroll to zoom."); }
  function stop() { open = false; job++; stopGuide(); cancelAnimationFrame(raf); for (const k in keys) delete keys[k]; $("").classList.remove("is-stepping"); }
  // used by the automatic checks
  const inspect = () => ({ me, zoom, here: stops[here]?.name, sharp: !!now?.sharp, fading: fade < 1, guided: !!guided, look: (u, p) => { me.yaw = u * 2 * PI; me.pitch = p * RAD; dirty = true; } });
  return { start: begin, stop, inspect };
})();
