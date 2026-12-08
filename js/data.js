'use strict';
// GIGA CHADS – Daten: Gyms, Geräte, Bosse, Eier & Pets, Rebirth. Alles hier ändern, um das Spiel auszubalancieren.
window.GD = {
  // Gyms entlang des Wegs (z = Mitte). need = nötige Kraft, um das Tor davor zu öffnen. mul = Trainings-Faktor der Geräte
  GYMS: [
    { id: 'pfuetze', n: '💧 Pfützen-Gym', z: 40, need: 0, mul: 1, col: '#3a8ad0', floor: '#1a2a40' },
    { id: 'regen', n: '🌧️ Regen-Gym', z: 95, need: 5000, mul: 12, col: '#7a5ad0', floor: '#221a40' },
    { id: 'neon', n: '🌃 Neon-Turm-Gym', z: 150, need: 500000, mul: 150, col: '#ff3a9a', floor: '#2a1028' },
    { id: 'kosmos', n: '🌌 Kosmos-Pfütze', z: 205, need: 50000000, mul: 2500, col: '#40e0ff', floor: '#0a1a2a' }
  ],
  // Geräte pro Gym: kraft (Hantelbank, Langhantel, Riesen-Hantel) und ausdauer (Laufband). base = Gewinn pro Wiederholung
  EQUIP: [
    { t: 'kraft', n: '🏋️ Hantelbank', base: 1, dx: -10, dz: -6 },
    { t: 'kraft', n: '💪 Langhantel', base: 2.5, dx: 10, dz: -6, req: 0.2 },
    { t: 'kraft', n: '🗿 Riesen-Hantel', base: 6, dx: 0, dz: 8, req: 1 },
    { t: 'ausdauer', n: '🏃 Laufband', base: 1, dx: -10, dz: 6 },
    { t: 'ausdauer', n: '🥊 Boxsack', base: 2.5, dx: 10, dz: 6, req: 0.2 }
  ],
  // req bei Geräten: Anteil der Tor-Kraft des NÄCHSTEN Gyms, ab dem das Gerät nutzbar ist (Gym 1: feste Werte unten)
  REQ1: [0, 300, 1500, 0, 300],
  // Bosse: power = Kraft-Empfehlung; hp = Lebenspunkte; dmg = Schaden pro Treffer (gegen Ausdauer-Leben); reward = Tropfen
  BOSSES: [
    { id: 'viktor', n: 'Der Nasse Viktor', gym: 0, hp: 25000, dmg: 18, reward: 4000, col: '#5a8a5a', s: 2.6 },
    { id: 'richard', n: 'Regen-Richard', gym: 1, hp: 3000000, dmg: 40, reward: 400000, col: '#8a6a4a', s: 3.2 },
    { id: 'grimmel', n: 'Neon-Grimmel', gym: 2, hp: 400000000, dmg: 90, reward: 60000000, col: '#3a3a6a', s: 3.8 },
    { id: 'walross', n: 'WALROSS-IMPERATOR', gym: 3, hp: 90000000000, dmg: 200, reward: 20000000000, col: '#6a4a3a', s: 5, final: true }
  ],
  // Eier: Preis in Tropfen, Pets mit Gewicht (Häufigkeit) und Multiplikator
  EGGS: [
    { id: 'e1', n: '🥚 Pfützen-Ei', price: 150, gym: 0, pets: [['frosch', 50], ['walrossbaby', 30], ['mathilda', 15], ['masik', 5]] },
    { id: 'e2', n: '🌧️ Regen-Ei', price: 25000, gym: 1, pets: [['wolke', 45], ['pusha', 30], ['regenwurm', 20], ['goldfrosch', 5]] },
    { id: 'e3', n: '🌃 Neon-Ei', price: 4000000, gym: 2, pets: [['qualle', 45], ['neonkatze', 30], ['grimmelchen', 20], ['diskowalross', 5]] },
    { id: 'e4', n: '🌌 Kosmos-Ei', price: 900000000, gym: 3, pets: [['stern', 45], ['ufo', 30], ['schwarzloch', 20], ['kosmoswalross', 5]] }
  ],
  PETS: {
    frosch: { n: 'Pfützenfrosch', r: 'Gewöhnlich', m: 1.2, c: '#4ac04a', k: 'frog' },
    walrossbaby: { n: 'Walross-Baby', r: 'Ungewöhnlich', m: 1.5, c: '#8a6a5a', k: 'walrus' },
    mathilda: { n: 'Mathilda', r: 'Selten', m: 2.2, c: '#ffffff', k: 'cat', spots: true },
    masik: { n: 'Masik (Geisterkatze)', r: 'Legendär', m: 4, c: '#c8d8ff', k: 'cat', ghost: true },
    wolke: { n: 'Regenwölkchen', r: 'Gewöhnlich', m: 3, c: '#c0c8d8', k: 'cloud' },
    pusha: { n: 'Pusha (Mini)', r: 'Ungewöhnlich', m: 4.5, c: '#c89a5a', k: 'dog' },
    regenwurm: { n: 'Regenwurm-König', r: 'Selten', m: 7, c: '#e08a9a', k: 'worm' },
    goldfrosch: { n: 'Goldfrosch', r: 'Legendär', m: 14, c: '#ffd040', k: 'frog' },
    qualle: { n: 'Neon-Qualle', r: 'Gewöhnlich', m: 18, c: '#ff4ad0', k: 'jelly' },
    neonkatze: { n: 'Neonkatze', r: 'Ungewöhnlich', m: 28, c: '#40ffe0', k: 'cat' },
    grimmelchen: { n: 'Grimmelchen', r: 'Selten', m: 45, c: '#4a4a8a', k: 'dog' },
    diskowalross: { n: 'Disko-Walross', r: 'Legendär', m: 90, c: '#ff40ff', k: 'walrus' },
    stern: { n: 'Sternschnuppe', r: 'Gewöhnlich', m: 120, c: '#fff080', k: 'star' },
    ufo: { n: 'Mini-UFO', r: 'Ungewöhnlich', m: 200, c: '#80ff80', k: 'ufo' },
    schwarzloch: { n: 'Schwarzes Löchlein', r: 'Selten', m: 340, c: '#2a1a3a', k: 'hole' },
    kosmoswalross: { n: 'KOSMOS-WALROSS', r: 'Mythisch', m: 800, c: '#60a0ff', k: 'walrus' }
  },
  RCOL: { 'Gewöhnlich': '#c8c8c8', 'Ungewöhnlich': '#5ad05a', 'Selten': '#4a9aff', 'Legendär': '#ffb020', 'Mythisch': '#ff40c0' },
  // Rebirth: nötige Kraft = REB_BASE * REB_GROW ^ rebirths. Jeder Rebirth: +50 % auf alles (dauerhaft)
  REB_BASE: 10000, REB_GROW: 6, REB_BONUS: 0.5,
  SLOTS: (rb) => Math.min(6, 3 + Math.floor(rb / 2))
};
