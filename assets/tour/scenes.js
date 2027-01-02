/* ============================================================
   ORIS 3D tour, part 2 of 3: the six places.
   Each place lists its stops: name, x, z, where to look, and
   which stops it connects to. Stops with no name are only
   corners on the walking route.
   ============================================================ */
window.OrisScenes = (function () {
  const PI = Math.PI, E = PI / 2, W = -PI / 2, N = PI; // directions furniture can face (default is south)

  function garden(k) {
    const { M } = k;
    k.floor(-0.1, -0.1, 13.9, 7.6, M.oakFloor);
    k.wall(-0.1, 0, 13.9, 0);
    k.wall(0, 0, 0, 7.5, { ops: [{ at: 5.4, w: 1.7, h: 2.5, sill: 0.5, glass: 1, curtain: -1 }, { at: 2.6, w: 0.9, h: 2.3, sill: 1.1, glass: 1, bars: 0 }] });
    k.wall(13.8, 0, 13.8, 7.5);
    k.wall(-0.1, 7.5, 13.9, 7.5, { ops: [{ at: 1.9, w: 2.1, h: 2.6, glass: 1 }, { at: 4.6, w: 2.1, h: 2.6 }, { at: 7.3, w: 2.1, h: 2.6, glass: 1 }, { at: 11.6, w: 2.1, h: 2.6, curtain: -1 }] });
    k.wall(9.2, 0, 9.2, 7.5, { ops: [{ at: 2.2, w: 1.2, h: 2.4 }] });
    k.roof(-0.1, -0.1, 13.9, 7.6, 3, { beams: 11 });
    // kitchen
    k.at(0.25, 0, 0.11, 0, () => k.kitchen(5, 3));
    k.at(3, 0, 2.15, 0, () => k.island(2.5, 3));
    for (const x of [2.2, 3, 3.8]) k.pendant(x, 2.15, 2.9, 1.95); k.lamp(3, 1.8, 2.15, 5, 5);
    // hall
    k.door(7.5, 0, 0.1); k.at(6.1, 0, 0.32, 0, () => k.consoleTable(1.1)); k.mirror(6.1, 1.15, 0.1, 0.7, 1.3); k.at(8.75, 0, 0.5, 0, () => k.potted(1));
    // living
    k.at(2.5, 0, 5.75, 0, () => k.rug(3.7, 2.7, "a")); k.at(2.5, 0, 4.6, 0, () => k.sofa(2.7)); k.at(2.5, 0, 6.05, 0, () => k.coffeeTable(0.5));
    k.at(0.75, 0, 6.5, 2.1, () => k.armchair(M.linenTerra)); k.at(0.55, 0, 4.3, 0, () => k.floorLamp());
    // dining
    k.at(7.3, 0, 5.1, 0, () => k.diningRound(0.68, 4)); k.pendant(7.3, 5.1, 2.9, 1.9, "globe"); k.lamp(7.3, 1.8, 5.1, 4, 4);
    k.at(9.08, 0, 4.95, W, () => k.art(1, 1.35, "a", 0, 1.65, 0)); k.at(8.75, 0, 7.0, 0, () => k.potted(1.15, "palm"));
    // bedroom
    k.at(12.55, 0, 3.6, W, () => { k.bed(1.8); }); k.at(11.9, 0, 3.6, W, () => k.rug(3.2, 2.6, "b"));
    k.at(11.9, 0, 0.1, 0, () => k.wardrobe(3, 2.6)); k.at(13.68, 0, 3.6, W, () => k.art(0.8, 1.05, "b", 0, 2.05, 0));
    k.at(9.9, 0, 6.5, 2.2, () => k.armchair(M.linenForest)); k.at(13.3, 0, 6.9, 0, () => k.potted(1, "olive"));
    k.at(9.32, 0, 4.4, E, () => k.art(0.75, 1, "c", 0, 1.6, 0));
    // patio
    k.floor(-0.1, 7.6, 13.9, 11.2, M.paving, -0.02);
    for (const x of [0.2, 2.95, 6.1, 9, 13.6]) k.column(x, 10.8, 2.8, 0.15);
    k.on("roof", () => { k.box(13.9, 0.24, 0.26, M.white, 6.9, 2.92, 10.8); for (let i = 0; i < 23; i++) k.box(0.08, 0.14, 3.9, M.teak, 0.2 + i * 0.61, 3.1, 9.4); });
    k.at(8.1, 0, 8.25, 0, () => k.sofa(2.1, M.linen, [M.linenForest, M.linenTerra])); k.at(8.1, 0, 9.55, 0, () => k.coffeeTable(0.45)); k.at(6.5, 0, 9.5, E, () => k.armchair(M.linenSand));
    for (const [x, s, t] of [[3.3, 1.1, "leaf"], [6.1, 1, "olive"], [10.0, 1.2, "leaf"], [13.3, 1.2, "palm"], [0.5, 1.2, "leaf"]]) k.at(x, 0, 8.05, 0, () => k.potted(s, t, M.clay));
    k.at(1.6, 0, 9.3, 0, () => k.diningRound(0.5, 3));
    // garden
    k.floor(-70, -70, 84, 90, M.grass, -0.05);
    k.steps(4.6, 11.35, 17.6, 1.7);
    k.hedge(-2.4, -3, -1.8, 20); k.hedge(15.6, -3, 16.2, 20); k.hedge(-2.4, 20, 16.2, 20.6, 1.9);
    k.at(0.9, 0, 14.5, 0, () => k.tree(4.2, 1.7)); k.at(11.5, 0, 16.5, 0, () => k.tree(4.6, 1.9)); k.at(13.9, 0, 13, 0, () => k.palm(5.5)); k.at(-0.8, 0, 18.4, 0, () => k.palm(6.2)); k.at(7.9, 0, 18.9, 0, () => k.palm(6.8));
    for (const [x, z, s, f] of [[2.6, 12.0, 0.45, "pink"], [1.7, 12.3, 0.6, "terra"], [0.5, 11.9, 0.5, "gold"], [6.7, 12, 0.5, "white"], [7.7, 12.4, 0.65, "pink"], [8.9, 12, 0.5, "gold"], [10.2, 12.3, 0.6, "terra"], [11.6, 12, 0.5, "pink"], [2.4, 18.6, 0.7, "white"], [5.2, 19, 0.7, "terra"], [10, 19, 0.7, "pink"], [14.6, 17, 0.7, "gold"]]) k.at(x, -0.04, z, 0, () => k.bush(s, k.blooms[f]));
    k.tufts(0, 12.7, 3.4, 13.3, 50); k.tufts(6.4, 12.9, 12.5, 13.4, 70); k.at(8.6, 0, 15.4, -0.5, () => k.bench(1.5, M.teak));
    k.treeline(7, 8, 34);
    return {
      bounds: [-1.6, -0.1, 15.4, 19.8], centre: [6.9, 0, 6.5], span: 21, sun: [-7, 11, 13],
      stops: {
        hall: ["Entrance", 7.5, 1.6, [3.6, 1.0, 7], ["h2", "kitchen"]], kitchen: ["Kitchen", 5.6, 3.2, [2, 1.15, 0.6], ["hall", "living"]],
        living: ["Living room", 4.9, 6.6, [1.6, 0.95, 4.4], ["kitchen", "patio"]], h2: [0, 8.3, 2.2, 0, ["hall", "b1"]], b1: [0, 10.1, 2.2, 0, ["h2", "bed"]],
        bed: ["Bedroom", 10.3, 5.3, [13.2, 0.8, 2.8], ["b1", "b2"]], b2: [0, 11.6, 6.6, 0, ["bed", "b3"]], b3: [0, 11.6, 9.3, 0, ["b2", "b4"]], b4: [0, 11, 11.45, 0, ["b3", "b5"]], b5: [0, 7.4, 11.5, 0, ["b4", "patio2"]], patio2: [0, 4.6, 11.0, 0, ["b5", "patio", "garden"]],
        patio: ["Patio", 4.6, 8.9, [8.6, 0.75, 9.2], ["living", "patio2"]], garden: ["Garden", 4.7, 15.8, [7.2, 1.7, 7], ["patio2"]],
      }, start: "hall",
    };
  }

  function townhouse(k) {
    const { M } = k;
    k.floor(0, 0, 7, 8.1, M.cotto); k.floor(-6.1, -0.1, 0, 8.1, M.oakFloor); k.floor(7, -0.1, 13.1, 8.1, M.oakFloor); k.floor(-0.1, -5.1, 7.1, 0, M.oakFloor);
    const side = [{ at: 1.5, w: 1.7, h: 2.5, glass: 1 }, { at: 4, w: 1.7, h: 2.5 }, { at: 6.5, w: 1.7, h: 2.5, glass: 1 }];
    k.wall(0, 0, 0, 8, { ops: side }); k.wall(7, 0, 7, 8, { ops: side });
    k.wall(-0.1, 0, 7.1, 0, { ops: [{ at: 1.3, w: 1.1, h: 2.4, sill: 0.7, glass: 1 }, { at: 3.6, w: 1.8, h: 2.5 }, { at: 5.9, w: 1.1, h: 2.4, sill: 0.7, glass: 1 }] });
    k.wall(-0.1, 8, 7.1, 8, { h: 3.2, mat: M.terracotta, ops: [{ at: 3.6, w: 1.7, h: 2.6, trim: M.travertine }] });
    k.wall(-6.1, 0, 0, 0); k.wall(-6.1, 8, 0, 8, { ops: [{ at: 3, w: 1.6, h: 2.5, sill: 0.5, glass: 1, curtain: -1 }] }); k.wall(-6, 0, -6, 8);
    k.wall(7, 0, 13.1, 0); k.wall(7, 8, 13.1, 8, { ops: [{ at: 3, w: 1.6, h: 2.5, sill: 0.5, glass: 1 }] }); k.wall(13, 0, 13, 8);
    k.wall(0, -5, 0, 0, { ops: [{ at: 2.2, w: 1.1, h: 2.4, sill: 0.8, glass: 1 }] }); k.wall(7, -5, 7, 0, { ops: [{ at: 2.2, w: 1.1, h: 2.4, sill: 0.8, glass: 1 }] }); k.wall(-0.1, -5, 7.1, -5);
    k.roof(-6.1, -0.1, 0.1, 8.1, 3, { beams: 7, along: "x", over: 0 }); k.roof(6.9, -0.1, 13.1, 8.1, 3, { beams: 7, along: "x", over: 0 }); k.roof(-0.1, -5.1, 7.1, 0.1, 3, { beams: 6, over: 0 });
    // upper floor, seen from the courtyard
    k.on("roof", () => {
      const up = (n) => Array.from({ length: n }, (_, i) => ({ at: 1.5 + i * 2.5, w: 1.1, h: 2.3, sill: 0.35, glass: "dark" }));
      const o = { y: 3.36, h: 2.9, ao: false, walk: false };
      k.wall(0, 0, 0, 8, { ...o, ops: up(3) }); k.wall(7, 0, 7, 8, { ...o, ops: up(3) }); k.wall(-0.1, 0, 7.1, 0, { ...o, ops: [{ at: 1.3, w: 1.1, h: 2.3, sill: 0.35, glass: "dark" }, { at: 3.6, w: 1.6, h: 2.4, glass: "dark" }, { at: 5.9, w: 1.1, h: 2.3, sill: 0.35, glass: "dark" }] });
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) for (const q of [-1, 1]) k.box(0.05, 1.75, 0.5, M.cabinet, 3.5 + s * 3.36, 4.75, 1.5 + i * 2.5 + q * 0.86);
      k.roof(-3, -0.1, 0.1, 8.1, 6.26, { over: 0.3 }); k.roof(6.9, -0.1, 10, 8.1, 6.26, { over: 0.3 }); k.roof(-0.1, -3, 7.1, 0.1, 6.26, { over: 0.3 });
      k.box(3.4, 0.16, 1, M.travertine, 3.5, 3.34, 0.6); for (let i = 0; i <= 26; i++) k.cyl(0.011, 0.011, 0.95, M.black, 1.85 + i * 0.127, 3.88, 1.05, 6); k.box(3.4, 0.04, 0.05, M.teak, 3.5, 4.37, 1.05);
    });
    // courtyard
    k.at(3.5, 0, 4, 0, () => k.fountain(0.85));
    for (const [x, z] of [[0.75, 0.75], [6.25, 0.75], [0.75, 7.25], [6.25, 7.25]]) { k.slab(1, 0.45, 1, M.terracotta, x, 0, z); k.slab(1.08, 0.05, 1.08, M.travertine, x, 0.45, z); k.solid(1, 1, x, z); k.blob(1.6, 1.6, x, z); }
    k.at(0.75, 0.45, 0.75, 0, () => k.tree(3.6, 1.15, k.olive, 1900)); k.at(6.25, 0.45, 7.25, 0, () => k.tree(3.4, 1.1, k.lush, 1900, k.blooms.pink)); k.at(6.25, 0.45, 0.75, 0, () => k.broadleaf(1.5, 13)); k.at(0.75, 0.45, 7.25, 0, () => k.broadleaf(1.4, 13));
    k.at(2, 0, 7.3, 0, () => k.potted(0.9, "palm", M.clay)); k.at(5.1, 0, 7.4, 0, () => k.potted(0.8, "leaf", M.clay)); k.at(2.25, 0, 0.5, 0, () => k.potted(0.85, "olive", M.clay)); k.at(4.95, 0, 0.5, 0, () => k.potted(0.85, "olive", M.clay));
    for (const [x, z] of [[0.3, 2.75], [6.7, 2.75], [0.3, 5.25], [6.7, 5.25]]) k.lantern(x, 2.05, z);
    k.on("roof", () => { for (let i = 0; i < 22; i++) { const t = i / 21, sag = Math.sin(t * PI) * 0.5; k.ball(0.035, M.glow, t * 6.8 + 0.1, 3.15 - sag, 0.3 + t * 7.4); k.ball(0.035, M.glow, 6.9 - t * 6.8, 3.15 - sag, 0.3 + t * 7.4); } });
    // living
    k.at(-3.6, 0, 4, 0, () => k.rug(3.4, 3.8, "a")); k.at(-5.25, 0, 4, E, () => k.sofa(3, M.linen)); k.at(-3.7, 0, 4, 0, () => k.coffeeTable(0.55)); k.at(-3.2, 0, 5.9, N, () => k.armchair(M.linenForest)); k.at(-3.9, 0, 1.95, 0, () => k.pouf(0.38, M.linenTerra));
    k.at(-3, 0, 0.1, 0, () => k.fireplace()); k.at(-5.4, 0, 0.6, 0, () => k.potted(1.2)); k.at(-5.45, 0, 6.3, 0, () => k.floorLamp()); k.at(-5.88, 0, 4, E, () => { k.art(0.85, 1.15, "a", -0.6, 1.75, 0); k.art(0.85, 1.15, "b", 0.6, 1.75, 0); }); k.at(-0.6, 0, 7.5, 0, () => k.potted(1, "palm"));
    // kitchen and dining
    k.at(12.89, 0, 0.35, W, () => k.kitchen(4.6, 3)); k.at(10.7, 0, 2.6, W, () => k.island(2.3, 3)); for (const z of [1.9, 2.6, 3.3]) k.pendant(10.7, z, 2.9, 1.95); k.lamp(10.7, 1.8, 2.6, 5, 5);
    k.at(10.3, 0, 6.35, 0, () => k.diningLong(2.3, 3)); k.pendant(9.8, 6.35, 2.9, 1.85, "globe"); k.pendant(10.8, 6.35, 2.9, 1.85, "globe"); k.lamp(10.3, 1.7, 6.35, 4, 4); k.at(12.88, 0, 6.3, W, () => k.art(1.1, 1.45, "c", 0, 1.65, 0)); k.at(12.5, 0, 7.4, 0, () => k.potted(1.1)); k.at(7.45, 0, 0.5, 0, () => k.potted(1));
    // bedroom
    k.at(3.5, 0, -3.78, 0, () => k.bed(1.8, M.linenForest)); k.at(3.5, 0, -3.1, 0, () => k.rug(3.4, 2.4, "b")); k.at(3.5, 0, -4.88, 0, () => k.art(0.8, 1.05, "a", 0, 2.1, 0)); k.at(6.3, 0, -0.75, 2.6 + PI, () => k.armchair(M.linenTerra)); k.at(6.6, 0, -4.5, 0, () => k.potted(1)); k.at(0.5, 0, -0.5, 0, () => k.potted(0.9, "olive"));
    // street and planting
    k.floor(-70, -70, 78, 90, M.grass, -0.15); k.floor(-9, 8.1, 16, 12, M.paving, -0.03); k.at(1.6, 0, 8.8, 0, () => k.potted(1.1, "olive", M.clay)); k.at(5.4, 0, 8.8, 0, () => k.potted(1.1, "olive", M.clay)); k.hedge(-9, 12.4, 16, 13, 1.5, 1);
    k.hedge(-8.2, -7.5, -7.6, 8, 1.8, 1); k.hedge(14.6, -7.5, 15.2, 8, 1.8, 1); k.hedge(-8.2, -8, 15.2, -7.4, 1.8, 1); k.at(-3.2, 0, -3, 0, () => k.tree(4, 1.6)); k.at(10.4, 0, -3, 0, () => k.palm(6)); k.at(-5, 0, 14.5, 0, () => k.palm(7)); k.at(11, 0, 15, 0, () => k.palm(7.5)); k.treeline(3.5, 2, 34);
    return {
      bounds: [-5.9, -4.9, 12.9, 11.8], centre: [3.5, 0, 2], span: 22, sun: [-6, 15, 9],
      stops: {
        gate: ["Front gate", 3.5, 10.3, [3.5, 1.7, 4], ["s"]], s: [0, 3.5, 6.6, 0, ["gate", "court", "e"]], court: ["Courtyard", 1.3, 4.9, [5.6, 1.75, 1.2], ["s", "l1", "nw"]], nw: [0, 1.5, 2.9, 0, ["court", "n"]], e: [0, 5.8, 4, 0, ["s", "n", "k1"]], n: [0, 3.5, 1.6, 0, ["nw", "e", "n1"]],
        l1: [0, -0.9, 4, 0, ["living", "court"]], living: ["Living room", -1.2, 5.3, [-4.9, 1.0, 2.2], ["l1"]],
        k1: [0, 8.0, 4, 0, ["e", "kitchen"]], kitchen: ["Kitchen & dining", 8.1, 4.5, [12.2, 1.05, 2.8], ["k1"]],
        n1: [0, 3.5, -0.9, 0, ["n", "bed"]], bed: ["Bedroom", 1.3, -1.2, [4.3, 0.9, -4.1], ["n1"]],
      }, start: "gate",
    };
  }

  function villa(k) {
    const { M } = k, H = 3.6;
    k.floor(-0.1, -0.1, 17.1, 8.1, M.marble); k.floor(11.1, 0.1, 16.9, 7.9, M.oakFloor, 0.008, 0.02);
    k.wall(-0.1, 0, 17.1, 0, { h: H }); k.wall(0, 0, 0, 8, { h: H, ops: [{ at: 1.7, w: 1.3, h: 2.9, sill: 0.4, glass: 1 }, { at: 6.4, w: 1.3, h: 2.9, sill: 0.4, glass: 1 }] }); k.wall(17, 0, 17, 8, { h: H, ops: [{ at: 5.9, w: 1.6, h: 2.8, sill: 0.7, glass: 1, curtain: 1 }] });
    k.wall(11, 0, 11, 8, { h: H, ops: [{ at: 4, w: 1.4, h: 2.7 }] });
    k.wall(-0.1, 8, 17.1, 8, { h: H, ops: [{ at: 2.2, w: 2.8, h: 3.1, glass: 1, bars: 2 }, { at: 5.6, w: 2.8, h: 3.1 }, { at: 9, w: 2.8, h: 3.1, glass: 1, bars: 2 }, { at: 14.1, w: 2.8, h: 3.1, curtain: -1 }] });
    k.roof(-0.1, -0.1, 17.1, 8.1, H, { beams: 15, over: 0.6 });
    // great room
    k.at(2.7, 0, 4.1, 0, () => k.rug(4, 3.6, "c")); k.at(2.7, 0, 5.85, N, () => k.sofa(3, M.linen)); k.at(2.7, 0, 2.3, 0, () => k.sofa(3, M.linen, [M.linenForest, M.linenTerra])); k.at(2.7, 0, 4.05, 0, () => k.coffeeTable(0.62));
    k.at(0.1, 0, 4.05, E, () => k.fireplace(H)); k.at(0.7, 0, 0.7, 0, () => k.potted(1.35)); k.at(0.65, 0, 7.3, 0, () => k.potted(1.2, "palm")); k.at(4.75, 0, 1.1, 0, () => k.floorLamp()); k.at(2.7, 0, 0.11, 0, () => { k.art(1.1, 1.5, "a", -0.75, 1.9, 0); k.art(1.1, 1.5, "c", 0.75, 1.9, 0); }); for (const [x, y] of [[2.3, 2.3], [2.7, 2.5], [3.1, 2.2]]) k.pendant(x, 4.05, H - 0.1, y, "tube"); k.lamp(2.7, 2.1, 4.05, 4, 5);
    k.at(5.8, 0, 0.11, 0, () => k.kitchen(5, H)); k.at(8.4, 0, 2.2, 0, () => k.island(2.6, 3)); for (const x of [7.6, 8.4, 9.2]) k.pendant(x, 2.2, H - 0.1, 2); k.lamp(8.4, 1.8, 2.2, 5, 5);
    k.at(8.9, 0, 6.3, 0, () => k.diningLong(2.5, 3)); for (const x of [8.3, 8.9, 9.5]) k.pendant(x, 6.3, H - 0.1, 2, "globe"); k.lamp(8.9, 1.8, 6.3, 5, 5); k.at(10.88, 0, 6.4, W, () => k.art(1, 1.4, "b", 0, 1.75, 0));
    // main suite
    k.at(14.1, 0, 1.25, 0, () => k.bed(2, M.linenSand)); k.at(14.1, 0, 2.2, 0, () => k.rug(4, 2.6, "b")); k.at(14.1, 0, 2.75, 0, () => k.bench(1.5, M.linenTerra)); k.at(14.1, 0, 0.11, 0, () => k.art(0.95, 1.2, "a", 0, 2.35, 0)); k.at(16.15, 0, 5.9, E, () => k.bathtub()); k.at(16.5, 0, 7.4, 0, () => k.potted(1, "palm")); k.at(16.5, 0, 4.1, 0, () => k.potted(0.9)); k.at(11.75, 0, 7.2, 2.3, () => k.armchair(M.linenForest)); k.at(11.11, 0, 1.6, E, () => k.wardrobe(2.6, 2.8));
    // terrace, pool and garden
    const P = [1, 13.5, 12, 18]; k.floor(-3, 8.1, 19, 13.15, M.paving, -0.02); k.floorWithHole(-70, -70, 86, 90, [-3, 8.1, 19, 18.35], M.grass, -0.05); k.floor(-3, 13.15, 0.65, 18.35, M.grass, -0.05); k.floor(12.35, 13.15, 19, 18.35, M.grass, -0.05);
    k.pool(...P); for (let i = 0; i < 5; i++) k.box(1.7, 0.13, 0.66, M.travertineRough, 10.3, -0.01, 13.98 + i * 0.89);
    for (const x of [2.6, 4, 6.9, 8.3]) k.at(x, 0, 12, 0, () => k.lounger()); k.at(3.3, 0, 11.4, 0, () => k.parasol()); k.at(7.6, 0, 11.4, 0, () => k.parasol());
    k.pergola(13.2, 9.5, 17.8, 12.8, 2.8); k.at(16.4, 0, 11.1, W, () => k.sofa(2.8, M.linenDark, [M.linen, M.linenSand])); k.at(15.4, 0, 12.3, N, () => k.sofa(1.5, M.linenDark, [M.linen])); k.at(14.9, 0, 11, 0, () => k.coffeeTable(0.5, M.teak));
    k.at(-0.5, 0, 9, 0, () => k.potted(1.4, "leaf", M.clay)); k.at(3.9, 0, 8.55, 0, () => k.potted(1.1, "olive", M.clay)); k.at(7.3, 0, 8.55, 0, () => k.potted(1.1, "olive", M.clay)); k.at(11.5, 0, 8.45, 0, () => k.potted(1.3, "leaf", M.clay));
    for (let i = 0; i < 9; i++) k.at(18.6, 0, 8.6 + i * 0.95, i, () => k.broadleaf(2.1, 8)); k.hedge(19.4, -3, 20, 24, 2.2); k.hedge(-4.2, -3, -3.6, 24, 2.2); k.hedge(-4.2, 24, 20, 24.6, 2.2); k.steps(13.4, 13.4, 21.5, 1.4);
    for (const [x, z, h] of [[-1.8, 15, 6.5], [0, 21, 7.4], [6, 22.3, 6.6], [12, 22, 7.8], [17.2, 15.5, 7], [18, 21, 6.4]]) k.at(x, 0, z, 0, () => k.palm(h)); k.at(16.3, 0, 18.5, 0, () => k.tree(4.4, 1.8)); k.at(3, 0, 21, 0, () => k.tree(4, 1.6));
    k.tufts(1, 18.6, 12, 19.3, 130, 0.45); for (const [x, z, s, f] of [[-1, 18.5, 0.7, "pink"], [1.8, 19.9, 0.7, "white"], [5, 20, 0.6, "terra"], [8.5, 20.3, 0.75, "white"], [11, 20, 0.6, "pink"], [15, 20.5, 0.7, "gold"], [-2.4, 12, 0.6, "terra"]]) k.at(x, -0.04, z, 0, () => k.bush(s, k.blooms[f]));
    k.treeline(8, 9, 38);
    return {
      bounds: [-3.3, 0.1, 19.2, 23.8], centre: [8, 0, 9], span: 26, sun: [-8, 12, 12], water: 1,
      stops: {
        great: ["Great room", 5.35, 2.2, [1.4, 1.1, 5.4], ["kitchen", "mid"]], kitchen: ["Kitchen & dining", 6.3, 4.5, [9.2, 1.0, 1.5], ["great", "mid", "s0"]], s0: [0, 10.1, 4.25, 0, ["kitchen", "s1"]], s1: [0, 12.2, 4.1, 0, ["s0", "suite"]],
        suite: ["Main suite", 12.5, 5.5, [14.9, 0.85, 1.4], ["s1", "s2"]], s2: [0, 14.1, 6.6, 0, ["suite", "s3"]], s3: [0, 14.1, 8.75, 0, ["s2", "s4"]], s4: [0, 12.3, 9, 0, ["s3", "terrace", "s5"]],
        mid: [0, 5.6, 7.2, 0, ["great", "kitchen", "terrace"]], terrace: ["Terrace", 5.6, 9.8, [13.5, 1.05, 11.6], ["mid", "s4"]], s5: [0, 12.5, 13.3, 0, ["s4", "pool"]], pool: ["Pool & garden", 13.3, 19.4, [5.5, 1.3, 9], ["s5"]],
      }, start: "great",
    };
  }

  function pooldeck(k) {
    const { M } = k, P = [-7, -3, 7, 3];
    k.floorWithHole(-12, -9, 12, 7.2, [-7.35, -3.35, 7.35, 3.35], M.paving, -0.02); k.floorWithHole(-80, -80, 80, 80, [-12, -9, 12, 7.2], M.grass, -0.05); k.pool(...P, 1.4);
    // clubhouse arcade
    const ops = [-8.8, -4.4, 0, 4.4, 8.8].map((x) => ({ at: x + 12, w: 2.9, h: 3.4, trim: M.travertine })); k.floor(-12, -13.5, 12, -9, M.marble, 0);
    k.wall(-12, -9, 12, -9, { h: 4.3, t: 0.5, mat: M.terracotta, ops }); k.wall(-12, -13.5, 12, -13.5, { h: 4.3, mat: M.plaster, ops: [-8.8, -4.4, 4.4, 8.8].map((x) => ({ at: x + 12, w: 1.6, h: 2.9, sill: 0.6, glass: "dark" })) }); k.wall(-12, -13.5, -12, -9, { h: 4.3, mat: M.terracotta }); k.wall(12, -13.5, 12, -9, { h: 4.3, mat: M.terracotta }); k.roof(-12, -13.5, 12, -8.8, 4.3, { beams: 18, trim: M.travertine });
    for (const x of [-6.6, -2.2, 2.2, 6.6]) { k.pendant(x, -11.3, 4.2, 2.7, "globe"); k.lantern(x, 2.2, -8.6); } k.lamp(-4, 2.6, -11.3, 6, 8); k.lamp(4, 2.6, -11.3, 6, 8);
    k.at(-8.8, 0, -12.4, 0, () => { k.sofa(2.6); }); k.at(-8.8, 0, -11, 0, () => k.coffeeTable(0.5)); k.at(8.8, 0, -12.4, 0, () => k.sofa(2.6, M.linenSand)); k.at(8.8, 0, -11, 0, () => k.coffeeTable(0.5)); k.at(0, 0, -13.35, 0, () => k.consoleTable(1.8)); k.mirror(0, 1.3, -13.4, 1.1, 1.8); k.at(-4.4, 0, -12.9, 0, () => k.potted(1.3)); k.at(4.4, 0, -12.9, 0, () => k.potted(1.3));
    // sun deck
    for (const x of [-6.1, -4.7, -2.9, 2.9, 4.7, 6.1]) k.at(x, 0, 4.9, N, () => k.lounger()); for (const x of [-5.4, 5.4]) k.at(x, 0, 5.4, 0, () => k.parasol(2.7, 1.7)); for (const x of [-5.5, -4, 4, 5.5]) k.at(x, 0, -5, 0, () => k.lounger()); k.at(-4.75, 0, -5.5, 0, () => k.parasol(2.7, 1.6, M.linenTerra)); k.at(4.75, 0, -5.5, 0, () => k.parasol(2.7, 1.6, M.linenTerra));
    k.pergola(8.4, -2.1, 11.7, 2.1, 2.7); k.at(11, 0, 0, W, () => k.sofa(2.6, M.linen)); k.at(9.7, 0, 0, 0, () => k.coffeeTable(0.45));
    for (const [x, z, s] of [[-2.2, -8.3, 1.3], [2.2, -8.3, 1.3], [-6.6, -8.3, 1.3], [6.6, -8.3, 1.3], [-11.3, 3.5, 1.4], [11.2, 6.4, 1.3], [-11.2, 6.4, 1.3]]) k.at(x, 0, z, 0, () => k.potted(s, "leaf", M.clay));
    for (let i = 0; i < 13; i++) k.at(-12.9, 0, -7.5 + i * 1.15, i, () => k.broadleaf(2, 8)); for (let i = 0; i < 20; i++) k.at(-11.5 + i * 1.2, 0, 8.2 + (i % 2) * 0.5, i, () => (i % 3 ? k.bush(0.6, k.blooms[["pink", "white", "gold", "terra"][i % 4]]) : k.broadleaf(1.7, 8)));
    k.tufts(-12, 7.3, 12, 7.8, 220, 0.4); k.hedge(-15, 10, 15, 10.6, 2); k.hedge(-15, -14, -14.4, 10, 2); k.hedge(14.4, -14, 15, 10, 2);
    for (const [x, z, h] of [[-10.3, 8.6, 7], [-3.4, 9, 7.8], [3.6, 8.8, 6.9], [10.5, 8.8, 7.7], [13.2, 4.5, 7], [13.2, -4.5, 7.6], [-13.6, 5, 7.2], [-13.6, -4, 6.6]]) k.at(x, 0, z, 0, () => k.palm(h)); k.treeline(0, -2, 38);
    return {
      bounds: [-11.8, -13.3, 11.8, 7], centre: [0, 0, -2.5], span: 26, sun: [-9, 13, 9], water: 1,
      stops: {
        side: ["Poolside", -9.3, 5.6, [0, 0.9, -2], ["w", "q1"]], q1: [0, -7.5, 6.5, 0, ["side", "p2"]], p2: [0, 0, 6.5, 0, ["q1", "q2", "sun"]], q2: [0, 7.4, 6.5, 0, ["p2", "p3"]], sun: ["Sun deck", 0, 4.6, [-5.5, 0.7, 4.2], ["p2"]], p3: [0, 7.7, 4.4, 0, ["q2", "cab", "e"]], cab: ["Shaded lounge", 9.5, 3.3, [10.6, 0.75, -0.4], ["p3"]], e: [0, 7.7, -6.5, 0, ["p3", "club"]], w: [0, -9.2, -6.5, 0, ["side", "club"]],
        club: ["Clubhouse terrace", 0, -6.9, [3.5, 0.8, 3.5], ["e", "w", "inside"]], inside: ["Inside the arcade", 0, -11.2, [-7.5, 1.3, -11.8], ["club"]],
      }, start: "side",
    };
  }

  function arcade(k) {
    const { M } = k, n = 8, L = 28;
    k.floor(-2, -L, 2, 0.3, M.cotto);
    const ops = Array.from({ length: n }, (_, i) => ({ at: 1.75 + i * 3.5, w: 2.4, h: 3, trim: M.travertine }));
    for (const x of [-2, 2]) k.wall(x, -L, x, 0, { h: 4, t: 0.5, mat: M.sand, ops });
    // arched ribs across the walkway
    for (let i = 0; i <= n; i++) k.wall(-1.76, -i * 3.5, 1.76, -i * 3.5, { h: 4, t: 0.36, mat: M.plaster, walk: false, ao: false, ops: [{ at: 1.76, w: 3.3, h: 3.55, rise: 1.5, trim: M.travertine }] });
    k.roof(-2.25, -L - 0.2, 2.25, 0.2, 4, { over: 0.25 }); for (let i = 0; i < n; i++) k.lantern(0, 2.75, -1.75 - i * 3.5, 0.95); for (const i of [1, 3, 5, 7]) k.lamp(0, 2.6, -1.75 - i * 3.5, 5, 6);
    for (let i = 1; i < n; i++) for (const s of [-1, 1]) if ((i + (s > 0)) % 2) k.at(s * 1.45, 0, -i * 3.5 + 0.5, 0, () => k.potted(0.85, i % 3 ? "leaf" : "olive", M.clay));
    // gardens on both sides
    k.floor(-80, -90, 80, 60, M.grass, -0.05); for (const s of [-1, 1]) { k.floor(Math.min(s * 2, s * 3), -L, Math.max(s * 2, s * 3), 0, M.travertineRough, -0.02); for (let i = 0; i < n; i++) k.at(s * 3.6, -0.04, -3.5 * i - 3.5, 0, () => k.bush(0.5, k.blooms[["pink", "gold", "white", "terra"][(i + (s > 0)) % 4]])); k.hedge(s > 0 ? 11 : -11.6, -40, s > 0 ? 11.6 : -11, 4, 2); }
    for (const [x, z] of [[6.5, -5], [8.6, -19], [-7, -3.5], [-6.2, -12], [-8, -22]]) k.at(x, 0, z, 0, () => k.tree(4.2, 1.7)); for (const [x, z, h] of [[9, -11, 7], [5.5, -25, 6.5], [-9, -8, 7], [-5.4, -18, 6.4], [-9, -29, 7.4], [8.5, -1, 7]]) k.at(x, 0, z, 0, () => k.palm(h));
    k.floor(3, -14.4, 7.6, -11.8, M.paving, -0.025); k.at(7, 0, -13.1, W, () => k.bench(1.8, M.teak)); k.at(7.2, 0, -11.9, 0, () => k.potted(1.1, "olive", M.clay)); k.at(7.2, 0, -14.4, 0, () => k.potted(1.1, "olive", M.clay)); k.tufts(3.4, -11, 6, -10, 50); k.tufts(3.4, -17, 7, -15.3, 60);
    // fountain court
    k.floor(-7, -38, 7, -L, M.paving, -0.02); k.at(0, 0, -33, 0, () => k.fountain(1.5)); k.wall(-7, -38, 7, -38, { h: 3.4, t: 0.4, mat: M.terracotta, ops: [3, 7, 11].map((x) => ({ at: x, w: 2, h: 2.7, trim: M.travertine, glass: "dark" })) });
    for (const s of [-1, 1]) { k.at(s * 4.8, 0, -33, s > 0 ? W : E, () => k.bench(1.9, M.teak)); k.at(s * 6, 0, -36.8, 0, () => k.potted(1.5, "leaf", M.clay)); k.at(s * 6, 0, -29.2, 0, () => k.potted(1.4, "palm", M.clay)); k.hedge(s > 0 ? 7.2 : -7.8, -38, s > 0 ? 7.8 : -7.2, -28.6, 1.5); k.at(s * 2, 0, -37.4, 0, () => k.potted(1, "olive", M.clay)); }
    k.floor(-4, 0.3, 4, 5, M.paving, -0.02); k.treeline(0, -17, 36);
    return {
      bounds: [-10.6, -37.5, 10.6, 4.5], centre: [0, 0, -17], span: 34, sun: [-12, 12, 5], water: 1,
      stops: { start: ["The walkway", 0, 1.9, [0.1, 1.75, -10], ["mid"]], mid: ["Under the arches", 0, -12.3, [-3.2, 1.55, -18], ["start", "bench", "court"]], bench: ["Garden seat", 5.1, -12.3, [1, 1.9, -19], ["mid"]], court: ["Fountain court", 1.3, -28.9, [-0.6, 1.0, -34.5], ["mid"]] }, start: "start",
    };
  }

  function lobby(k) {
    const { M } = k, H = 4.2;
    k.floor(-7.1, -5.1, 7.1, 6.1, M.marble); k.wall(-7.1, -5, 7.1, -5, { h: H, mat: M.terracotta });
    const arches = [{ at: 2.3, w: 2, h: 3.2, glass: 1 }, { at: 5.5, w: 2, h: 3.2 }, { at: 8.7, w: 2, h: 3.2, glass: 1 }];
    k.wall(7, -5, 7, 6, { h: H, mat: M.sand, ops: arches }); k.wall(-7, -5, -7, 6, { h: H, mat: M.sand }); k.wall(-7.1, 6, 7.1, 6, { h: H, mat: M.sand, ops: [{ at: 2.4, w: 2, h: 3.2, glass: 1 }, { at: 7.1, w: 2.6, h: 3.3 }, { at: 11.8, w: 2, h: 3.2, glass: 1 }] }); k.roof(-7.1, -5.1, 7.1, 6.1, H, { beams: 9 });
    // the logo wall from the brand photo
    const A = { w: 4.8, h: 3.75 }; k.put(k.extr(k.archShape(A, 0.07), 0.05), M.led, 0, 0, -4.9); k.put(k.extr(k.archShape(A), 0.13), M.sand, 0, 0, -4.9);
    const draw = (x) => { x.clearRect(0, 0, 2048, 1024); x.scale(2, 2); x.textAlign = "center"; x.textBaseline = "alphabetic"; x.fillStyle = x.strokeStyle = "#fff"; x.font = "250px Marcellus, Georgia, serif"; x.textAlign = "left"; const word = x.measureText("RIS").width; x.save(); x.translate(512 - (230 + word) / 2 - 225, 0); x.fillText("RIS", 452, 290); x.lineWidth = 15; x.beginPath(); x.arc(330, 202, 98, 0, 7); x.stroke(); const leaf = (a, b, c, d, e, f, g, h) => { x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(c, d, e, f); x.quadraticCurveTo(g, h, a, b); x.fill(); }; leaf(326, 290, 262, 262, 268, 176, 330, 214); leaf(338, 290, 342, 214, 398, 190, 398, 262); x.restore(); x.textAlign = "center"; x.font = "44px Jost, sans-serif"; [..."RESIDENCES"].forEach((c, i) => x.fillText(c, 318 + i * 43, 385)); x.fillRect(170, 367, 100, 4); x.fillRect(752, 367, 100, 4); x.font = "500 27px Jost, sans-serif"; [..."WHERE ARCHITECTURE MEETS NATURE"].forEach((c, i) => x.fillText(c, 187 + i * 21.7, 446)); };
    const gold = k.drawn("logo", 2048, 1024, draw, { color: 0xc9973f, metalness: 0.75, roughness: 0.35, alphaTest: 0.3, alphaToCoverage: true });
    for (let i = 0; i < 7; i++) k.put(new window.THREE.PlaneGeometry(3.9, 1.95), gold, 0, 2.15, -4.76 + i * 0.007);
    k.slab(5.4, 0.1, 0.5, M.led, 0.2, 0.02, -4.55); k.slab(5.6, 0.46, 0.66, M.travertineRough, 0.2, 0.1, -4.5); k.slab(5.7, 0.07, 0.74, M.travertine, 0.2, 0.56, -4.5); k.solid(5.7, 0.8, 0.2, -4.5); k.blob(6.2, 1.5, 0.2, -4.3); k.books(-0.9, 0.63, -4.45, 0.1); k.bowl(-0.9, 0.73, -4.45, 1.1); k.at(-2, 0.63, -4.5, 0, () => k.bush(0.2));
    for (const x of [-3.5, -3.15, 3.5, 3.15]) { k.slab(0.16, H, 0.14, M.travertine, x, 0, -4.84); k.slab(0.03, H, 0.05, M.led, x + 0.1, 0, -4.85); }
    k.at(-3.5, 0, -3.5, 0.4, () => { k.pot(0.46, 0.85); k.at(0, 0.75, 0, 0, () => k.broadleaf(1.75, 15)); }); for (const [x, y] of [[1.9, 2.95], [2.25, 2.6]]) k.pendant(x, -4, H - 0.1, y, "tube"); k.lamp(2, 2.2, -3.8, 4, 4); k.lamp(-1.6, 0.6, -3.9, 3, 4, 0xffb765);
    // lounge
    k.at(3.9, 0, 0, 0, () => { k.roundRug(2.15); k.coffeeTable(0.6); }); k.at(3.9, 0, -1.85, 0, () => k.sofa(2.7, M.linen)); k.at(3.9, 0, 1.75, N, () => k.pouf(0.5)); k.at(2.35, 0, 0.2, E, () => k.armchair(M.linenTerra)); k.at(6.3, 0, -3.9, 0, () => k.potted(1.5)); k.at(5.6, 0, -2.2, 0, () => k.floorLamp()); k.at(6.4, 0, 5.3, 0, () => k.potted(1.3, "palm"));
    // concierge
    k.at(-5, 0, 0, E, () => { k.solid(3.2, 0.8); k.blob(3.7, 1.4); k.slab(3.2, 1.05, 0.7, M.travertineRough, 0, 0.04, 0); k.slab(3.1, 0.05, 0.6, M.led, 0, 0, 0); k.slab(3.35, 0.06, 0.85, M.walnut, 0, 1.09, 0); k.vase(-1.25, 1.15, 0, 1.2); k.books(0.9, 1.15, 0.1); for (const x of [-0.9, 0, 0.9]) k.pendant(x, 0.05, H - 0.1, 2.35, "globe"); k.lamp(0, 2.2, 0.2, 5, 5); });
    k.at(-6.88, 0, 0, E, () => { k.box(3.4, 2.5, 0.04, M.walnut, 0, 1.9, 0.02); for (let i = 0; i < 3; i++) { k.put(k.extr(k.archShape({ w: 0.8, h: 1.5 }), 0.03), M.sand, -1.1 + i * 1.1, 1.15, 0.04); k.vase(-1.1 + i * 1.1, 1.17, 0.14, 0.9, i % 2 ? M.ceramic : M.clay); k.box(0.9, 0.04, 0.24, M.oak, -1.1 + i * 1.1, 1.15, 0.14); } }); k.at(-6.3, 0, 5.3, 0, () => k.potted(1.4)); k.at(-6.88, 0, 3.6, E, () => k.art(1.2, 1.6, "a", 0, 1.9, 0)); k.at(-4.6, 0, 3.9, 0, () => k.pouf(0.45, M.linenForest));
    // garden
    k.floor(-60, -60, 70, 70, M.grass, -0.06); k.floor(7.1, -5, 11, 6, M.paving, -0.02); k.floor(-5, 6.1, 5, 12, M.paving, -0.02); k.at(10.2, 0, -3.5, 0, () => k.tree(4, 1.5)); k.at(10.4, 0, 4.9, 0, () => k.tree(3.8, 1.4)); k.at(12.5, 0, 0.6, 0, () => k.palm(6)); k.at(9.9, 0, 2.6, W, () => k.bench(1.7, M.teak)); for (const [x, z, f] of [[11.3, -1.6, "white"], [11.4, 1.7, "pink"], [11.6, 3.4, "terra"], [7.6, -4.4, "gold"], [11.5, -5, "pink"]]) k.at(x, 0, z, 0, () => k.bush(0.6, k.blooms[f])); k.hedge(13.5, -7, 14.1, 9, 2); k.hedge(6.5, -7.6, 14.1, -7, 2); k.hedge(7.5, 9, 14.1, 9.6, 2); for (const s of [-1, 1]) { k.at(s * 2.2, 0, 7, 0, () => k.potted(1.3, "olive", M.clay)); k.at(s * 5.6, 0, 9.5, 0, () => k.palm(6.5)); k.hedge(s > 0 ? 5.2 : -5.8, 11, s > 0 ? 5.8 : -5.2, 15, 1.4); } k.treeline(0, 0, 32);
    return {
      bounds: [-6.9, -4.9, 11.2, 11.5], centre: [0.8, 0, 0.5], span: 19, sun: [12, 9, 6],
      stops: { out: ["Front door", 0, 8.6, [0, 2, -4], ["arrive"]], arrive: ["Arrival", 0, 2.6, [0, 1.85, -5], ["out", "desk", "c"]], desk: ["Concierge", -1.9, 1.3, [-6, 1.35, -0.3], ["arrive", "c"]], c: [0, 0.9, 3.4, 0, ["arrive", "desk", "lounge"]], lounge: ["Lounge", 5.3, 3.4, [2.9, 1.15, -3.4], ["c", "g1"]], g1: [0, 6, 0.9, 0, ["lounge", "garden"]], garden: ["Garden court", 7.9, 0.2, [11, 1.05, 2.8], ["g1"]] }, start: "arrive",
    };
  }

  return { garden, townhouse, villa, pooldeck, arcade, lobby };
})();
