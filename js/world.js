'use strict';
// GIGA CHADS – Welt: nasse Neon-Stadt bei Nacht, Regen, Pfützen, 4 Gyms mit Geräten, Tore, Boss-Plattformen, Ei-Stände.
(function () {
  const T = THREE, D = window.GD;
  const W = (window.GW = { inter: [], gates: [], bossSpots: [], rain: null });
  const add = (o) => (MX.scene.add(o), o);
  function windowsTex(col) {
    const c = document.createElement('canvas'); c.width = 64; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#0c0e18'; g.fillRect(0, 0, 64, 128);
    for (let y = 4; y < 128; y += 10) for (let x = 4; x < 64; x += 10) { if (Math.random() < 0.45) { g.fillStyle = Math.random() < 0.5 ? col : '#ffe8a0'; g.globalAlpha = 0.5 + Math.random() * 0.5; g.fillRect(x, y, 6, 6); } }
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.encoding = T.sRGBEncoding; return t;
  }
  W.build = () => {
    // Boden: nasser Asphalt + Straße + Pfützen mit Neon-Spiegelung
    MX.mesh('box', '#10131f', 0, -0.5, 110, 140, 1, 300).castShadow = false;
    MX.mesh('box', '#181c2a', 0, 0.01, 110, 10, 0.02, 300).castShadow = false;
    for (let z = -20; z < 250; z += 8) MX.mesh('box', '#c8c8a0', 0, 0.03, z, 0.3, 0.02, 3).castShadow = false;
    const pc = ['#ff3a9a', '#40e0ff', '#7a5ad0', '#ffd84a'];
    for (let i = 0; i < 46; i++) { const p = MX.mesh(new T.CircleGeometry(1, 18), MX.mat(MX.pick(pc), { basic: true, op: 0.22 }), MX.rand(-40, 40), 0.04, MX.rand(-15, 240), MX.rand(1, 3.5), MX.rand(0.6, 1.4), 1); p.rotation.x = -Math.PI / 2; p.castShadow = false; }
    // Hochhäuser links/rechts mit Fenstern und Neon-Schildern
    const tx = [windowsTex('#ff3a9a'), windowsTex('#40e0ff'), windowsTex('#a080ff')];
    for (const s of [-1, 1]) for (let z = -20; z < 250; z += 16) {
      const h = MX.rand(18, 60), w = MX.rand(10, 15), t = MX.pick(tx).clone(); t.needsUpdate = true; t.repeat.set(w / 8, h / 10);
      const b = MX.mesh('box', new T.MeshLambertMaterial({ color: '#ffffff', map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.6 }), s * (52 + w / 2), h / 2, z, w, h, 14); b.castShadow = false;
      if (Math.random() < 0.45) { const n = MX.label(MX.pick(['GIGA', 'CHAD', 'NASS', 'GYM 24/7', 'PROTEIN', 'WALROSS-BAR', 'RAMEN', 'KRAFT']), MX.pick(pc), 2.2); n.position.set(s * 51.5, MX.rand(8, h - 4), z); add(n); }
    }
    // Seitenwände (unsichtbar) + Anfang/Ende
    MX.solid(-46, 110, 2, 300, 30); MX.solid(46, 110, 2, 300, 30); MX.solid(0, -22, 100, 2, 30); MX.solid(0, 236, 100, 2, 30);
    // Plaza mit Rebirth-Altar
    MX.mesh('cyl', '#22263a', 0, 0.06, 0, 16, 0.12, 16).castShadow = false;
    const alt = MX.mesh('cyl', '#3a2a5a', 0, 0.6, -10, 3, 1.2, 3); MX.solid(0, -10, 5, 5, 1.2);
    const ring = MX.mesh('tor', MX.mat('#ffd84a', { basic: true }), 0, 3.2, -10, 2.2, 2.2, 2.2); W.altarRing = ring;
    const la = MX.label('🔁 REBIRTH-ALTAR', '#ffd84a', 1.4); la.position.set(0, 6.2, -10); add(la);
    W.inter.push({ type: 'rebirth', x: 0, z: -10, r: 5, n: '🔁 Rebirth' });
    const sign = MX.label('GIGA CHADS – DUNKLE ZEIT IM NASSEN UNIVERSUM', '#40e0ff', 1.6); sign.position.set(0, 9, -16); add(sign);
    // Gyms
    D.GYMS.forEach((G, gi) => {
      const z = G.z; MX.mesh('box', G.floor, 0, 0.08, z, 44, 0.16, 34).castShadow = false;
      for (const x of [-22, 22]) for (const zz of [-17, 17]) { MX.mesh('box', G.col, x, 4, z + zz, 0.6, 8, 0.6); }
      for (const zz of [-17, 17]) MX.mesh('box', G.col, 0, 8, z + zz, 44.6, 0.4, 0.6);
      const ln = MX.label(G.n, G.col, 2.4); ln.position.set(0, 10, z - 17); add(ln);
      D.EQUIP.forEach((E, ei) => { const x = E.dx, ez = z + E.dz; equipModel(E, x, ez, G.col, gi); W.inter.push({ type: 'equip', x, z: ez, r: 3.4, gi, ei, n: E.n }); });
      // Tor davor
      if (gi > 0) { const gz = z - 24; const gm = MX.mesh('box', MX.mat(G.col, { basic: true, op: 0.35 }), 0, 4, gz, 90, 8, 0.6); gm.castShadow = false; const b = MX.solid(0, gz, 90, 1.2, 12); const gl = MX.label('🔒 ' + MX.fmt(G.need) + ' 💪 KRAFT NÖTIG', '#ffffff', 1.8); gl.position.set(0, 5, gz - 0.6); add(gl); W.gates.push({ gi, mesh: gm, label: gl, box: b, need: G.need }); }
      // Ei-Stand (links) und Boss-Plattform (rechts außen)
      const egg = D.EGGS[gi]; eggStand(-30, z, egg, G.col); W.inter.push({ type: 'egg', x: -30, z, r: 4.5, egg: gi, n: egg.n });
      const B = D.BOSSES[gi]; MX.mesh('cyl', '#2a0e14', 31, 0.1, z, 13, 0.2, 13).castShadow = false; const bl = MX.label('⚔️ BOSS: ' + B.n, '#ff5a5a', 1.6); bl.position.set(31, 12 + B.s, z); add(bl);
      W.bossSpots.push({ gi, x: 31, z, r: 12.5 }); W.inter.push({ type: 'boss', x: 31, z, r: 14, bi: gi, n: '⚔️ ' + B.n });
    });
    // Sterne über der Kosmos-Pfütze
    const sg = new T.BufferGeometry(), sp = []; for (let i = 0; i < 500; i++) sp.push(MX.rand(-120, 120), MX.rand(20, 120), MX.rand(160, 330)); sg.setAttribute('position', new T.Float32BufferAttribute(sp, 3)); add(new T.Points(sg, new T.PointsMaterial({ color: '#ffffff', size: 0.6, fog: false })));
    // Regen
    const n = MX.isTouch ? 700 : 1600, rg = new T.BufferGeometry(), rp = new Float32Array(n * 6);
    for (let i = 0; i < n; i++) { const x = MX.rand(-40, 40), y = MX.rand(0, 40), z = MX.rand(-40, 40); rp.set([x, y, z, x, y - 0.7, z], i * 6); }
    rg.setAttribute('position', new T.BufferAttribute(rp, 3)); W.rain = add(new T.LineSegments(rg, new T.LineBasicMaterial({ color: '#8ab0ff', transparent: true, opacity: 0.45 }))); W.rain.frustumCulled = false;
  };
  W.updateRain = (dt, P) => { const a = W.rain.geometry.attributes.position, p = a.array; for (let i = 0; i < p.length; i += 6) { p[i + 1] -= 34 * dt; p[i + 4] -= 34 * dt; if (p[i + 4] < 0) { const x = MX.rand(-40, 40), z = MX.rand(-40, 40), y = MX.rand(30, 42); p[i] = p[i + 3] = x; p[i + 2] = p[i + 5] = z; p[i + 1] = y; p[i + 4] = y - 0.7; } } a.needsUpdate = true; W.rain.position.set(P.x, 0, P.z); };
  function equipModel(E, x, z, col, gi) {
    const g = new T.Group(); g.position.set(x, 0, z); add(g); const m = (geo, c, a, b, cc, sx, sy, sz) => MX.mesh(geo, c, a, b, cc, sx, sy, sz, g);
    const metal = '#9aa0b0', dark = '#2a2e3a';
    if (E.n.includes('Hantelbank')) { m('box', dark, 0, 0.6, 0, 1, 0.25, 2.4); m('box', metal, 0, 0.3, 0, 0.2, 0.6, 2); m('cyl', metal, 0, 1.6, -0.6, 0.06, 2.6, 0.06).rotation.z = Math.PI / 2; for (const s of [-1, 1]) m('cyl', col, s * 1.1, 1.6, -0.6, 0.45, 0.16, 0.45).rotation.z = Math.PI / 2; MX.solid(x, z, 1.4, 2.6, 0.75); }
    else if (E.n.includes('Langhantel')) { for (const s of [-1, 1]) m('box', metal, s * 1.4, 1.2, 0, 0.15, 2.4, 0.15); m('cyl', metal, 0, 1.8, 0, 0.07, 3.6, 0.07).rotation.z = Math.PI / 2; for (const s of [-1, 1]) m('cyl', col, s * 1.6, 1.8, 0, 0.6, 0.22, 0.6).rotation.z = Math.PI / 2; }
    else if (E.n.includes('Riesen')) { m('cyl', metal, 0, 1.6, 0, 0.25, 5, 0.25).rotation.z = Math.PI / 2; for (const s of [-1, 1]) m('sph', col, s * 2.6, 1.6, 0, 1.4, 1.4, 1.4); MX.solid(x, z, 7.6, 2.6, 3); }
    else if (E.n.includes('Laufband')) { m('box', dark, 0, 0.25, 0, 1.4, 0.5, 3); m('box', '#111', 0, 0.52, 0, 1.2, 0.04, 2.6); for (const s of [-1, 1]) m('box', metal, s * 0.65, 1.1, -1.3, 0.1, 1.4, 0.1); m('box', col, 0, 1.75, -1.3, 1.4, 0.3, 0.3); }
    else { m('box', metal, 0, 3.6, 0, 0.2, 0.2, 2.4); m('cyl', '#9a2a2a', 0, 2, 0.8, 0.55, 2, 0.55); m('box', metal, 0, 1.8, -1.2, 0.2, 3.6, 0.2); MX.solid(x, z + 0.8, 1.2, 1.2, 3); }
    const lb = MX.label(E.n, '#ffffff', 1.1); lb.position.set(x, 3.6, z); add(lb); E['lbl' + gi] = lb;
  }
  function eggStand(x, z, egg, col) {
    MX.block(x, 0, z, 4, 1.2, 4, '#2a2e3a'); const e = MX.mesh('sph', col, x, 2.3, z, 0.9, 1.15, 0.9); W.inter.length; (W.eggs = W.eggs || []).push(e);
    const lb = MX.label(egg.n + ' · ' + MX.fmt(egg.price) + ' 💧', '#ffd84a', 1.2); lb.position.set(x, 4.4, z); add(lb);
  }
  // Pet-Modelle (klein, folgen dem Spieler)
  W.petModel = (p) => {
    const g = new T.Group(); const c = p.c, m = (geo, cc, a, b, d, sx, sy, sz, o) => MX.mesh(geo, cc, a, b, d, sx, sy, sz, g, o);
    const o = p.ghost ? { op: 0.6 } : undefined;
    if (p.k === 'cat') { m('sph', c, 0, 0.45, 0, 0.42, 0.36, 0.55, o); m('sph', c, 0, 0.8, 0.42, 0.32, 0.3, 0.3, o); for (const s of [-1, 1]) m('cone', c, s * 0.16, 1.1, 0.42, 0.09, 0.2, 0.09, o); m('cyl', c, 0, 0.6, -0.6, 0.06, 0.6, 0.06, o).rotation.x = 0.8; if (p.spots) { m('sph', '#e8862a', 0.2, 0.62, -0.1, 0.18, 0.12, 0.2); m('sph', '#1a1a1a', -0.18, 0.6, 0.15, 0.15, 0.1, 0.17); m('sph', '#e8862a', -0.12, 0.92, 0.5, 0.12, 0.08, 0.1); } }
    else if (p.k === 'dog') { m('sph', c, 0, 0.5, 0, 0.45, 0.42, 0.65); m('sph', c, 0, 0.9, 0.5, 0.34, 0.32, 0.36); for (const s of [-1, 1]) m('box', c, s * 0.26, 1.0, 0.45, 0.12, 0.3, 0.2); m('sph', '#1a1a1a', 0, 0.86, 0.86, 0.07, 0.06, 0.06); }
    else if (p.k === 'walrus') { m('sph', c, 0, 0.55, 0, 0.6, 0.5, 0.75); m('sph', c, 0, 0.85, 0.5, 0.42, 0.38, 0.4); for (const s of [-1, 1]) m('cone', '#fffbea', s * 0.14, 0.52, 0.8, 0.05, 0.4, 0.05).rotation.x = Math.PI; }
    else if (p.k === 'frog') { m('sph', c, 0, 0.35, 0, 0.45, 0.32, 0.45); for (const s of [-1, 1]) { m('sph', c, s * 0.2, 0.68, 0.2, 0.14, 0.14, 0.14); m('sph', '#111', s * 0.2, 0.72, 0.31, 0.06, 0.06, 0.06); } }
    else if (p.k === 'cloud') { for (let i = 0; i < 4; i++) m('sph', c, (i - 1.5) * 0.3, 1 + (i % 2) * 0.12, 0, 0.32, 0.28, 0.3); }
    else if (p.k === 'worm') { for (let i = 0; i < 5; i++) m('sph', c, 0, 0.25 + Math.sin(i) * 0.1, i * 0.25 - 0.5, 0.2, 0.2, 0.2); m('cone', '#ffd040', 0, 0.55, 0.5, 0.15, 0.2, 0.15); }
    else if (p.k === 'jelly') { m('sph', c, 0, 1.1, 0, 0.45, 0.35, 0.45, { op: 0.75 }); for (let i = 0; i < 5; i++) m('cyl', c, Math.sin(i) * 0.25, 0.65, Math.cos(i) * 0.25, 0.03, 0.6, 0.03); }
    else if (p.k === 'star') { m('ico', c, 0, 1.1, 0, 0.4, 0.4, 0.4, { basic: true }); }
    else if (p.k === 'ufo') { m('sph', '#c0c8d8', 0, 1, 0, 0.6, 0.16, 0.6); m('sph', c, 0, 1.12, 0, 0.26, 0.2, 0.26, { op: 0.8 }); }
    else { m('sph', '#000', 0, 1, 0, 0.42, 0.42, 0.42, { basic: true }); m('tor', '#a060ff', 0, 1, 0, 0.6, 0.6, 0.6, { basic: true }).rotation.x = 1.3; }
    g.traverse((q) => { if (q.isMesh) q.castShadow = false; }); MX.scene.add(g); return g;
  };
  // Bosse
  W.bossModel = (B) => {
    if (B.id === 'walross') { const g = new T.Group(); const m = (geo, c, a, b, d, sx, sy, sz) => MX.mesh(geo, c, a, b, d, sx, sy, sz, g); m('sph', B.col, 0, 1.6, 0, 1.6, 1.3, 2); m('sph', B.col, 0, 2.6, 1.3, 1.1, 1, 1); for (const s of [-1, 1]) { m('cone', '#fffbea', s * 0.4, 1.7, 2.1, 0.14, 1.2, 0.14).rotation.x = Math.PI; m('sph', '#111', s * 0.45, 3.1, 2.1, 0.12, 0.12, 0.12); m('box', B.col, s * 1.4, 0.5, 1, 0.5, 0.2, 1); } m('cyl', '#ffd040', 0, 3.75, 1.2, 0.6, 0.5, 0.6); for (let i = 0; i < 5; i++) m('cone', '#ffd040', Math.sin(i * 1.256) * 0.5, 4.2, 1.2 + Math.cos(i * 1.256) * 0.5, 0.12, 0.4, 0.12); g.scale.setScalar(B.s / 2.2); MX.scene.add(g); return { root: g, anim() {} }; }
    const pal = { viktor: { skin: '#9ab890', top: '#3a5a3a', legs: '#2a3a2a', hair: '#1a2a1a' }, richard: { skin: '#e8c0a0', top: '#4a6a9a', legs: '#2a2a3a', hair: '#6a6a6a' }, grimmel: { skin: '#8a8ab8', top: '#2a1a4a', legs: '#1a1a2a', hair: '#ff3a9a' } }[B.id] || {};
    const h = MX.human(Object.assign({ s: B.s }, pal)); MX.scene.add(h.root); return h;
  };
})();
