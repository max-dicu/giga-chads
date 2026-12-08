'use strict';
// GIGA CHADS – Spiellogik: Training, Auto-Training, Tore, Eier/Pets, Boss-Kämpfe, Rebirth, Speichern, HUD.
(function () {
  const D = window.GD, W = window.GW, P = MX.P;
  const KEY = 'gigachads-v1';
  const DEF = { kraft: 0, aus: 0, drops: 0, rb: 0, pets: [], eq: [], uid: 1, bosses: {}, auto: false, vol: 1, playT: 0, hatched: 0, reps: 0, won: false, skin: 'std', skins: [] };
  let S = MX.load(KEY, DEF);
  const G = (window.GC = { S, state: 'menu', near: null, fight: null, autoT: 0, saveT: 0 });
  const petMul = () => 1 + S.eq.reduce((a, u) => { const p = S.pets.find((q) => q.u === u); return a + (p ? D.PETS[p.id].m - 1 : 0); }, 0);
  const rbMul = () => 1 + S.rb * D.REB_BONUS;
  const maxHp = () => Math.round(100 + Math.sqrt(S.aus) * 3);
  const rebNeed = () => D.REB_BASE * Math.pow(D.REB_GROW, S.rb);
  const reqFor = (gi, ei) => (gi === 0 ? D.REQ1[ei] : D.GYMS[gi].need * [0, 4, 20, 0, 4][ei]);
  G.petMul = petMul; G.rbMul = rbMul; G.reqFor = reqFor; G.rebNeed = rebNeed;
  function save() { MX.save(KEY, S); }
  G.save = save;

  // ---------- Spieler ----------
  let hero = null, pets = [];
  const BASE = { skin: '#f0c090', top: '#1a1a1a', legs: '#2a3a6a', hair: '#2a1a0a' }; const look = () => (window.MXA ? MXA.look(BASE, S.skin) : BASE);
  function buildHero() { if (hero) MX.scene.remove(hero.root); hero = MX.human(look()); hero.root.add(namePlate()); MX.scene.add(hero.root); }
  function namePlate() { const l = MX.label('GIGA CHAD', '#ffd84a', 0.8); l.position.y = 2.7; return l; }
  function growHero() { const f = 1 + Math.min(1.4, Math.log10(S.kraft + 1) * 0.14); const T = hero.P; T.torso.scale.set(0.62 * f, 0.72, 0.36 * (0.8 + f * 0.2)); for (const a of [T.al, T.ar]) { a.scale.set(f, 1, f); a.position.x = Math.sign(a.position.x) * (0.31 + 0.11 * f); } }
  function rebuildPets() { for (const p of pets) MX.scene.remove(p.g); pets = []; S.eq.forEach((u, i) => { const p = S.pets.find((q) => q.u === u); if (!p) return; const g = W.petModel(D.PETS[p.id]); g.position.set(P.x, 0, P.z); pets.push({ g, i }); }); }

  // ---------- HUD ----------
  const hud = MX.ui('gcHud', 'left:10px;top:8px;font:700 16px system-ui,Arial;line-height:1.45;background:rgba(6,8,20,.55);padding:8px 12px;border-radius:12px;pointer-events:none;min-width:170px');
  const prompt = MX.ui('gcPrompt', 'left:50%;bottom:110px;transform:translateX(-50%);font:800 18px system-ui,Arial;background:rgba(6,8,20,.7);padding:8px 16px;border-radius:12px;pointer-events:none;display:none;text-align:center');
  const top = MX.ui('gcTop', 'right:10px;top:8px;display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end;max-width:60vw');
  const bars = MX.ui('gcBars', 'left:50%;top:10px;transform:translateX(-50%);width:min(460px,70vw);display:none;text-align:center;font:800 15px system-ui,Arial');
  bars.innerHTML = '<div id="gcBossN"></div><div class="mxBar"><i id="gcBossB"></i></div><div style="margin-top:6px">❤ Du</div><div class="mxBar"><i id="gcMeB" style="background:linear-gradient(90deg,#3ad86a,#a0ff6a)"></i></div>';
  const tb = (label, fn) => { const b = document.createElement('button'); b.className = 'mxbtn alt'; b.style.padding = '7px 11px'; b.innerHTML = label; b.onclick = (e) => { e.stopPropagation(); MX.sfx.click(); fn(); }; top.appendChild(b); return b; };
  tb('🐾 Pets', () => openPets()); tb('🔁 Rebirth', () => openRebirth()); const autoB = tb('🤖 Auto: AUS', () => setAuto(!S.auto)); tb('⚙️', () => openMenu());
  function setAuto(v) { S.auto = v; autoB.innerHTML = '🤖 Auto: ' + (v ? 'AN' : 'AUS'); autoB.className = 'mxbtn' + (v ? '' : ' alt'); autoB.style.padding = '7px 11px'; save(); }
  function drawHud() {
    hud.innerHTML = '💪 Kraft: <b>' + MX.fmt(S.kraft) + '</b><br>❤ Ausdauer: <b>' + MX.fmt(S.aus) + '</b> <small>(' + maxHp() + ' Leben)</small><br>💧 Tropfen: <b>' + MX.fmt(S.drops) + '</b><br>🐾 Pets ×' + petMul().toFixed(1) + (S.rb ? ' · 🔁 ' + S.rb + ' (×' + rbMul().toFixed(1) + ')' : '') + (window.MXNet && MXNet.near ? '<br><span style="color:#5aff8a">👥 Trainingspartner: +25 %</span>' : '');
  }

  // ---------- Interaktion ----------
  function nearest() { let best = null, bd = 1e9; for (const it of W.inter) { const d = Math.hypot(P.x - it.x, P.z - it.z); if (d < it.r && d < bd) { bd = d; best = it; } } return best; }
  function promptText(it) {
    if (!it) return null;
    if (it.type === 'equip') { const r = reqFor(it.gi, it.ei); if (S.kraft < r) return '🔒 ' + it.n + ': ab ' + MX.fmt(r) + ' 💪'; return it.n + ' – <b>' + (MX.isTouch ? 'Tippen' : 'Klick / E') + '</b> = trainieren (+' + MX.fmt(gain(it)) + ')'; }
    if (it.type === 'egg') return D.EGGS[it.egg].n + ' – ' + MX.fmt(D.EGGS[it.egg].price) + ' 💧 · <b>' + (MX.isTouch ? 'Tippen' : 'E') + '</b> = ausbrüten';
    if (it.type === 'boss') return S.bosses[D.BOSSES[it.bi].id] ? '✔ ' + it.n + ' besiegt – nochmal kämpfen: ' + (MX.isTouch ? 'Tippen' : 'E') : it.n + ' – <b>' + (MX.isTouch ? 'Tippen' : 'E') + '</b> = KAMPF';
    if (it.type === 'rebirth') return '🔁 Rebirth-Altar – <b>' + (MX.isTouch ? 'Tippen' : 'E') + '</b>';
  }
  function gain(it) { const E = D.EQUIP[it.ei]; return Math.max(1, Math.floor(E.base * D.GYMS[it.gi].mul * petMul() * rbMul() * (window.MXNet ? MXNet.bonus() : 1))); }
  function train(it) {
    const r = reqFor(it.gi, it.ei); if (S.kraft < r) { MX.toast('🔒 Dafür brauchst du ' + MX.fmt(r) + ' 💪 Kraft.'); MX.sfx.bad(); return false; }
    const E = D.EQUIP[it.ei], g = gain(it); if (E.t === 'kraft') S.kraft += g; else S.aus += g; S.drops += Math.max(1, Math.floor(g * 0.6)); S.reps++;
    hero.punch = 0.25; MX.float('+' + MX.fmt(g) + (E.t === 'kraft' ? ' 💪' : ' ❤'), P.x, P.y + 3, P.z, E.t === 'kraft' ? '#ffd84a' : '#ff8a8a'); MX.beep(420 + Math.random() * 80, 0.05, 'square', 0.03);
    if (S.reps % 25 === 0) growHero(); checkGates(); return true;
  }
  function hatch(gi) {
    const E = D.EGGS[gi]; if (S.drops < E.price) { MX.toast('💧 Zu wenig Tropfen – du brauchst ' + MX.fmt(E.price) + '.'); MX.sfx.bad(); return null; }
    if (S.pets.length >= 60) { MX.toast('🐾 Dein Pet-Inventar ist voll (60). Lösche schwache Pets unter 🐾 Pets.'); return null; }
    S.drops -= E.price; const tot = E.pets.reduce((a, p) => a + p[1], 0); let r = Math.random() * tot, id = E.pets[0][0]; for (const [pid, w] of E.pets) { r -= w; if (r <= 0) { id = pid; break; } }
    const p = { u: S.uid++, id }; S.pets.push(p); S.hatched++; const pd = D.PETS[id];
    if (S.eq.length < D.SLOTS(S.rb)) S.eq.push(p.u); else { const worst = S.eq.map((u) => S.pets.find((q) => q.u === u)).sort((a, b) => D.PETS[a.id].m - D.PETS[b.id].m)[0]; if (worst && D.PETS[worst.id].m < pd.m) S.eq[S.eq.indexOf(worst.u)] = p.u; }
    rebuildPets(); save(); MX.sfx.up(); MX.burst(P.x, 2, P.z, D.RCOL[pd.r], 26);
    MX.banner('🐣 ' + pd.n.toUpperCase(), '<span style="color:' + D.RCOL[pd.r] + '">' + pd.r + '</span> · ×' + pd.m + ' Training', 2600); return p;
  }
  G.train = train; G.hatch = hatch;
  function checkGates() { for (const g of W.gates) { const open = S.kraft >= g.need || S.bosses[D.BOSSES[g.gi - 1].id]; if (open === !g.box.on) continue; g.box.on = !open; g.mesh.visible = !open; g.label.visible = !open; if (open && G.state === 'play') { MX.banner('🔓 ' + D.GYMS[g.gi].n.toUpperCase() + ' OFFEN!', 'Neue Geräte, ein neues Ei und ein neuer Boss.'); MX.sfx.up(); } } }
  G.checkGates = checkGates;

  // ---------- Bosskampf ----------
  function startFight(bi) {
    const B = D.BOSSES[bi], spot = W.bossSpots[bi]; const m = W.bossModel(B); m.root.position.set(spot.x, 0, spot.z + 6);
    G.fight = { bi, B, m, hp: B.hp, me: maxHp(), atkT: 2.5, mark: null, spot, hitT: 0 }; MX.bounds = { x: spot.x, z: spot.z, r: spot.r }; P.x = spot.x; P.z = spot.z - 6;
    bars.style.display = 'block'; MX.banner('⚔️ ' + B.n.toUpperCase(), 'Klick/Tippen = zuschlagen · Raus aus dem roten Kreis!', 2600); MX.sfx.bad(); updBars();
  }
  function updBars() { const F = G.fight; if (!F) return; document.getElementById('gcBossN').textContent = '⚔️ ' + F.B.n + ' – ' + MX.fmt(Math.max(0, F.hp)) + ' / ' + MX.fmt(F.B.hp); document.getElementById('gcBossB').style.width = Math.max(0, F.hp / F.B.hp * 100) + '%'; document.getElementById('gcMeB').style.width = Math.max(0, F.me / maxHp() * 100) + '%'; }
  const hitDmg = () => Math.max(1, Math.floor(Math.max(S.kraft, 1) * 0.05 * rbMul()));
  function attack() { const F = G.fight; if (!F) return; const bp = F.m.root.position; if (Math.hypot(P.x - bp.x, P.z - bp.z) > 6.5 + F.B.s) { MX.toast('Näher ran!', 900); return; } if (F.hitT > 0) return; F.hitT = 0.12; const d = hitDmg(); F.hp -= d; hero.punch = 0.25; MX.sfx.hit(); MX.float('-' + MX.fmt(d), bp.x, 3 + F.B.s, bp.z, '#ff5a5a'); if (F.hp <= 0) endFight(true); updBars(); }
  function endFight(win) {
    const F = G.fight; if (!F) return; G.fight = null; MX.bounds = null; bars.style.display = 'none'; if (F.mark) MX.scene.remove(F.mark); MX.scene.remove(F.m.root);
    if (win) { const first = !S.bosses[F.B.id]; const rew = first ? F.B.reward : Math.floor(F.B.reward / 5); S.drops += rew; S.bosses[F.B.id] = true; MX.burst(P.x, 2, P.z, '#ffd84a', 40); MX.sfx.up(); checkGates();
      if (F.B.final && first) { S.won = true; MX.banner('👑 DU BIST DER GIGA CHAD!', 'Der Walross-Imperator ist besiegt. Die dunkle Zeit ist vorbei – +' + MX.fmt(rew) + ' 💧', 6000); }
      else MX.banner('🏆 ' + F.B.n.toUpperCase() + ' BESIEGT!', '+' + MX.fmt(rew) + ' 💧' + (first ? ' · Erster Sieg!' : ''), 3500); }
    else { MX.banner('💀 ZU SCHWACH!', 'Trainiere mehr Kraft und Ausdauer und komm wieder.', 3000); P.x = 0; P.z = 4; P.y = 0; }
    save();
  }
  function updFight(dt) {
    const F = G.fight; F.hitT -= dt; const bp = F.m.root.position; const dx = P.x - bp.x, dz = P.z - bp.z, d = Math.hypot(dx, dz);
    if (d > 4 + F.B.s * 0.5) { bp.x += dx / d * dt * 3.2; bp.z += dz / d * dt * 3.2; } F.m.root.rotation.y = Math.atan2(dx, dz); if (F.m.anim) F.m.anim(dt, d > 4 ? 4 : 0, false);
    F.atkT -= dt;
    if (F.atkT <= 0 && !F.mark) { F.mark = MX.mesh(new THREE.RingGeometry(0.2, 4, 32), MX.mat('#ff2a2a', { basic: true, op: 0.55 }), P.x, 0.08, P.z); F.mark.rotation.x = -Math.PI / 2; F.mark.castShadow = false; F.markT = 1.1; MX.beep(180, 0.3, 'sawtooth', 0.05, 120); }
    if (F.mark) { F.markT -= dt; F.mark.material.opacity = 0.35 + Math.sin(F.markT * 30) * 0.2; if (F.markT <= 0) { const inside = Math.hypot(P.x - F.mark.position.x, P.z - F.mark.position.z) < 4; MX.burst(F.mark.position.x, 0.5, F.mark.position.z, '#ff5a2a', 18); MX.noise(0.3, 0.3, 300); if (inside) { F.me -= F.B.dmg; MX.float('-' + F.B.dmg + ' ❤', P.x, 3, P.z, '#ff3030', true); } MX.scene.remove(F.mark); F.mark = null; F.atkT = MX.rand(1.6, 2.6); if (F.me <= 0) { endFight(false); return; } } }
    updBars();
  }
  G.startFight = startFight; G.attack = attack;

  // ---------- Rebirth ----------
  function doRebirth() { if (S.kraft < rebNeed()) return false; S.rb++; S.kraft = 0; S.aus = 0; S.drops = 0; save(); checkGates(); growHero(); rebuildPets(); MX.sfx.up(); MX.burst(P.x, 2, P.z, '#ffd84a', 50); MX.banner('🔁 REBIRTH ' + S.rb + '!', 'Alles ×' + rbMul().toFixed(1) + ' · Pet-Plätze: ' + D.SLOTS(S.rb), 3500); P.x = 0; P.z = 4; return true; }
  G.rebirth = doRebirth;
  function openRebirth() { const n = rebNeed(), ok = S.kraft >= n; const b = MX.modal('<h2>🔁 REBIRTH</h2><p>Du fängst bei 0 Kraft, 0 Ausdauer und 0 Tropfen an – <b>Pets und besiegte Bosse bleiben</b>.</p><p>Dafür bekommst du dauerhaft <b>+' + D.REB_BONUS * 100 + ' %</b> auf alles (jetzt ×' + rbMul().toFixed(1) + ' → ×' + (rbMul() + D.REB_BONUS).toFixed(1) + ') und alle 2 Rebirths einen Pet-Platz mehr.</p><p>Nötig: <b>' + MX.fmt(n) + ' 💪</b> (du hast ' + MX.fmt(S.kraft) + ')</p><button class="mxbtn" id="gcRb" ' + (ok ? '' : 'disabled') + '>REBIRTH!</button>'); b.querySelector('#gcRb').onclick = () => { if (doRebirth()) MX.closeModal(); }; }

  // ---------- Pets-Fenster ----------
  function openPets() {
    const slots = D.SLOTS(S.rb); const list = S.pets.slice().sort((a, b) => D.PETS[b.id].m - D.PETS[a.id].m);
    let h = '<h2>🐾 PETS</h2><div>Ausgerüstet: ' + S.eq.length + '/' + slots + ' · Gesamt ×' + petMul().toFixed(1) + ' · ' + S.pets.length + '/60</div><div style="display:flex;gap:6px;margin:6px 0"><button class="mxbtn alt" id="gcBest">⭐ Beste ausrüsten</button><button class="mxbtn alt" id="gcDel">🗑️ Gewöhnliche löschen (nicht ausgerüstet)</button></div><div class="g">';
    for (const p of list) { const d = D.PETS[p.id], on = S.eq.includes(p.u); h += '<button class="it ' + (on ? 'on' : '') + '" data-u="' + p.u + '"><b style="color:' + D.RCOL[d.r] + '">' + d.n + '</b><small>' + d.r + ' · ×' + d.m + '</small><small>' + (on ? '✔ ausgerüstet' : 'antippen = ausrüsten') + '</small></button>'; }
    if (!list.length) h += '<p>Noch keine Pets. Kauf ein Ei am Stand links in jedem Gym!</p>';
    const b = MX.modal(h + '</div>');
    b.querySelectorAll('[data-u]').forEach((el) => el.onclick = () => { const u = +el.dataset.u, i = S.eq.indexOf(u); if (i >= 0) S.eq.splice(i, 1); else if (S.eq.length < slots) S.eq.push(u); else { MX.toast('Alle ' + slots + ' Plätze voll – erst eins abnehmen.'); return; } rebuildPets(); save(); openPets(); });
    b.querySelector('#gcBest').onclick = () => { S.eq = list.slice(0, slots).map((p) => p.u); rebuildPets(); save(); openPets(); };
    b.querySelector('#gcDel').onclick = () => { const n0 = S.pets.length; S.pets = S.pets.filter((p) => S.eq.includes(p.u) || D.PETS[p.id].r !== 'Gewöhnlich'); MX.toast('🗑️ ' + (n0 - S.pets.length) + ' Pets gelöscht'); save(); openPets(); };
  }
  function openMenu() {
    const b = MX.modal('<h2>⚙️ MENÜ</h2><p>Spielzeit: ' + Math.floor(S.playT / 60) + ' min · Wiederholungen: ' + MX.fmt(S.reps) + ' · Eier: ' + S.hatched + ' · Bosse: ' + Object.keys(S.bosses).length + '/4</p><p><b>Steuerung:</b> ' + (MX.isTouch ? 'Links ziehen = laufen, rechts ziehen = Kamera, zwei Finger = Zoom, Tippen = trainieren/kämpfen.' : 'WASD laufen, Maus ziehen = Kamera, Mausrad = Zoom, Klick/E = trainieren/kämpfen, Leertaste springen, Shift rennen, F = Auto-Training.') + '</p><p>Gespeichert wird automatisch in diesem Browser (kein Online-Konto).</p><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="mxbtn alt" id="gcVol">🔊 Ton: ' + (S.vol ? 'AN' : 'AUS') + '</button><button class="mxbtn alt" id="gcReset">🗑️ Spielstand löschen</button></div>');
    b.querySelector('#gcVol').onclick = () => { S.vol = S.vol ? 0 : 1; MX.vol = S.vol; save(); openMenu(); };
    b.querySelector('#gcReset').onclick = (e) => { if (e.target.dataset.sure) { localStorage.removeItem(KEY); location.reload(); } else { e.target.dataset.sure = 1; e.target.textContent = '⚠️ Wirklich alles löschen? Nochmal tippen'; } };
  }

  // ---------- Aktion ----------
  function action() {
    if (G.state !== 'play' || MX.uiOpen) return;
    if (G.fight) { attack(); return; }
    const it = G.near; if (!it) { hero.punch = 0.25; return; }
    if (it.type === 'equip') train(it); else if (it.type === 'egg') hatch(it.egg); else if (it.type === 'boss') startFight(it.bi); else if (it.type === 'rebirth') openRebirth();
  }
  G.action = action; MX.onAction = action;
  MX.btn('⬆️', () => { MX.jumpReq = true; }); MX.btn('💥', () => action(), { big: true });

  // ---------- Start ----------
  G.start = () => {
    document.getElementById('menu').style.display = 'none'; G.state = 'play'; MX.vol = S.vol; MX.audio();
    P.x = 0; P.z = 4; P.y = 0; MX.cam.yaw = Math.PI; buildHero(); growHero(); rebuildPets(); checkGates(); setAuto(!!S.auto); if (window.MXNet) MXNet.show(true);
    if (!S.reps) MX.banner('💧 WILLKOMMEN, GIGA CHAD', 'Geh nach vorne ins Pfützen-Gym und trainiere!', 4000);
  };
  G.update = (dt) => {
    W.updateRain(dt, P); if (W.altarRing) W.altarRing.rotation.y += dt; if (window.MXNet) MXNet.update(dt, G.state === 'play');
    if (G.state !== 'play') { MX.cam.yaw += dt * 0.05; MX.updateCam({ x: 0, y: 0, z: 30 }, dt); return; }
    S.playT += dt; if (MX.hit('KeyE')) action(); if (MX.hit('KeyF')) setAuto(!S.auto); if (MX.hit('KeyP')) openPets();
    P.speed = 9 + Math.min(10, Math.log10(S.aus + 1) * 1.6);
    MX.movePlayer(dt, { lock: MX.uiOpen });
    hero.root.position.set(P.x, P.y, P.z); hero.root.rotation.y = P.yaw; hero.anim(dt, P.sp, !P.ground);
    pets.forEach((p, i) => { const a = P.yaw + Math.PI + (i - (pets.length - 1) / 2) * 0.7, tx = P.x + Math.sin(a) * 2.2, tz = P.z + Math.cos(a) * 2.2; p.g.position.x += (tx - p.g.position.x) * Math.min(1, dt * 5); p.g.position.z += (tz - p.g.position.z) * Math.min(1, dt * 5); p.g.position.y = P.y + Math.abs(Math.sin(S.playT * 6 + i)) * 0.25; p.g.rotation.y = P.yaw; });
    if (G.fight) updFight(dt);
    G.near = G.fight ? null : nearest(); const pt = G.fight ? null : promptText(G.near); prompt.style.display = pt ? 'block' : 'none'; if (pt) prompt.innerHTML = pt;
    if (S.auto && G.near && G.near.type === 'equip' && !MX.uiOpen) { G.autoT -= dt; if (G.autoT <= 0) { G.autoT = 0.33; train(G.near); } }
    G.saveT += dt; if (G.saveT > 8) { G.saveT = 0; save(); }
    drawHud(); MX.updateCam({ x: P.x, y: P.y, z: P.z }, dt);
  };
  // ---------- Online + Adventskalender ----------
  if (window.MXNet) MXNet.setup({ game: 'giga', bonusText: 'wer nah beieinander trainiert, bekommt beide +25 % 💪',
    self: () => (G.state === 'play' && hero ? { x: P.x, y: P.y, z: P.z, yaw: P.yaw, sp: P.sp, air: !P.ground, pv: hero.punch } : null),
    look, zone: () => 'welt', info: () => '💪 ' + MX.fmt(S.kraft) + (S.rb ? ' · 🔁' + S.rb : '') });
  if (window.MXA) { const A = MXA.setup({ key: 'gigachads', title: 'GIGA ADVENT', S, save, coinName: 'Tropfen', coinIcon: '💧', coins: (d) => d * 300 + (d === 6 ? 4000 : d === 20 ? 15000 : 0), getCoins: () => Math.floor(S.drops), addCoins: (n) => { S.drops += n; }, onSkin: () => { if (hero) { buildHero(); growHero(); } }, col: ['#1a1040', '#ffd84a', '#ff3a9a'], deco: ['🎄', '💪', '🦭'] });
    if (A) { const b = A.button('🎄 Adventskalender'); b.style.cssText = 'background:linear-gradient(135deg,#1a8a4a,#d8202a);color:#fff;box-shadow:0 5px 0 #6a1010;position:relative'; const row = document.querySelector('#menu .row'); if (row) row.appendChild(b); if (window.MXNet) MXNet.addEl(A.button('🎄')); } }
  addEventListener('beforeunload', save); document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });
})();
