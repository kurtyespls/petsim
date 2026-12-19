(() => {
  const $ = (s) => document.querySelector(s),
    cv = $("#c"),
    x = cv.getContext("2d"),
    H = 240,
    KEY = "pixelpetsim_v1",
    rmq = matchMedia("(prefers-reduced-motion: reduce)");
  let W = 384,
    S = 3; /* render supersampling: canvas pixels per game pixel */
  const PET_SCALE = 1.7,
    bloomCv = document.createElement("canvas"),
    bloomX = bloomCv.getContext("2d"),
    texCache = {};
  bloomX.imageSmoothingQuality = "high";
  x.imageSmoothingEnabled = false;
  const SPD = [
    ["Cat", "#e9a23b", "#f7e7c6", "pt"],
    ["Dog", "#c98b4a", "#7a4a1e", "fl"],
    ["Bunny", "#f2f2f2", "#ffb3c6", "tall"],
    ["Hamster", "#f5d6a0", "#fff", "round"],
    ["Fox", "#e8602c", "#fff", "pt"],
    ["Panda", "#f4f4f4", "#333", "round"],
    ["Owl", "#8b5a2b", "#e8d8b0", "pt"],
    ["Frog", "#4caf50", "#b9f6a0", "round"],
    ["Dragon", "#6a4cff", "#c9b8ff", "wing"],
    ["Unicorn", "#ffd6f5", "#b57bff", "horn"],
    ["Phoenix", "#ff5a1f", "#ffd166", "wing"],
    ["Ghost", "#dff6ff", "#8fd3ff", "round"],
    ["Penguin", "#2b3a67", "#fff", "round"],
    ["Wolf", "#8a93a6", "#e6e9f0", "pt"],
    ["Yeti", "#dff0ff", "#7fb7e6", "fl"],
    ["Aurora", "#4fe3c1", "#c8fff4", "wing"],
    ["Salamander", "#ff5a1f", "#ffd166", "pt"],
    ["Magma Golem", "#8b2635", "#ff6b35", "fl"],
    ["Hellhound", "#3d1424", "#ff4d6d", "pt"],
    ["Sunbird", "#ffb703", "#fff3b0", "wing"],
    ["Mecha Pup", "#4ea1ff", "#dff6ff", "pt"],
    ["Neon Cat", "#b54cff", "#ff6bd6", "pt"],
    ["Void Drone", "#1e2749", "#4fe3ff", "round"],
    ["Astral", "#fff3b0", "#4fe3ff", "wing"],
    ["Golden Stag", "#ffd166", "#fff3b0", "horn"],
    ["Starlight Fox", "#b54cff", "#4fe3ff", "pt"],
    ["Spirit Deer", "#7af5c8", "#e8fff8", "horn"],
    ["Ancient Ent", "#4d7c3f", "#ffd166", "round"],
    ["Sphinx", "#e9c46a", "#4fe3ff", "pt"],
    ["Solar Scarab", "#ffb703", "#ff4d6d", "wing"],
    ["Frost Wyrm", "#4ea1ff", "#e0f7ff", "wing"],
    ["Glacier Titan", "#8fd3ff", "#ffffff", "fl"],
    ["Pyro Wyvern", "#ff4d6d", "#ffd166", "wing"],
    ["Core Leviathan", "#9c1f3c", "#4fe3ff", "wing"],
    ["Quantum Hydra", "#4fe3ff", "#b54cff", "wing"],
    ["Singularity", "#1a1226", "#ff6bd6", "round"],
  ];
  const EPET = [
      [0, 1, 2, 3, 24, 25],
      [4, 5, 6, 7, 26, 27],
      [11, 9, 8, 10, 28, 29],
      [12, 13, 14, 15, 30, 31],
      [16, 17, 18, 19, 32, 33],
      [20, 21, 22, 23, 34, 35],
    ],
    zoneOf = (s) =>
      s < 24 ? s >> 2 : s < 36 ? (s - 24) >> 1 : 6 + Math.floor((s - 36) / 6);
  const ZN = [
      "Meadow",
      "Forest",
      "Desert",
      "Snow Peaks",
      "Volcanic Core",
      "Cyber Void",
    ],
    ZV = [1, 24, 520, 10000, 190000, 3600000],
    ZH = [1, 22, 420, 7200, 125000, 2200000],
    ZC = [0, 4000, 120000, 4000000, 120000000, 3500000000];
  const ZG = [
    ["#5fbf5f", "#4aa84a"],
    ["#2f7d3a", "#276b31"],
    ["#e8c27a", "#d4a95c"],
    ["#eaf6ff", "#cfe6f7"],
    ["#3d181e", "#240d11"],
    ["#141530", "#0b0c1f"],
  ];
  const EN = [
      "Meadow Egg",
      "Forest Egg",
      "Desert Egg",
      "Aurora Egg",
      "Magma Egg",
      "Cyber Egg",
    ],
    EP = [100, 2500, 75000, 2500000, 75000000, 2200000000],
    EB = [1, 8, 60, 450, 3400, 26000];
  const RN = ["Common", "Rare", "Epic", "Legendary", "Mythic", "Secret"],
    RC = ["#bbbbbb", "#4ea1ff", "#b54cff", "#ffb400", "#ff4d6d", "#4fe3ff"],
    RM = [1, 3, 10, 40, 160, 600];
  const EGC = [
    ["#f4f1ea", "#8fd18f"],
    ["#cfe8ff", "#4ea1ff"],
    ["#e6c9ff", "#b54cff"],
    ["#cfeeff", "#4fe3ff"],
    ["#ff7847", "#ffd166"],
    ["#1b2a4a", "#4fe3ff"],
  ];

  /* ===== Worlds 7-10: Crystal Caverns, Sunken Reef, Cloud Kingdom, Cosmic Rift ===== */
  const NT = [
    {
      s: ["#0a0720", "#2a1a5e"],
      g: ["#2a1f4d", "#171030"],
      ln: "#c77dff",
      ac: "#7df9ff",
      tint: ["199,125,255", "10,0,40"],
      gl: "200,170,255",
      gd: "20,0,60",
      gl2: "#c77dff",
    },
    {
      s: ["#0a5f86", "#2fc4d8"],
      g: ["#1b6f8a", "#0b3a52"],
      ln: "#ff8fab",
      ac: "#ffd166",
      tint: ["120,230,240", "0,30,60"],
      gl: "160,240,255",
      gd: "0,30,70",
      gl2: "#29c7e6",
    },
    {
      s: ["#7fc4ff", "#fff2fb"],
      g: ["#ffffff", "#cfe0ff"],
      ln: "#ffd166",
      ac: "#9bd1ff",
      tint: ["255,255,255", "120,150,210"],
      gl: "255,255,255",
      gd: "100,140,210",
      gl2: "#ffd166",
    },
    {
      s: ["#02000a", "#2b0a4a"],
      g: ["#0d0524", "#05010f"],
      ln: "#ff6bd6",
      ac: "#ffe27a",
      tint: ["255,107,214", "10,0,30"],
      gl: "255,200,255",
      gd: "30,0,60",
      gl2: "#ff6bd6",
    },
  ];
  ZN.push("Crystal Caverns", "Sunken Reef", "Cloud Kingdom", "Cosmic Rift");
  ZV.push(70e6, 1.3e9, 25e9, 480e9);
  ZH.push(42e6, 800e6, 15e9, 290e9);
  ZC.push(75e9, 1.5e12, 30e12, 600e12);
  ZG.push(...NT.map((T) => T.g));
  EN.push("Crystal Egg", "Reef Egg", "Cloud Egg", "Cosmic Egg");
  EP.push(50e9, 1.1e12, 22e12, 440e12);
  EB.push(200000, 1.5e6, 11e6, 85e6);
  EGC.push(
    ["#e4d4ff", "#9b5de5"],
    ["#ffd9c2", "#29c7e6"],
    ["#ffffff", "#ffd166"],
    ["#2b0a4a", "#ff6bd6"],
  );
  SPD.push(
    ["Crystal Mouse", "#c9a7ff", "#ffffff", "round"],
    ["Geode Turtle", "#7a6bd6", "#7df9ff", "round"],
    ["Amethyst Cat", "#9b5de5", "#f1c0ff", "pt"],
    ["Prism Bat", "#7df9ff", "#ffffff", "wing"],
    ["Diamond Drake", "#e0f7ff", "#7df9ff", "wing"],
    ["Crystal Titan", "#b388ff", "#ffffff", "fl"],
    ["Clownfish", "#ff8a3d", "#ffffff", "round"],
    ["Seahorse", "#ffd166", "#ff8fab", "tall"],
    ["Octopus", "#ff6b9d", "#ffc2d9", "round"],
    ["Manta Ray", "#3a86ff", "#dff6ff", "wing"],
    ["Kraken", "#6a2c91", "#ff8fab", "wing"],
    ["Poseidon Whale", "#00b4d8", "#fff3b0", "fl"],
    ["Cloud Lamb", "#ffffff", "#cfe0ff", "round"],
    ["Sky Pegasus", "#fff7fb", "#9bd1ff", "horn"],
    ["Thunder Eagle", "#ffd166", "#ffffff", "wing"],
    ["Cherub", "#ffe5ec", "#ffd166", "round"],
    ["Storm Griffin", "#8ecae6", "#ffd166", "wing"],
    ["Celestial Lion", "#ffd166", "#ffffff", "pt"],
    ["Moon Rabbit", "#e0e0ff", "#b388ff", "tall"],
    ["Comet Fox", "#7df9ff", "#ff6bd6", "pt"],
    ["Nebula Cat", "#6a2c91", "#ff6bd6", "pt"],
    ["Star Whale", "#3a2a8a", "#ffe27a", "fl"],
    ["Black Hole Wolf", "#14052e", "#b54cff", "pt"],
    ["Cosmic Dragon", "#ff6bd6", "#7df9ff", "wing"],
  );
  for (let z = 6; z < 10; z++)
    EPET.push([0, 1, 2, 3, 4, 5].map((r) => 36 + (z - 6) * 6 + r));

  const fresh = () => ({
    coins: 0,
    pets: [{ id: 1, s: 0, r: 0, lv: 1, xp: 0 }],
    eq: [1],
    up: {
      coin: 0,
      slots: 0,
      luck: 0,
      crit: 0,
      spd: 0,
      xp: 0,
      cp: 0,
      disc: 0,
      sell: 0,
      dmg: 0,
      dbl: 0,
      prism: 0,
      dive: 0,
      sky: 0,
      cosmic: 0,
    },
    zone: 0,
    uz: [1, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    nid: 2,
    auto: 1,
    atk: 1,
    as: [0, 0, 0, 0, 0, 0],
    mute: 0,
    sort: "pwr",
    sd: 0,
    ql: -1,
    fps: 0,
    fp: 1,
    fm: 5,
    t: Date.now(),
  });
  let G;
  try {
    G = JSON.parse(localStorage.getItem(KEY));
  } catch (e) {}
  if (!G || !G.pets) G = {};
  const hadDx = Array.isArray(G.dx),
    hadRx = Array.isArray(G.rx);
  G = Object.assign(fresh(), G);
  /* Pet dex: species you've seen at least once (drives the NEW! tag).
     Old saves start with whatever they currently own. */
  G.dx = hadDx
    ? G.dx.filter((s) => Number.isInteger(s) && s >= 0 && s < SPD.length)
    : [...new Set(G.pets.map((p) => p.s))];
  /* Rarities you've hatched before (Legendary+ banner says NEW only the first time) */
  G.rx = (
    hadRx
      ? G.rx
      : [
          ...G.pets.map((p) => p.r),
          ...G.dx.map((s) => EPET[zoneOf(s)].indexOf(s)),
        ]
  ).filter(
    (r, i, a) => Number.isInteger(r) && r >= 0 && r <= 5 && a.indexOf(r) === i,
  );
  G.up = Object.assign(fresh().up, G.up);
  if (!["pwr", "rar", "name", "new", "eq"].includes(G.sort)) G.sort = "pwr";
  G.sd = G.sd ? 1 : 0;
  G.fps = G.fps ? 1 : 0; /* show FPS counter */
  G.fp =
    G.fp === 0 ? 0 : 1; /* fuse: protect equipped pets from being used up */
  G.fm =
    Number.isInteger(G.fm) && G.fm >= 1 && G.fm <= 5
      ? G.fm
      : 5; /* fuse all: highest rarity it may create */
  G.ql =
    Number.isInteger(G.ql) && G.ql >= 0 && G.ql <= 3
      ? G.ql
      : -1; /* graphics quality lock, -1 = auto */
  G.atk = G.atk === 0 ? 0 : 1;
  G.as = RN.map((_, i) => (G.as && G.as[i] ? 1 : 0));
  G.bk = ZN.map((_, i) =>
    G.bk && G.bk[i] ? 1 : 0,
  ); /* Pet Book zones already claimed */
  G.uz = ZN.map((_, i) => (i ? (G.uz && G.uz[i] ? 1 : 0) : 1));
  if (!G.uz[G.zone]) G.zone = 0;
  G.eq = G.eq.filter((i) => G.pets.some((p) => p.id === i));
  G.pets.forEach((p) => {
    p.lv = p.lv || 1;
    p.xp = p.xp || 0;
  });
  const dexAdd = (s) => {
    if (G.dx.includes(s)) return false;
    G.dx.push(s);
    return true;
  };
  const bkDone = (z) => EPET[z].every((s) => G.dx.includes(s)),
    bkM = () =>
      1 + 0.05 * G.bk.filter(Boolean).length + (G.bk.every(Boolean) ? 0.2 : 0),
    bkReady = () => ZN.filter((_, z) => bkDone(z) && !G.bk[z]).length;
  let frozen = false; /* set while importing/resetting so the old state is never written back */
  const save = () => {
    if (frozen) return;
    G.t = Date.now();
    try {
      localStorage.setItem(KEY, JSON.stringify(G));
    } catch (e) {}
  };
  const fmt = (n) => {
    n = Math.floor(n);
    if (n < 1e3) return "" + n;
    const u = ["K", "M", "B", "T", "Qa", "Qi", "Sx", "Sp"];
    let i = -1;
    while (n >= 1e3 && i < 7) {
      n /= 1e3;
      i++;
    }
    return (
      (n < 10 ? n.toFixed(2) : n < 100 ? n.toFixed(1) : Math.floor(n)) + u[i]
    );
  };
  const fmtD = (n) => (n < 100 ? String(Math.round(n * 100) / 100) : fmt(n));
  const P = (p) =>
      EB[zoneOf(p.s)] * RM[p.r] * (1 + 0.2 * ((p.lv || 1) - 1)) * dmgM(),
    xpNeed = (lv) => Math.floor(10 * Math.pow(1.45, lv - 1)),
    sellVal = (p) =>
      Math.max(
        1,
        Math.floor(
          EP[zoneOf(p.s)] * [0.05, 0.12, 0.3, 0.75, 1.8, 4.5][p.r] * sellM(),
        ),
      ),
    slots = () => 3 + G.up.slots,
    cm = () => (1 + 0.3 * G.up.coin + 0.1 * G.up.cosmic) * bkM(),
    critC = () => 0.1 + 0.02 * G.up.crit + 0.015 * G.up.prism,
    spdM = () => 1 + 0.08 * G.up.spd + 0.06 * G.up.dive,
    xpM = () => 1 + 0.25 * G.up.xp + 0.2 * G.up.sky,
    critM = () => 3 + 0.2 * G.up.cp,
    dmgM = () => 1 + 0.12 * G.up.dmg,
    sellM = () => 1 + 0.1 * G.up.sell,
    dblC = () => 0.02 * G.up.dbl,
    eggC = (t) => Math.floor(EP[t] * (1 - 0.02 * G.up.disc));
  const byId = (id) => G.pets.find((p) => p.id === id);

  /* sprites */
  function mix(c, k) {
    const n = parseInt(c.slice(1), 16),
      f = (v) =>
        Math.max(
          0,
          Math.min(255, Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k))),
        );
    return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
  }
  function dp(g, s, ox, oy, rar, dir = 1, t = 0) {
    const [, a, b] = SPD[s],
      K = "#1a1226",
      dk = mix(a, -0.28),
      hi = mix(a, 0.45),
      bdk = mix(b, -0.22),
      body = [];

    /* Distinct species silhouettes */
    if (s === 0) {
      /* Cat: sleek head, narrow body, upright tail, pointed ears */
      body.push(
        [4, 3, 8, 5, a],
        [4, 8, 8, 5, a],
        [3, 1, 2, 3, a],
        [11, 1, 2, 3, a],
        [1, 6, 2, 5, a],
        [0, 5, 2, 2, b],
        [4, 13, 2, 1, b],
        [10, 13, 2, 1, b],
      );
    } else if (s === 1) {
      /* Dog: protruding snout, floppy ears, 4-paw stance */
      body.push(
        [3, 3, 9, 6, a],
        [10, 6, 3, 3, "#f4d7b2"],
        [2, 4, 2, 5, b],
        [9, 4, 2, 5, b],
        [3, 9, 8, 4, a],
        [1, 8, 2, 3, a],
        [3, 13, 2, 1, b],
        [9, 13, 2, 1, b],
      );
    } else if (s === 2) {
      /* Bunny: tall ears, slim head, pear body, cotton tail */
      body.push(
        [4, 5, 8, 4, a],
        [3, 9, 10, 4, a],
        [4, 0, 2, 5, a],
        [10, 0, 2, 5, a],
        [1, 10, 2, 3, "#fff"],
        [4, 13, 3, 1, b],
        [9, 13, 3, 1, b],
      );
    } else if (s === 3) {
      /* Hamster: chubby round ball + tiny ears */
      body.push(
        [4, 3, 8, 2, a],
        [2, 5, 12, 7, a],
        [4, 12, 8, 1, dk],
        [2, 2, 3, 2, b],
        [11, 2, 3, 2, b],
        [4, 13, 2, 1, b],
        [10, 13, 2, 1, b],
      );
    } else if (s === 4) {
      /* Fox: sharp muzzle, big ears, fluffy white-tipped tail */
      body.push(
        [3, 4, 9, 5, a],
        [11, 6, 3, 2, b],
        [3, 1, 3, 3, a],
        [9, 1, 3, 3, a],
        [3, 9, 8, 4, a],
        [0, 7, 3, 5, a],
        [0, 7, 2, 2, b],
        [4, 13, 2, 1, "#2b1d14"],
        [9, 13, 2, 1, "#2b1d14"],
      );
    } else if (s === 5) {
      /* Panda: big round head, wide seated body, round black ears */
      body.push(
        [3, 2, 10, 6, a],
        [2, 8, 12, 5, a],
        [2, 1, 3, 3, b],
        [11, 1, 3, 3, b],
        [3, 13, 3, 1, b],
        [10, 13, 3, 1, b],
      );
    } else if (s === 6) {
      /* Owl: ear tufts, broad brow, tapered feathered body, folded wings */
      body.push(
        [3, 3, 10, 5, a],
        [4, 8, 8, 5, a],
        [2, 1, 2, 3, a],
        [12, 1, 2, 3, a],
        [2, 7, 2, 5, dk],
        [12, 7, 2, 5, dk],
        [4, 13, 2, 1, "#ffb703"],
        [10, 13, 2, 1, "#ffb703"],
      );
    } else if (s === 7) {
      /* Frog: wide flat head, bulging eye bumps, squat body, splayed feet */
      body.push(
        [2, 5, 12, 4, a],
        [3, 3, 3, 2, a],
        [10, 3, 3, 2, a],
        [3, 9, 10, 4, a],
        [1, 12, 3, 2, dk],
        [12, 12, 3, 2, dk],
      );
    } else if (s === 8) {
      /* Dragon: snout, swept horns, bat wings, spiked tail */
      body.push(
        [4, 3, 8, 5, a],
        [11, 5, 3, 3, dk],
        [3, 1, 2, 3, "#ffd166"],
        [9, 1, 2, 3, "#ffd166"],
        [4, 8, 8, 5, a],
        [0, 4, 3, 6, b],
        [13, 4, 3, 6, b],
        [0, 10, 3, 3, a],
        [4, 13, 2, 1, "#ffd166"],
        [10, 13, 2, 1, "#ffd166"],
      );
    } else if (s === 9) {
      /* Unicorn: equine muzzle, spiral horn, flowing mane & tail */
      body.push(
        [5, 3, 7, 5, a],
        [11, 5, 3, 3, "#fff"],
        [8, 0, 2, 4, "#ffd166"],
        [3, 3, 2, 6, b],
        [4, 8, 8, 5, a],
        [1, 8, 2, 5, b],
        [4, 13, 2, 1, b],
        [10, 13, 2, 1, b],
      );
    } else if (s === 10) {
      /* Phoenix: crested bird, sharp beak, sweeping flame wings, tail plumes */
      body.push(
        [5, 2, 6, 5, a],
        [6, 0, 4, 2, "#ffd166"],
        [11, 4, 2, 2, "#ffd166"],
        [5, 7, 6, 5, a],
        [0, 3, 4, 7, b],
        [12, 3, 4, 7, b],
        [4, 12, 2, 3, a],
        [9, 12, 3, 3, "#ffd166"],
      );
    } else if (s === 11) {
      /* Ghost: domed spirit head, billowing cloak, wavy wisps */
      body.push(
        [4, 2, 8, 4, a],
        [3, 6, 10, 6, a],
        [3, 12, 2, 2, a],
        [7, 13, 2, 2, a],
        [11, 12, 2, 2, a],
      );
    } else if (s === 12) {
      /* Penguin: round head, plump upright body, flippers */
      body.push(
        [4, 2, 8, 5, a],
        [3, 7, 10, 6, a],
        [1, 7, 2, 5, dk],
        [13, 7, 2, 5, dk],
        [4, 13, 2, 1, "#ff9f1c"],
        [10, 13, 2, 1, "#ff9f1c"],
      );
    } else if (s === 13) {
      /* Wolf: angular head, long snout, sharp ears, bushy tail */
      body.push(
        [4, 3, 8, 5, a],
        [11, 5, 3, 3, b],
        [3, 0, 2, 4, a],
        [9, 0, 2, 4, a],
        [3, 8, 9, 5, a],
        [0, 7, 3, 4, dk],
        [4, 13, 2, 1, b],
        [10, 13, 2, 1, b],
      );
    } else if (s === 14) {
      /* Yeti: hulking broad shoulders, thick hanging arms, horned brow */
      body.push(
        [4, 2, 8, 4, a],
        [3, 0, 2, 3, b],
        [11, 0, 2, 3, b],
        [2, 6, 12, 7, a],
        [1, 7, 2, 6, b],
        [13, 7, 2, 6, b],
        [3, 13, 3, 1, b],
        [10, 13, 3, 1, b],
      );
    } else if (s === 15) {
      /* Aurora: celestial winged spirit with halo */
      body.push(
        [5, 2, 6, 5, a],
        [5, 7, 6, 6, a],
        [0, 4, 4, 6, b],
        [12, 4, 4, 6, b],
        [6, 0, 4, 1, "#ffd166"],
        [5, 13, 2, 1, "#fff"],
        [9, 13, 2, 1, "#fff"],
      );
    } else if (s === 16) {
      /* Salamander: flame crest, sleek body, glowing tail */
      body.push(
        [4, 4, 8, 4, a],
        [3, 8, 9, 5, a],
        [5, 2, 4, 2, b],
        [0, 9, 3, 3, b],
        [4, 13, 2, 1, "#ffd166"],
        [9, 13, 2, 1, "#ffd166"],
      );
    } else if (s === 17) {
      /* Magma Golem: hulking rocky shoulders, molten core */
      body.push(
        [4, 2, 8, 4, a],
        [2, 6, 12, 7, a],
        [0, 6, 2, 6, dk],
        [14, 6, 2, 6, dk],
        [3, 13, 3, 1, b],
        [10, 13, 3, 1, b],
      );
    } else if (s === 18) {
      /* Hellhound: sharp horns, snout, fiery mane */
      body.push(
        [3, 3, 9, 5, a],
        [11, 5, 3, 3, dk],
        [3, 0, 2, 3, b],
        [9, 0, 2, 3, b],
        [3, 8, 8, 5, a],
        [0, 7, 3, 4, b],
        [4, 13, 2, 1, b],
        [9, 13, 2, 1, b],
      );
    } else if (s === 19) {
      /* Sunbird: radiant crest, sweeping solar wings */
      body.push(
        [5, 2, 6, 5, a],
        [6, 0, 4, 2, "#fff"],
        [11, 4, 2, 2, "#ff5a1f"],
        [5, 7, 6, 5, a],
        [0, 3, 4, 7, b],
        [12, 3, 4, 7, b],
        [5, 12, 6, 2, "#ff5a1f"],
      );
    } else if (s === 20) {
      /* Mecha Pup: angular visor head, antenna, thrusters */
      body.push(
        [3, 3, 9, 5, a],
        [7, 0, 2, 3, "#4fe3ff"],
        [11, 5, 3, 3, b],
        [3, 8, 9, 5, a],
        [1, 9, 2, 3, "#ff4d6d"],
        [4, 13, 2, 1, b],
        [9, 13, 2, 1, b],
      );
    } else if (s === 21) {
      /* Neon Cat: cyber ears, sleek body, glowing tail */
      body.push(
        [4, 3, 8, 5, a],
        [4, 8, 8, 5, a],
        [3, 1, 2, 3, b],
        [11, 1, 2, 3, b],
        [1, 6, 2, 5, b],
        [4, 13, 2, 1, "#4fe3ff"],
        [10, 13, 2, 1, "#4fe3ff"],
      );
    } else if (s === 22) {
      /* Void Drone: hovering orb chassis & side emitters */
      body.push(
        [3, 3, 10, 9, a],
        [1, 6, 2, 4, b],
        [13, 6, 2, 4, b],
        [6, 1, 4, 2, b],
      );
    } else if (s === 23) {
      /* Astral Seraph: golden crown, 4 cosmic wings */
      body.push(
        [5, 2, 6, 5, a],
        [5, 7, 6, 6, a],
        [0, 3, 4, 4, b],
        [12, 3, 4, 4, b],
        [1, 8, 3, 4, "#b54cff"],
        [12, 8, 3, 4, "#b54cff"],
        [6, 0, 4, 2, "#ffd166"],
      );
    } else if (s === 24 || s === 26) {
      /* Stag / Spirit Deer: branching antlers, sleek body */
      body.push(
        [4, 4, 8, 5, a],
        [3, 9, 9, 4, a],
        [2, 1, 2, 3, b],
        [12, 1, 2, 3, b],
        [1, 0, 2, 1, b],
        [13, 0, 2, 1, b],
        [4, 13, 2, 1, dk],
        [10, 13, 2, 1, dk],
      );
    } else if (s === 25) {
      /* Starlight Fox: tall ears, cosmic fluffy tail */
      body.push(
        [4, 4, 8, 5, a],
        [4, 9, 8, 4, a],
        [3, 1, 2, 4, a],
        [11, 1, 2, 4, a],
        [1, 6, 3, 6, b],
        [4, 13, 2, 1, b],
        [10, 13, 2, 1, b],
      );
    } else if (s === 27 || s === 31) {
      /* Ancient Ent / Glacier Titan: broad shoulders & crown */
      body.push(
        [3, 2, 10, 6, a],
        [2, 6, 12, 6, a],
        [1, 4, 3, 5, b],
        [12, 4, 3, 5, b],
        [4, 12, 3, 2, dk],
        [9, 12, 3, 2, dk],
      );
    } else if (s === 28) {
      /* Sphinx: royal headdress & feline stance */
      body.push(
        [4, 2, 8, 6, a],
        [2, 4, 2, 5, b],
        [12, 4, 2, 5, b],
        [4, 8, 8, 5, a],
        [4, 13, 2, 1, b],
        [10, 13, 2, 1, b],
      );
    } else if (s === 29) {
      /* Solar Scarab: armored shell & radiant wings */
      body.push(
        [4, 3, 8, 10, a],
        [1, 4, 3, 6, b],
        [12, 4, 3, 6, b],
        [6, 1, 4, 2, b],
      );
    } else if (s === 35) {
      /* Singularity: dark void core & orbiting ring */
      body.push(
        [4, 4, 8, 8, a],
        [1, 7, 14, 2, b],
        [6, 2, 4, 2, b],
        [6, 12, 4, 2, b],
      );
    } else if (s >= 36 && SPD[s][3] !== "wing") {
      const ty = SPD[s][3];
      body.push(
        [3, 3, 10, 6, a],
        [3, 8, 10, 5, a],
        [4, 13, 2, 1, b],
        [10, 13, 2, 1, b],
      );
      if (ty === "tall")
        body.push(
          [4, 0, 2, 4, a],
          [10, 0, 2, 4, a],
          [5, 1, 1, 2, b],
          [11, 1, 1, 2, b],
        );
      else if (ty === "horn")
        body.push([7, 0, 2, 3, b], [3, 2, 2, 2, a], [11, 2, 2, 2, a]);
      else if (ty === "fl")
        body.push([1, 5, 3, 6, b], [12, 5, 3, 6, b], [2, 4, 2, 2, a]);
      else if (ty === "pt")
        body.push([3, 1, 2, 3, a], [11, 1, 2, 3, a], [1, 7, 2, 5, a]);
      else body.push([2, 5, 2, 5, b], [12, 5, 2, 5, b]);
    } else {
      /* Wyrm / Wyvern / Leviathan / Hydra: winged dragon silhouette */
      body.push(
        [4, 3, 8, 5, a],
        [4, 8, 8, 5, a],
        [1, 4, 3, 6, b],
        [12, 4, 3, 6, b],
        [4, 1, 2, 2, b],
        [10, 1, 2, 2, b],
        [4, 13, 2, 1, dk],
        [10, 13, 2, 1, dk],
      );
    }

    g.save();
    g.translate(Math.round(ox) + (dir < 0 ? 16 : 0), Math.round(oy));
    if (dir < 0) g.scale(-1, 1);
    const f = (X, Y, w, h, c) => {
      g.fillStyle = c;
      g.fillRect(X, Y, w, h);
    };
    /* 1px dark pixel outline */
    body.forEach(([X, Y, w, h]) => f(X - 1, Y - 1, w + 2, h + 2, K));
    /* Base fills */
    body.forEach(([X, Y, w, h, c]) => f(X, Y, w, h, c));
    /* Extra shading: lit top edge + shaded bottom edge on every body part */
    body.forEach(([X, Y, w, h, c]) => {
      if (w >= 3 && h >= 3 && /^#[0-9a-f]{6}$/i.test(c)) {
        f(X, Y, w, 1, mix(c, 0.22));
        f(X, Y + h - 1, w, 1, mix(c, -0.2));
        f(X, Y + 1, 1, h - 2, mix(c, 0.1));
      }
    });
    /* Soft top highlight & lower shadow */
    f(5, 3, 5, 1, hi);
    f(4, 11, 8, 2, dk);

    /* Species-specific face, markings & eyes */
    if (s === 0) {
      /* Cat: tabby forehead, pink ears, whiskers, almond eyes */
      f(3, 2, 1, 2, "#ff9ab0");
      f(12, 2, 1, 2, "#ff9ab0");
      f(7, 3, 2, 2, dk);
      f(5, 9, 6, 3, b);
      f(5, 5, 2, 2, "#2a4d14");
      f(9, 5, 2, 2, "#2a4d14");
      f(5, 5, 1, 1, "#fff");
      f(9, 5, 1, 1, "#fff");
      f(7, 7, 2, 1, "#ff8fab");
      f(1, 7, 2, 1, "#fff");
      f(13, 7, 2, 1, "#fff");
    } else if (s === 1) {
      /* Dog: nose on snout, red collar, friendly eyes */
      f(12, 6, 1, 1, "#111");
      f(4, 9, 7, 1, "#e63946");
      f(5, 10, 4, 3, "#f4d7b2");
      f(5, 5, 2, 2, "#111");
      f(9, 5, 2, 2, "#111");
      f(5, 5, 1, 1, "#fff");
      f(9, 5, 1, 1, "#fff");
    } else if (s === 2) {
      /* Bunny: pink inner ears, pink nose, fluffy belly */
      f(5, 1, 1, 3, "#ffb3c6");
      f(10, 1, 1, 3, "#ffb3c6");
      f(5, 9, 6, 4, "#fff");
      f(5, 6, 2, 2, "#111");
      f(9, 6, 2, 2, "#111");
      f(5, 6, 1, 1, "#fff");
      f(9, 6, 1, 1, "#fff");
      f(7, 8, 2, 1, "#ff6b8b");
    } else if (s === 3) {
      /* Hamster: plump rosy cheeks, white belly */
      f(5, 9, 6, 4, b);
      f(3, 7, 2, 2, "#ff9ab0");
      f(11, 7, 2, 2, "#ff9ab0");
      f(4, 5, 2, 2, "#111");
      f(10, 5, 2, 2, "#111");
      f(4, 5, 1, 1, "#fff");
      f(10, 5, 1, 1, "#fff");
      f(7, 7, 2, 1, "#e07a5f");
    } else if (s === 4) {
      /* Fox: dark ear tips, white chest & muzzle nose */
      f(3, 1, 2, 1, "#2b1d14");
      f(10, 1, 2, 1, "#2b1d14");
      f(13, 6, 1, 1, "#111");
      f(5, 9, 5, 4, b);
      f(5, 5, 2, 2, "#111");
      f(9, 5, 2, 2, "#111");
      f(5, 5, 1, 1, "#fff");
      f(9, 5, 1, 1, "#fff");
    } else if (s === 5) {
      /* Panda: black eye patches & black shoulder band */
      f(4, 4, 3, 3, "#222");
      f(9, 4, 3, 3, "#222");
      f(5, 5, 1, 1, "#fff");
      f(10, 5, 1, 1, "#fff");
      f(2, 8, 12, 2, "#222");
      f(7, 7, 2, 1, "#222");
    } else if (s === 6) {
      /* Owl: big golden eye rings, sharp beak, speckled breast */
      f(4, 4, 3, 3, "#f5e6c8");
      f(9, 4, 3, 3, "#f5e6c8");
      f(5, 5, 1, 1, "#111");
      f(10, 5, 1, 1, "#111");
      f(7, 6, 2, 2, "#ffb703");
      f(5, 9, 6, 4, b);
      f(6, 10, 1, 1, dk);
      f(9, 10, 1, 1, dk);
    } else if (s === 7) {
      /* Frog: bulging eyes on top, wide grin, pale belly */
      f(3, 3, 2, 2, "#fff");
      f(11, 3, 2, 2, "#fff");
      f(4, 3, 1, 2, "#111");
      f(11, 3, 1, 2, "#111");
      f(5, 7, 6, 1, "#1f4721");
      f(5, 9, 6, 4, b);
      f(6, 12, 4, 1, bdk);
    } else if (s === 8) {
      /* Dragon: glowing gold eyes, belly scales, wing membranes */
      f(6, 9, 4, 4, b);
      f(6, 10, 4, 1, "#9a82ff");
      f(5, 4, 2, 2, "#ffd166");
      f(9, 4, 2, 2, "#ffd166");
      f(13, 5, 1, 1, "#ff5a1f");
    } else if (s === 9) {
      /* Unicorn: gleaming horn, pastel mane highlight, gentle eyes */
      f(8, 0, 1, 3, "#fff");
      f(3, 4, 2, 2, "#80d8ff");
      f(6, 9, 4, 4, "#fff");
      f(6, 5, 2, 2, "#2b1d42");
      f(10, 5, 2, 2, "#2b1d42");
      f(6, 5, 1, 1, "#fff");
      f(10, 5, 1, 1, "#fff");
    } else if (s === 10) {
      /* Phoenix: fiery wing tips, glowing chest, fierce eyes */
      f(0, 4, 2, 3, "#ffd166");
      f(14, 4, 2, 3, "#ffd166");
      f(6, 8, 4, 4, "#ffd166");
      f(6, 4, 2, 2, "#fff");
      f(9, 4, 2, 2, "#fff");
      f(7, 4, 1, 1, "#111");
      f(10, 4, 1, 1, "#111");
    } else if (s === 11) {
      /* Ghost: glowing cyan spectral eyes & soft core */
      f(5, 5, 2, 3, "#1b3b6f");
      f(9, 5, 2, 3, "#1b3b6f");
      f(5, 6, 1, 1, "#7ff0ff");
      f(9, 6, 1, 1, "#7ff0ff");
      f(6, 9, 4, 2, "#b8ecff");
    } else if (s === 12) {
      /* Penguin: white face mask & belly, orange beak */
      f(4, 3, 8, 4, "#fff");
      f(5, 7, 6, 6, "#fff");
      f(5, 4, 2, 2, "#111");
      f(9, 4, 2, 2, "#111");
      f(5, 4, 1, 1, "#fff");
      f(9, 4, 1, 1, "#fff");
      f(7, 6, 2, 2, "#ff9f1c");
    } else if (s === 13) {
      /* Wolf: fierce amber eyes, shaggy white ruff, dark nose */
      f(13, 5, 1, 1, "#111");
      f(4, 8, 7, 2, "#e6e9f0");
      f(5, 10, 5, 3, b);
      f(5, 4, 2, 2, "#ffd166");
      f(9, 4, 2, 2, "#ffd166");
      f(6, 4, 1, 1, "#111");
      f(10, 4, 1, 1, "#111");
    } else if (s === 14) {
      /* Yeti: icy blue face & belly, glowing eyes */
      f(4, 3, 8, 3, "#7fb7e6");
      f(5, 8, 6, 4, "#b8dcff");
      f(5, 4, 2, 2, "#1b3b6f");
      f(9, 4, 2, 2, "#1b3b6f");
      f(5, 4, 1, 1, "#4fe3ff");
      f(9, 4, 1, 1, "#4fe3ff");
    } else if (s === 15) {
      /* Aurora: starry eyes & luminous core */
      f(6, 8, 4, 4, "#fff");
      f(6, 4, 1, 2, "#1b3b6f");
      f(9, 4, 1, 2, "#1b3b6f");
      f(6, 4, 1, 1, "#fff");
      f(9, 4, 1, 1, "#fff");
    } else if (s === 16) {
      /* Salamander: fiery eyes & golden belly */
      f(5, 9, 5, 4, b);
      f(5, 5, 2, 2, "#ffd166");
      f(9, 5, 2, 2, "#ffd166");
      f(6, 5, 1, 1, "#111");
      f(10, 5, 1, 1, "#111");
    } else if (s === 17) {
      /* Magma Golem: glowing lava cracks & visor eyes */
      f(5, 3, 2, 1, b);
      f(9, 3, 2, 1, b);
      f(6, 7, 4, 5, b);
      f(5, 9, 6, 1, "#ffd166");
    } else if (s === 18) {
      /* Hellhound: ember eyes & collar */
      f(4, 8, 7, 1, b);
      f(5, 4, 2, 2, "#ffd166");
      f(9, 4, 2, 2, "#ffd166");
      f(13, 5, 1, 1, "#ff4d6d");
    } else if (s === 19) {
      /* Sunbird: radiant breast & bright eyes */
      f(6, 8, 4, 4, "#fff");
      f(6, 4, 2, 2, "#111");
      f(9, 4, 2, 2, "#111");
      f(6, 4, 1, 1, "#fff");
      f(9, 4, 1, 1, "#fff");
    } else if (s === 20) {
      /* Mecha Pup: neon cyan visor & chest core */
      f(4, 4, 7, 2, "#4fe3ff");
      f(6, 9, 3, 3, "#4fe3ff");
      f(13, 5, 1, 1, "#111");
    } else if (s === 21) {
      /* Neon Cat: glowing visor eyes & neon stripe */
      f(5, 5, 2, 2, "#4fe3ff");
      f(9, 5, 2, 2, "#4fe3ff");
      f(5, 9, 6, 3, b);
    } else if (s === 22) {
      /* Void Drone: cyclops laser eye & ring */
      f(5, 6, 6, 3, "#0c0c1a");
      f(7, 7, 2, 2, "#4fe3ff");
      f(6, 10, 4, 1, "#ff4d6d");
    } else if (s === 23) {
      /* Astral Seraph: cosmic core & starry eyes */
      f(6, 8, 4, 4, "#fff");
      f(6, 4, 1, 2, "#1b3b6f");
      f(9, 4, 1, 2, "#1b3b6f");
      f(7, 9, 2, 2, b);
    } else if (s === 27) {
      /* Ancient Ent: glowing amber eyes & mossy crown */
      f(4, 2, 8, 2, "#7be05a");
      f(5, 5, 2, 2, "#ffd166");
      f(9, 5, 2, 2, "#ffd166");
      f(6, 9, 4, 3, "#2d4a22");
    } else if (s === 31) {
      /* Glacier Titan: icy core & glowing cyan eyes */
      f(5, 4, 2, 2, "#4fe3ff");
      f(9, 4, 2, 2, "#4fe3ff");
      f(6, 8, 4, 3, "#4fe3ff");
    } else if (s === 35) {
      /* Singularity: glowing event horizon core */
      f(5, 6, 6, 4, "#0c0c1a");
      f(6, 7, 4, 2, "#ff6bd6");
      f(7, 7, 2, 2, "#fff");
    } else {
      /* Mythic & Secret beasts: luminous eyes & chest crest */
      f(5, 5, 2, 2, "#fff");
      f(9, 5, 2, 2, "#fff");
      f(6, 5, 1, 1, b);
      f(10, 5, 1, 1, b);
      f(6, 9, 4, 3, b);
    }

    /* Rarity rim sparkles */
    if (rar > 0) {
      const rc =
        rar >= 3
          ? `hsl(${((t || Date.now()) / (rar >= 5 ? 4 : 8)) % 360},100%,65%)`
          : RC[rar];
      f(1, 1, 1, 1, rc);
      f(14, 1, 1, 1, rc);
      if (rar >= 2) {
        f(0, 3, 1, 1, rc);
        f(15, 3, 1, 1, rc);
      }
      if (rar >= 3) {
        f(7, 0, 2, 1, "#fff");
      }
      if (rar >= 4) {
        f(0, 8, 1, 1, rc);
        f(15, 8, 1, 1, rc);
      }
    }
    g.restore();
  }
  function egg(g, t) {
    const w = [4, 6, 8, 10, 10, 12, 12, 12, 12, 10, 8],
      [a, b] = EGC[t],
      K = "#1a1226";
    g.fillStyle = K;
    w.forEach((n, i) => g.fillRect((16 - n) / 2 - 1, 2 + i, n + 2, 1));
    g.fillRect(6, 1, 4, 1);
    g.fillRect(4, 13, 8, 1);
    w.forEach((n, i) => {
      const x0 = (16 - n) / 2;
      g.fillStyle = a;
      g.fillRect(x0, 2 + i, n, 1);
      g.fillStyle = mix(a, -0.22);
      g.fillRect(x0 + n - 2, 2 + i, 2, 1);
      g.fillStyle = mix(a, 0.35);
      g.fillRect(x0 + 1, 2 + i, 1, 1);
    });
    /* Specular highlight */
    g.fillStyle = "#fff";
    g.fillRect(5, 4, 2, 2);
    g.fillRect(4, 7, 1, 2);
    /* Zone-themed egg markings */
    g.fillStyle = b;
    if (t === 0) {
      g.fillRect(7, 6, 2, 2);
      g.fillRect(9, 9, 3, 2);
      g.fillRect(4, 10, 2, 2);
      g.fillStyle = "#ff8fab";
      g.fillRect(8, 5, 2, 1);
    } else if (t === 1) {
      g.fillRect(4, 8, 8, 2);
      g.fillRect(7, 5, 2, 2);
      g.fillStyle = "#9be86b";
      g.fillRect(5, 8, 2, 1);
      g.fillRect(10, 8, 2, 1);
    } else if (t === 2) {
      g.fillRect(3, 7, 10, 2);
      g.fillStyle = "#ffd166";
      g.fillRect(7, 6, 2, 4);
      g.fillRect(6, 7, 4, 2);
    } else if (t === 3) {
      g.fillRect(5, 6, 6, 1);
      g.fillRect(4, 9, 8, 2);
      g.fillStyle = "#ffd166";
      g.fillRect(7, 5, 2, 2);
      g.fillStyle = "#fff";
      g.fillRect(10, 4, 1, 1);
    } else if (t === 4) {
      g.fillRect(4, 7, 8, 3);
      g.fillStyle = "#ff4d6d";
      g.fillRect(6, 5, 4, 2);
      g.fillRect(5, 10, 6, 2);
    } else if (t === 5) {
      g.fillRect(4, 6, 8, 2);
      g.fillRect(5, 9, 6, 2);
      g.fillStyle = "#b54cff";
      g.fillRect(7, 7, 2, 2);
      g.fillStyle = "#fff";
      g.fillRect(9, 4, 1, 1);
    } else if (t === 6) {
      g.fillRect(5, 6, 2, 2);
      g.fillRect(9, 8, 2, 2);
      g.fillRect(6, 10, 4, 1);
      g.fillStyle = "#7df9ff";
      g.fillRect(8, 5, 1, 2);
      g.fillStyle = "#fff";
      g.fillRect(10, 5, 1, 1);
    } else if (t === 7) {
      g.fillRect(3, 7, 3, 1);
      g.fillRect(6, 8, 3, 1);
      g.fillRect(9, 7, 3, 1);
      g.fillStyle = "#ff8fab";
      g.fillRect(5, 10, 2, 2);
      g.fillRect(9, 10, 2, 2);
    } else if (t === 8) {
      g.fillRect(4, 8, 8, 2);
      g.fillRect(6, 6, 4, 2);
      g.fillStyle = "#9bd1ff";
      g.fillRect(5, 10, 6, 1);
    } else {
      g.fillRect(5, 5, 1, 1);
      g.fillRect(10, 6, 1, 1);
      g.fillRect(7, 9, 2, 2);
      g.fillStyle = "#ff6bd6";
      g.fillRect(4, 8, 8, 1);
    }
  }
  function thumbs(root) {
    root.querySelectorAll("canvas.pt").forEach((c) => {
      const g = c.getContext("2d");
      g.clearRect(0, 0, 16, 16);
      dp(g, +c.dataset.s, 0, 0, +c.dataset.r);
    });
    root.querySelectorAll("canvas.eg").forEach((c) => {
      const g = c.getContext("2d");
      g.clearRect(0, 0, 16, 16);
      egg(g, +c.dataset.t);
    });
  }
  const pcv = (p) =>
    `<canvas class="pt" width="16" height="16" data-s="${p.s}" data-r="${p.r}"></canvas>`;

  /* world */
  let br = [],
    rt = {},
    parts = [],
    rings = [],
    slashes = [],
    spT = 0,
    ac;
  const beep = (f, d = 0.08, ty = "square", v = 0.03) => {
    if (G.mute) return;
    try {
      ac = ac || new AudioContext();
      if (ac.state === "suspended") ac.resume();
      const o = ac.createOscillator(),
        g = ac.createGain(),
        n = ac.currentTime;
      o.type = ty;
      o.frequency.value = f;
      g.gain.setValueAtTime(v, n);
      g.gain.exponentialRampToValueAtTime(0.0001, n + d);
      o.connect(g);
      g.connect(ac.destination);
      o.start();
      o.stop(n + d);
    } catch (e) {}
  };
  /* --- hatch reveal helpers: richer audio, cancellable timers, particles, flash --- */
  const LR = ["", "", "", "255,180,0", "255,77,109", "79,227,255"];
  let tm = [],
    riser = null;
  const later = (fn, ms) => tm.push(setTimeout(fn, ms));
  const clearTm = () => {
    tm.forEach(clearTimeout);
    tm = [];
  };
  const ctxA = () => {
    if (G.mute) return null;
    try {
      ac = ac || new AudioContext();
      if (ac.state === "suspended") ac.resume();
      return ac;
    } catch (e) {
      return null;
    }
  };
  const tone = (f1, f2, d, ty = "square", v = 0.03, at = 0) => {
    const c = ctxA();
    if (!c) return null;
    try {
      const o = c.createOscillator(),
        g = c.createGain(),
        n = c.currentTime + at;
      o.type = ty;
      o.frequency.setValueAtTime(f1, n);
      if (f2 !== f1) o.frequency.exponentialRampToValueAtTime(f2, n + d);
      g.gain.setValueAtTime(0.0001, n);
      g.gain.linearRampToValueAtTime(v, n + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, n + d);
      o.connect(g);
      g.connect(c.destination);
      o.start(n);
      o.stop(n + d + 0.03);
      return { o, g };
    } catch (e) {
      return null;
    }
  };
  const noise = (d, v = 0.08, f = 800, at = 0) => {
    const c = ctxA();
    if (!c) return;
    try {
      const n = c.currentTime + at,
        len = Math.max(1, Math.floor(c.sampleRate * d)),
        b = c.createBuffer(1, len, c.sampleRate),
        a = b.getChannelData(0);
      for (let i = 0; i < len; i++)
        a[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const sr = c.createBufferSource(),
        fl = c.createBiquadFilter(),
        g = c.createGain();
      sr.buffer = b;
      fl.type = "lowpass";
      fl.frequency.value = f;
      g.gain.value = v;
      sr.connect(fl);
      fl.connect(g);
      g.connect(c.destination);
      sr.start(n);
    } catch (e) {}
  };
  const stopRiser = () => {
    if (!riser) return;
    try {
      const t0 = ac.currentTime;
      riser.g.gain.cancelScheduledValues(t0);
      riser.g.gain.setValueAtTime(0.0001, t0);
      riser.o.stop(t0 + 0.02);
    } catch (e) {}
    riser = null;
  };
  /* Legendary build-up: rising whistle + accelerating heartbeat thuds */
  const buildFx = () => {
    riser = tone(160, 1500, 2.3, "sawtooth", 0.02);
    [0, 520, 980, 1380, 1720, 2000, 2200].forEach((ms) =>
      later(() => {
        tone(110, 45, 0.18, "sine", 0.13);
        noise(0.08, 0.04, 300);
      }, ms),
    );
  };
  /* Legendary+ fanfare: sub-boom, held chord, rising arpeggio, sparkle shower */
  const fanfare = (r) => {
    tone(150, 38, 0.8, "sine", 0.16);
    noise(0.7, 0.1, 1400);
    if (r >= 5) tone(90, 30, 1.1, "sine", 0.12, 0.08);
    [523.25, 659.25, 783.99, 1046.5].forEach((f) => {
      tone(f, f, 1.2, "square", 0.02);
      tone(f * 2, f * 2, 1.0, "triangle", 0.02);
    });
    [
      523.25,
      659.25,
      783.99,
      1046.5,
      1318.5,
      1568,
      r >= 4 ? 2093 : 1568,
    ].forEach((f, i) => tone(f, f, 0.24, "square", 0.03, 0.12 + i * 0.085));
    [1046.5, 1318.5, 1568].forEach((f) =>
      tone(f, f, 1.0, "triangle", 0.03, 0.8),
    );
    const sp = r >= 4 ? 20 : 11;
    for (let i = 0; i < sp; i++) {
      const f = 2200 + Math.random() * 2200;
      tone(
        f,
        f * 0.8,
        0.12,
        "triangle",
        0.016,
        0.45 + i * 0.07 + Math.random() * 0.04,
      );
    }
  };
  const flash = (r) => {
    if (rmq.matches) return;
    const f = $("#fx");
    f.style.setProperty("--lr", LR[r] || LR[3]);
    f.className = "";
    void f.offsetWidth;
    f.className = "go";
  };
  const burst = (r, n) => {
    if (rmq.matches) return;
    const w = document.createElement("div"),
      cols = [
        RC[r],
        "#fff",
        "#ffd166",
        RC[Math.max(0, r - 1)],
        "#ff6bd6",
        "#4fe3ff",
      ],
      far = r >= 3 ? 260 : 130,
      near = r >= 3 ? 110 : 60;
    w.className = "burst";
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2,
        d = near + Math.random() * far,
        e = document.createElement("i");
      e.style.cssText =
        `--dx:${(Math.cos(a) * d).toFixed(0)}px;--dy:${(Math.sin(a) * d - 40).toFixed(0)}px;` +
        `--rt:${(Math.random() * 720 - 360).toFixed(0)}deg;--sz:${4 + 2 * Math.floor(Math.random() * 3)}px;` +
        `background:${r >= 3 ? cols[i % cols.length] : i % 2 ? RC[r] : "#fff"};` +
        `animation-delay:${(Math.random() * 0.12).toFixed(2)}s;animation-duration:${(0.9 + Math.random() * 0.9).toFixed(2)}s`;
      w.appendChild(e);
    }
    ov.appendChild(w);
  };
  const cmp = (a, b) => P(b) - P(a) || b.r - a.r || a.id - b.id;
  const SORTS = [
    ["pwr", "POWER", ["HIGH-LOW", "LOW-HIGH"]],
    ["rar", "RARITY", ["BEST 1ST", "WORST 1ST"]],
    ["name", "NAME", ["A-Z", "Z-A"]],
    ["new", "NEWEST", ["NEW 1ST", "OLD 1ST"]],
    ["eq", "EQUIPPED", ["EQ 1ST", "EQ LAST"]],
  ];
  const petSort = () => {
    const k = G.sort,
      d = G.sd ? -1 : 1,
      has = (p) => (G.eq.includes(p.id) ? 1 : 0);
    return (a, b) => {
      let v = 0;
      if (k === "pwr") v = P(b) - P(a);
      else if (k === "rar") v = b.r - a.r;
      else if (k === "name") v = SPD[a.s][0].localeCompare(SPD[b.s][0]);
      else if (k === "new") v = b.id - a.id;
      else if (k === "eq") v = has(b) - has(a);
      return v * d || cmp(a, b);
    };
  };
  const auto = () => {
    if (G.auto)
      G.eq = G.pets
        .slice()
        .sort(cmp)
        .slice(0, slots())
        .map((p) => p.id);
  };
  function spawn() {
    const z = G.zone,
      u = Math.random(),
      t = u < 0.6 ? 0 : u < 0.9 ? 1 : 2;
    let X, Y;
    for (let k = 0; k < 16; k++) {
      X = 44 + Math.random() * (W - 88);
      Y = 66 + Math.random() * (H - 104);
      if (br.every((o) => Math.hypot(o.x - X, o.y - Y) > 22)) break;
    }
    const mx = [12, 36, 95][t] * ZH[z];
    br.push({
      t,
      x: X,
      y: Y,
      hp: mx,
      mx,
      v: [4, 15, 45][t] * ZV[z],
      sh: 0,
      fl: 0,
    });
  }
  function hit(b, d, crit, dep = 0, killer = null) {
    if (b.hp <= 0) return;
    b.hp -= d;
    b.sh = 0.16;
    b.fl = 0.08;
    const jx = (Math.random() - 0.5) * 14;
    if (crit) {
      ft("CRIT " + fmtD(d) + "!", b.x + jx, b.y - 24, "#ff6bd6", "crit");
      rings.push({
        x: b.x,
        y: b.y - 4,
        r: 2,
        mr: 16,
        l: 0.25,
        ml: 0.25,
        c: "#ff6bd6",
      });
    } else if (dep > 0) {
      ft(fmtD(d), b.x + jx, b.y - 20, "#ffb347");
    } else {
      ft(fmtD(d), b.x + jx, b.y - 20, "#fff");
    }
    for (let i = 0, pn = Math.ceil((crit ? 6 : 3) * QP[Q].pf); i < pn; i++)
      parts.push({
        x: b.x + (Math.random() - 0.5) * 6,
        y: b.y - 5,
        vx: (Math.random() - 0.5) * 55,
        vy: -15 - Math.random() * 45,
        l: 0.35 + Math.random() * 0.15,
        c: crit ? "#ff9ef0" : "#fff",
        s: 2,
      });
    if (b.hp <= 0) {
      const v = b.v * cm() * (Math.random() < dblC() ? 2 : 1);
      G.coins += v;
      ft("+" + fmt(v), b.x, b.y - 14, "#ffd166");
      beep(480 + b.t * 180, 0.09, "square", 0.025);
      const col = ["#7be05a", "#b54cff", "#ff4d6d"][b.t];
      rings.push({
        x: b.x,
        y: b.y - 3,
        r: 3,
        mr: 22,
        l: 0.32,
        ml: 0.32,
        c: col,
      });
      for (let i = 0, pn = Math.ceil(14 * QP[Q].pf); i < pn; i++)
        parts.push({
          x: b.x + (Math.random() - 0.5) * 6,
          y: b.y - 4,
          vx: (Math.random() - 0.5) * 95,
          vy: -20 - Math.random() * 75,
          l: 0.55 + Math.random() * 0.25,
          c: i % 3 === 0 ? "#fff" : col,
          s: i % 2 ? 2 : 3,
        });
      if (killer) {
        killer.xp = (killer.xp || 0) + Math.round([3, 8, 20][b.t] * xpM());
        let up = false;
        while (killer.xp >= xpNeed(killer.lv || 1)) {
          killer.xp -= xpNeed(killer.lv || 1);
          killer.lv = (killer.lv || 1) + 1;
          up = true;
        }
        if (up) {
          const kr = rt[killer.id] || { x: b.x, y: b.y };
          ft("LVL UP! Lv" + killer.lv, kr.x, kr.y - 22, "#4fe3ff", "crit");
          rings.push({
            x: kr.x,
            y: kr.y - 4,
            r: 3,
            mr: 20,
            l: 0.35,
            ml: 0.35,
            c: "#4fe3ff",
          });
          beep(880, 0.14, "triangle", 0.04);
          auto();
        }
      }
      if (tab === "pets" || tab === "fuse") updPets();
      else upd();
      /* overkill cleaves into the nearest target (capped to prevent screen-wipe chains) */
      const o = -b.hp;
      if (o > 1 && dep < 2) {
        let n = null,
          bd = 999;
        br.forEach((q) => {
          if (q.hp > 0) {
            const e = Math.hypot(q.x - b.x, q.y - b.y);
            if (e < bd) {
              bd = e;
              n = q;
            }
          }
        });
        if (n) {
          slashes.push({
            x1: b.x,
            y1: b.y - 4,
            x2: n.x,
            y2: n.y - 4,
            l: 0.18,
            c: "#ffd166",
          });
          hit(n, o * 0.25, false, dep + 1, killer);
        }
      }
    }
  }
  function ft(txt, X, Y, c, cls) {
    const d = document.createElement("div");
    d.className = cls ? "ft " + cls : "ft";
    d.textContent = txt;
    d.style.left = (X / W) * 100 + "%";
    d.style.top = (Y / H) * 100 + "%";
    d.style.color = c;
    $("#fl").appendChild(d);
    setTimeout(() => d.remove(), 1050);
  }
  function update(dt) {
    spT -= dt;
    if (spT <= 0) {
      spT = 0.15;
      if (br.length < 24) spawn();
      if (br.length < 16) spawn();
    }
    const cl = new Map(),
      focus = !G.atk ? br.find((b) => b.hp > 0) : null;
    G.eq.forEach((id, i) => {
      const p = byId(id);
      if (!p) return;
      const r =
        rt[id] ||
        (rt[id] = {
          x: W / 2,
          y: H - 28,
          cd: Math.random(),
          lx: 0,
          ly: 0,
          dir: 1,
        });
      let tg = focus,
        bd = Infinity;
      if (G.atk) {
        br.forEach((b) => {
          if (b.hp > 0) {
            const d =
              (cl.get(b) || 0) * 9999 + Math.hypot(b.x - r.x, b.y - r.y);
            if (d < bd) {
              bd = d;
              tg = b;
            }
          }
        });
      }
      let tx = W / 2 + (i - (G.eq.length - 1) / 2) * 28,
        ty = H - 26;
      if (tg) {
        cl.set(tg, (cl.get(tg) || 0) + 1);
        if (G.atk) {
          tx = tg.x + (i % 2 ? 15 : -15);
          ty = tg.y + 11;
        } else {
          const ang = (i / Math.max(1, G.eq.length)) * Math.PI * 2;
          tx = tg.x + Math.cos(ang) * 16;
          ty = tg.y + 6 + Math.sin(ang) * 8;
        }
        r.dir = tg.x >= r.x ? 1 : -1;
      } else if (Math.abs(tx - r.x) > 2) {
        r.dir = tx >= r.x ? 1 : -1;
      }
      const k = Math.min(1, dt * 4.5),
        dc = 1 - Math.min(1, dt * 12);
      r.x += (tx - r.x) * k;
      r.y += (ty - r.y) * k;
      r.cd -= dt;
      r.lx *= dc;
      r.ly *= dc;
      if (tg && r.cd <= 0 && Math.hypot(tx - r.x, ty - r.y) < 8) {
        r.cd = 0.7 / spdM();
        r.lx = (tg.x - r.x) * 0.4;
        r.ly = -5;
        const c = Math.random() < critC();
        slashes.push({
          x1: r.x,
          y1: r.y - 4,
          x2: tg.x,
          y2: tg.y - 4,
          l: 0.14,
          c: c ? "#ff6bd6" : RC[p.r],
        });
        hit(tg, P(p) * (c ? critM() : 1), c, 0, p);
      }
    });
    br = br.filter((b) => b.hp > 0 || (b.sh = 0));
    br.forEach((b) => {
      if (b.sh > 0) b.sh -= dt;
      if (b.fl > 0) b.fl -= dt;
    });
    parts.forEach((p) => {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 150 * dt;
      p.l -= dt;
    });
    parts = parts.filter((p) => p.l > 0);
    rings.forEach((q) => {
      q.l -= dt;
    });
    rings = rings.filter((q) => q.l > 0);
    slashes.forEach((s) => {
      s.l -= dt;
    });
    slashes = slashes.filter((s) => s.l > 0);
  }
  function drawOld(t) {
    const [g1, g2] = ZG[G.zone],
      z = G.zone;
    x.fillStyle = g1;
    x.fillRect(0, 0, W, H);
    x.fillStyle = g2;
    for (let i = 0; i < 60; i++) {
      x.fillRect((i * 37) % W, (i * 53) % H, 2, 1);
    }
    if (z === 0) {
      [
        [10, 20],
        [100, 40],
        [40, 70],
        [90, 75],
      ].forEach(([a, b]) => {
        x.fillStyle = "#fff";
        x.fillRect(a, b, 1, 1);
        x.fillStyle = "#ff8fab";
        x.fillRect(a + 1, b, 1, 1);
      });
    }
    if (z === 1) {
      [8, 30, 100, 118].forEach((a, i) => {
        x.fillStyle = "#5b3a1e";
        x.fillRect(a, 10 + ((i * 18) % 40), 2, 5);
        x.fillStyle = "#1e5a2a";
        x.fillRect(a - 3, 4 + ((i * 18) % 40), 8, 7);
      });
    }
    if (z === 2) {
      [
        [14, 30],
        [104, 60],
        [60, 12],
      ].forEach(([a, b]) => {
        x.fillStyle = "#3f8f3f";
        x.fillRect(a, b, 2, 8);
        x.fillRect(a - 2, b + 2, 2, 2);
        x.fillRect(a + 2, b + 4, 2, 2);
      });
    }
    if (z === 3) {
      x.fillStyle = "#fff";
      for (let i = 0; i < 30; i++)
        x.fillRect((i * 29 + t / 60) % W, (i * 47 + t / 30) % H, 1, 1);
    }
    const R = (a, b, w, h, c) => {
      x.fillStyle = c;
      x.fillRect(Math.round(a), Math.round(b), w, h);
    };
    br.slice()
      .sort((a, b) => a.y - b.y)
      .forEach((b) => {
        const X = b.x + (b.sh > 0 ? (Math.random() < 0.5 ? -1 : 1) : 0),
          Y = b.y;
        R(X - 6, Y + 4, 12, 2, "rgba(0,0,0,.2)");
        if (b.t === 0) {
          R(X - 5, Y, 10, 4, "#c98a00");
          R(X - 4, Y - 3, 8, 4, "#ffd166");
          R(X - 2, Y - 5, 4, 3, "#ffe9a0");
        } else if (b.t === 1) {
          R(X - 6, Y - 4, 12, 9, "#5b3a1e");
          R(X - 5, Y - 3, 10, 7, "#8b5a2b");
          R(X - 5, Y - 3, 10, 2, "#a8703a");
          R(X - 1, Y - 1, 2, 3, "#ffd166");
        } else {
          R(X - 2, Y - 8, 4, 12, "#4fe3ff");
          R(X - 5, Y - 3, 10, 7, "#2bb6e6");
          R(X - 1, Y - 6, 1, 6, "#fff");
        }
        if (b.hp < b.mx) {
          R(X - 6, Y - 11, 12, 2, "#000");
          R(X - 6, Y - 11, (12 * b.hp) / b.mx, 2, "#ff5d73");
        }
      });
    G.eq.forEach((id, i) => {
      const p = byId(id),
        r = rt[id];
      if (!p || !r) return;
      const by = Math.sin(t / 200 + i) * 1;
      R(r.x - 5, r.y + 3, 10, 2, "rgba(0,0,0,.25)");
      dp(x, p.s, Math.round(r.x - 6), Math.round(r.y - 8 + by), p.r);
    });
    parts.forEach((p) => R(p.x, p.y, 1, 1, p.c));
  }
  /* ===== Performance caches ===== */
  const petCache = {};
  function petSprite(sp, rar, dir, f) {
    const k = Math.max(2, Math.round(S * PET_SCALE)),
      gw = QP[Q].glow ? 1 : 0,
      key = sp + "|" + rar + "|" + dir + "|" + f + "|" + k + "|" + gw;
    let c = petCache[key];
    if (!c) {
      c = document.createElement("canvas");
      c.width = c.height = 32 * k;
      const g = c.getContext("2d");
      g.imageSmoothingEnabled = false;
      g.scale(k, k);
      if (gw) {
        g.shadowColor = RC[rar];
        g.shadowBlur = 5 * k;
      }
      dp(g, sp, 8, 8, rar, dir, f * 110);
      petCache[key] = c;
    }
    return c;
  }
  let cloudSpr = null,
    vigSpr = null,
    vigW = 0;
  function cloudTex() {
    if (!cloudSpr) {
      cloudSpr = document.createElement("canvas");
      cloudSpr.width = 176;
      cloudSpr.height = 62;
      const g = cloudSpr.getContext("2d");
      g.translate(88, 31);
      g.scale(1, 0.34);
      const cg = g.createRadialGradient(0, 0, 4, 0, 0, 88);
      cg.addColorStop(0, "rgba(8,18,40,0.17)");
      cg.addColorStop(0.6, "rgba(8,18,40,0.08)");
      cg.addColorStop(1, "rgba(8,18,40,0)");
      g.fillStyle = cg;
      g.beginPath();
      g.arc(0, 0, 88, 0, Math.PI * 2);
      g.fill();
    }
    return cloudSpr;
  }
  function vigTex() {
    if (!vigSpr || vigW !== W) {
      vigW = W;
      vigSpr = document.createElement("canvas");
      const vw = (vigSpr.width = Math.ceil(W / 2)),
        vh = (vigSpr.height = Math.ceil(H / 2)),
        g = vigSpr.getContext("2d"),
        v = g.createRadialGradient(
          vw / 2,
          vh / 2,
          vw * 0.28,
          vw / 2,
          vh / 2,
          vw * 0.72,
        );
      v.addColorStop(0, "rgba(0,0,0,0)");
      v.addColorStop(1, "rgba(8,8,20,0.32)");
      g.fillStyle = v;
      g.fillRect(0, 0, vw, vh);
    }
    return vigSpr;
  }
  /* Quality governor: 0 = best ... 3 = lightest. Drops automatically when frames are slow. */
  let Q = 0,
    frameN = 0;
  try {
    const sq = localStorage.getItem("ppq");
    Q =
      sq !== null
        ? Math.max(0, Math.min(3, +sq || 0))
        : matchMedia("(pointer:coarse)").matches
          ? 2
          : 1;
  } catch (e) {}
  if (G.ql >= 0) Q = G.ql;
  /* Quality presets (index = Q). cap = max render scale, tex = detailed ground layer,
     clouds = cloud shadows, bloom = glow pass (value = refresh every N frames),
     glow = rarity glow on pets, vig = vignette, amb = ambient dust, pf = particle amount */
  const QP = [
    {
      n: "ULTRA",
      det: 3,
      cap: 4,
      tex: 2,
      clouds: 1,
      bloom: 2,
      glow: 1,
      vig: 1,
      amb: 1,
      pf: 1,
      d: "Sharpest picture (up to 4x), glow bloom, cloud shadows, full ground detail and all particles. Plus extra ground detail, light rays, weather, sparkles and colour grading. Needs a strong device.",
    },
    {
      n: "HIGH",
      det: 2,
      cap: 3,
      tex: 1,
      clouds: 1,
      bloom: 0,
      glow: 1,
      vig: 1,
      amb: 1,
      pf: 1,
      d: "Sharp 3x picture, cloud shadows, full ground detail and all particles. Light rays and weather effects, but no glow bloom.",
    },
    {
      n: "MEDIUM",
      det: 1,
      cap: 2,
      tex: 1,
      clouds: 0,
      bloom: 0,
      glow: 1,
      vig: 1,
      amb: 1,
      pf: 0.6,
      d: "2x picture, detailed ground and pet glow, but no cloud shadows or bloom and fewer particles. Light ambient particles. Good for most phones.",
    },
    {
      n: "LOW",
      det: 0,
      cap: 1,
      tex: 0,
      clouds: 0,
      bloom: 0,
      glow: 0,
      vig: 0,
      amb: 0,
      pf: 0.35,
      d: "Basic 1x picture, flat ground, no glow or vignette and minimal particles. Best for older devices.",
    },
  ];
  const qDefault = () => (matchMedia("(pointer:coarse)").matches ? 2 : 1);
  const qSaved = () => {
    try {
      const sq = localStorage.getItem("ppq");
      return sq !== null ? Math.max(0, Math.min(3, +sq || 0)) : qDefault();
    } catch (e) {
      return qDefault();
    }
  };
  /* ===== High quality ground textures (pre-rendered once per zone / size) ===== */
  function genTex(z) {
    const HYT = 42,
      tw = W * S,
      th = (H - HYT) * S,
      c = document.createElement("canvas");
    c.width = tw;
    c.height = th;
    const g = c.getContext("2d");
    let sd = z * 7919 + 12345;
    const rnd = () => {
        sd |= 0;
        sd = (sd + 0x6d2b79f5) | 0;
        let q = Math.imul(sd ^ (sd >>> 15), 1 | sd);
        q = (q + Math.imul(q ^ (q >>> 7), 61 | q)) ^ q;
        return ((q ^ (q >>> 14)) >>> 0) / 4294967296;
      },
      pick = (a) => a[Math.floor(rnd() * a.length)],
      GH = H - HYT;
    g.setTransform(S, 0, 0, S, 0, -HYT * S);
    /* soft mottling: big light / dark patches break up the flat gradient */
    const tint = [
      ["255,255,210", "10,40,10"],
      ["120,190,150", "4,16,12"],
      ["255,226,150", "110,60,10"],
      ["235,250,255", "70,110,160"],
      ["255,150,60", "10,2,2"],
      ["79,227,255", "30,0,60"],
      ...NT.map((T) => T.tint),
    ][z];
    for (let i = 0; i < 90; i++) {
      const bx = rnd() * W,
        by = HYT + rnd() * GH,
        br2 = 12 + rnd() * 36,
        lt = rnd() > 0.5,
        gr = g.createRadialGradient(bx, by, 1, bx, by, br2);
      gr.addColorStop(
        0,
        `rgba(${lt ? tint[0] : tint[1]},${0.06 + rnd() * 0.07})`,
      );
      gr.addColorStop(1, `rgba(${lt ? tint[0] : tint[1]},0)`);
      g.fillStyle = gr;
      g.fillRect(bx - br2, by - br2, br2 * 2, br2 * 2);
    }
    /* fine grain in device pixels */
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    const gl = [
        "255,255,255",
        "255,255,255",
        "255,240,200",
        "255,255,255",
        "255,200,120",
        "160,240,255",
        ...NT.map((T) => T.gl),
      ][z],
      gd = [
        "0,30,0",
        "0,20,10",
        "90,50,10",
        "40,80,130",
        "20,0,0",
        "40,0,80",
        ...NT.map((T) => T.gd),
      ][z],
      N = Math.floor((tw * th) / 11);
    for (let i = 0; i < N; i++) {
      const lt = rnd() > 0.5;
      g.fillStyle = `rgba(${lt ? gl : gd},${(lt ? 0.05 : 0.07) + rnd() * 0.07})`;
      g.fillRect((rnd() * tw) | 0, (rnd() * th) | 0, 1, 1);
    }
    g.restore();
    const stroke = (x1, y1, x2, y2, col, w) => {
      g.strokeStyle = col;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(x1, y1);
      g.lineTo(x2, y2);
      g.stroke();
    };
    g.lineCap = "round";
    if (z === 0) {
      /* worn dirt path: ruts, pebbles with highlight + shadow */
      for (let i = 0; i < W; i += 2) {
        const py = 128 + Math.sin(i * 0.025) * 14;
        g.fillStyle = "rgba(90,60,30,0.10)";
        g.fillRect(i, py + 4, 2, 1.2);
        g.fillRect(i, py + 11, 2, 1.2);
        g.fillStyle = "rgba(255,230,170,0.07)";
        g.fillRect(i, py + 5.4, 2, 0.8);
        g.fillRect(i, py + 12.4, 2, 0.8);
      }
      for (let i = 0; i < 230; i++) {
        const px = rnd() * W,
          py = 128 + Math.sin(px * 0.025) * 14 + rnd() * 18,
          pw = 0.8 + rnd() * 1.5;
        g.fillStyle = "rgba(40,26,12,0.35)";
        g.beginPath();
        g.ellipse(px + 0.4, py + 0.5, pw, pw * 0.6, 0, 0, 7);
        g.fill();
        g.fillStyle = pick(["#9a8468", "#b39b78", "#7d6a52", "#c4ac86"]);
        g.beginPath();
        g.ellipse(px, py, pw, pw * 0.6, 0, 0, 7);
        g.fill();
        g.fillStyle = "rgba(255,248,220,0.55)";
        g.fillRect(px - pw * 0.4, py - pw * 0.45, pw * 0.6, 0.45);
      }
      /* grass tufts hugging the path edges */
      for (let i = 0; i < 160; i++) {
        const px = rnd() * W,
          base = 128 + Math.sin(px * 0.025) * 14,
          py = rnd() > 0.5 ? base - 1 - rnd() * 3 : base + 19 + rnd() * 3;
        for (let k = -1; k <= 1; k++)
          stroke(
            px + k * 0.7,
            py,
            px + k * 1.3,
            py - 2 - rnd() * 1.5,
            pick(["#2d7a2d", "#3f9a3a", "#56b34a"]),
            0.55,
          );
      }
      /* dense grass blades */
      for (let i = 0; i < 1500; i++) {
        const px = rnd() * W,
          py = HYT + 4 + rnd() * (GH - 4),
          hh = 1.6 + rnd() * 2.6,
          lean = (rnd() - 0.5) * 1.6;
        if (Math.abs(py - (128 + Math.sin(px * 0.025) * 14) - 9) < 10) continue;
        stroke(
          px,
          py,
          px + lean,
          py - hh,
          pick(["#23672a", "#2d7a2d", "#3f9a3a", "#56b34a"]),
          0.5,
        );
        stroke(
          px + lean * 0.7,
          py - hh * 0.55,
          px + lean,
          py - hh,
          "rgba(210,255,150,0.55)",
          0.35,
        );
      }
      /* clover + wildflowers */
      for (let i = 0; i < 90; i++) {
        const px = rnd() * W,
          py = HYT + 8 + rnd() * (GH - 12);
        if (Math.abs(py - (128 + Math.sin(px * 0.025) * 14) - 9) < 12) continue;
        if (i % 3 === 0) {
          g.fillStyle = pick(["#ffffff", "#ffe066", "#ff9ab0", "#c7b3ff"]);
          g.fillRect(px - 0.6, py - 0.2, 1.2, 0.4);
          g.fillRect(px - 0.2, py - 0.6, 0.4, 1.2);
          g.fillStyle = "#ffd166";
          g.fillRect(px - 0.2, py - 0.2, 0.4, 0.4);
        } else {
          g.fillStyle = "rgba(20,70,20,0.35)";
          g.fillRect(px - 0.9, py, 1.8, 0.8);
          g.fillStyle = "#4fae4a";
          g.fillRect(px - 0.8, py - 0.4, 0.9, 0.9);
          g.fillRect(px + 0.1, py - 0.4, 0.9, 0.9);
        }
      }
    } else if (z === 1) {
      /* forest floor: leaf litter, moss, twigs */
      for (let i = 0; i < 70; i++) {
        const mx = rnd() * W,
          my = HYT + 6 + rnd() * (GH - 10),
          mr = 5 + rnd() * 12,
          gr = g.createRadialGradient(mx, my, 0.5, mx, my, mr);
        gr.addColorStop(0, "rgba(70,150,70,0.20)");
        gr.addColorStop(1, "rgba(70,150,70,0)");
        g.fillStyle = gr;
        g.fillRect(mx - mr, my - mr, mr * 2, mr * 2);
      }
      for (let i = 0; i < 700; i++) {
        const px = rnd() * W,
          py = HYT + 4 + rnd() * (GH - 4);
        g.fillStyle = pick([
          "#7a4a1e",
          "#a8683a",
          "#c98b4a",
          "#2d5a2e",
          "#1f3d2a",
          "#8a6a2a",
        ]);
        g.globalAlpha = 0.35 + rnd() * 0.4;
        g.save();
        g.translate(px, py);
        g.rotate(rnd() * 6.28);
        g.fillRect(-1, -0.45, 2, 0.9);
        g.restore();
      }
      g.globalAlpha = 1;
      for (let i = 0; i < 40; i++) {
        const px = rnd() * W,
          py = HYT + 6 + rnd() * (GH - 10);
        stroke(
          px,
          py,
          px + 2 + rnd() * 3,
          py + (rnd() - 0.5) * 2,
          "rgba(60,36,18,0.55)",
          0.5,
        );
      }
      for (let i = 0; i < 900; i++) {
        const px = rnd() * W,
          py = HYT + 4 + rnd() * (GH - 4);
        stroke(
          px,
          py,
          px + (rnd() - 0.5),
          py - 1.5 - rnd() * 2,
          pick(["#1f5a3a", "#2f8a4a", "#3fa05a"]),
          0.45,
        );
      }
    } else if (z === 2) {
      /* desert: wind ripples + grains + pebbles */
      for (let i = 0; i < 60; i++) {
        const ry = HYT + 6 + rnd() * (GH - 8),
          rx = rnd() * W,
          rl = 20 + rnd() * 50;
        g.strokeStyle = "rgba(130,80,30,0.20)";
        g.lineWidth = 0.7;
        g.beginPath();
        for (let k = 0; k <= rl; k += 3)
          g.lineTo(rx + k, ry + Math.sin((rx + k) * 0.12) * 1.2);
        g.stroke();
        g.strokeStyle = "rgba(255,240,200,0.28)";
        g.lineWidth = 0.5;
        g.beginPath();
        for (let k = 0; k <= rl; k += 3)
          g.lineTo(rx + k, ry + 1 + Math.sin((rx + k) * 0.12) * 1.2);
        g.stroke();
      }
      for (let i = 0; i < 90; i++) {
        const px = rnd() * W,
          py = HYT + 6 + rnd() * (GH - 8),
          pw = 0.7 + rnd() * 1.3;
        g.fillStyle = "rgba(60,30,10,0.3)";
        g.beginPath();
        g.ellipse(px + 0.4, py + 0.4, pw, pw * 0.55, 0, 0, 7);
        g.fill();
        g.fillStyle = pick(["#b88a55", "#a07040", "#d0a870"]);
        g.beginPath();
        g.ellipse(px, py, pw, pw * 0.55, 0, 0, 7);
        g.fill();
      }
    } else if (z === 3) {
      /* snow: drifts, glitter, wind streaks */
      for (let i = 0; i < 40; i++) {
        const dx = rnd() * W,
          dy = HYT + 8 + rnd() * (GH - 12),
          dr = 10 + rnd() * 22,
          gr = g.createRadialGradient(dx, dy, 1, dx, dy, dr);
        gr.addColorStop(0, "rgba(255,255,255,0.28)");
        gr.addColorStop(0.7, "rgba(140,180,225,0.10)");
        gr.addColorStop(1, "rgba(140,180,225,0)");
        g.save();
        g.translate(dx, dy);
        g.scale(1, 0.35);
        g.translate(-dx, -dy);
        g.fillStyle = gr;
        g.fillRect(dx - dr, dy - dr, dr * 2, dr * 2);
        g.restore();
      }
      for (let i = 0; i < 260; i++) {
        const px = rnd() * W,
          py = HYT + 4 + rnd() * (GH - 4),
          a = 0.3 + rnd() * 0.5;
        g.fillStyle = `rgba(255,255,255,${a})`;
        g.fillRect(px - 0.5, py - 0.15, 1, 0.3);
        g.fillRect(px - 0.15, py - 0.5, 0.3, 1);
        if (i % 4 === 0) {
          g.fillStyle = `rgba(190,235,255,${a * 0.8})`;
          g.fillRect(px - 0.3, py - 0.3, 0.6, 0.6);
        }
      }
      for (let i = 0; i < 40; i++) {
        const px = rnd() * W,
          py = HYT + 8 + rnd() * (GH - 12);
        stroke(
          px,
          py,
          px + 8 + rnd() * 10,
          py + 0.4,
          "rgba(150,190,230,0.22)",
          0.5,
        );
      }
    } else if (z === 4) {
      /* volcanic ground: ash, glowing cracks */
      for (let i = 0; i < 900; i++) {
        g.fillStyle = pick([
          "rgba(30,20,20,0.5)",
          "rgba(80,60,55,0.4)",
          "rgba(10,6,6,0.5)",
        ]);
        g.fillRect(
          rnd() * W,
          HYT + 3 + rnd() * (GH - 3),
          0.5 + rnd() * 1.2,
          0.5 + rnd() * 0.8,
        );
      }
      for (let i = 0; i < 36; i++) {
        let cx = rnd() * W,
          cy = HYT + 8 + rnd() * (GH - 12);
        const pts = [[cx, cy]];
        for (let k = 0; k < 5; k++) {
          cx += (rnd() - 0.5) * 12;
          cy += (rnd() - 0.3) * 6;
          pts.push([cx, cy]);
        }
        g.save();
        g.shadowColor = "rgba(255,120,30,0.9)";
        g.shadowBlur = 5 * S;
        g.strokeStyle = "rgba(255,150,40,0.75)";
        g.lineWidth = 0.7;
        g.beginPath();
        pts.forEach((q, k) =>
          k ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]),
        );
        g.stroke();
        g.restore();
        g.strokeStyle = "rgba(255,230,140,0.8)";
        g.lineWidth = 0.3;
        g.beginPath();
        pts.forEach((q, k) =>
          k ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]),
        );
        g.stroke();
      }
    } else if (z === 5) {
      /* cyber floor: scanlines + circuit specks */
      for (let j = HYT; j < H; j += 2) {
        g.fillStyle = "rgba(0,0,0,0.10)";
        g.fillRect(0, j, W, 0.6);
      }
      for (let i = 0; i < 140; i++) {
        const px = rnd() * W,
          py = HYT + 4 + rnd() * (GH - 6);
        g.fillStyle = pick([
          "rgba(79,227,255,0.35)",
          "rgba(255,107,214,0.3)",
          "rgba(181,76,255,0.3)",
        ]);
        g.fillRect(px, py, 2 + rnd() * 6, 0.5);
        g.fillRect(px + (rnd() > 0.5 ? 0 : 2), py, 0.5, 2 + rnd() * 4);
      }
    } else {
      const T = NT[z - 6];
      for (let i = 0; i < 110; i++) {
        const px = rnd() * W,
          py = HYT + 4 + rnd() * (GH - 6);
        g.fillStyle = pick([T.ac + "59", T.ln + "4d"]);
        g.fillRect(px, py, 2 + rnd() * 5, z === 8 ? 1.2 : 0.6);
        if (z === 6 || z === 9)
          g.fillRect(px + 1, py - 2 - rnd() * 2, 0.6, 2 + rnd() * 3);
      }
    }
    /* ---- enhanced detail pass: lighting, occlusion, themed surface detail ---- */
    {
      const ult = QP[Q].tex >= 2,
        DT = [
          ["#9be86b", "#1f5a22"],
          ["#6fc26a", "#0c2a14"],
          ["#fff0c0", "#8a5a22"],
          ["#ffffff", "#8fb6d4"],
          ["#ff9a4a", "#1a0505"],
          ["#4fe3ff", "#2a0a5a"],
          ["#e8d4ff", "#2a1a5e"],
          ["#bff6ff", "#0b3a52"],
          ["#ffffff", "#a9c4f0"],
          ["#ffe27a", "#3a0a6a"],
        ][z],
        lgr = g.createLinearGradient(0, HYT, 0, H);
      lgr.addColorStop(0, "rgba(255,255,255,0.09)");
      lgr.addColorStop(0.55, "rgba(255,255,255,0)");
      lgr.addColorStop(1, "rgba(0,0,0,0.24)");
      g.fillStyle = lgr;
      g.fillRect(0, HYT, W, GH);
      for (let i = 0; i < (ult ? 18 : 7); i++) {
        const bx = rnd() * W,
          by = HYT + rnd() * GH,
          r = 10 + rnd() * 24,
          o = g.createRadialGradient(bx, by, 1, bx, by, r);
        o.addColorStop(0, "rgba(0,0,0,0.13)");
        o.addColorStop(1, "rgba(0,0,0,0)");
        g.fillStyle = o;
        g.fillRect(bx - r, by - r, r * 2, r * 2);
      }
      const NN = ult ? 520 : 210;
      for (let i = 0; i < NN; i++) {
        const px = rnd() * W,
          py = HYT + 3 + rnd() * (GH - 5),
          lt = rnd() > 0.45,
          c = lt ? DT[0] : DT[1],
          sc = 0.6 + ((py - HYT) / GH) * 0.8;
        g.globalAlpha = lt ? 0.35 : 0.3;
        if (z < 2) {
          g.strokeStyle = c;
          g.lineWidth = 0.6 * sc;
          g.beginPath();
          g.moveTo(px, py);
          g.lineTo(px + (rnd() - 0.5) * 2, py - (2 + rnd() * 3) * sc);
          g.stroke();
        } else if (z === 3 || z === 8) {
          g.fillStyle = c;
          g.beginPath();
          g.arc(px, py, (1 + rnd() * 2.2) * sc, 0, 6.283);
          g.fill();
        } else if (z === 7) {
          g.strokeStyle = c;
          g.lineWidth = 0.5;
          g.beginPath();
          g.ellipse(
            px,
            py,
            (3 + rnd() * 5) * sc,
            (1 + rnd()) * sc,
            0,
            0,
            6.283,
          );
          g.stroke();
        } else if (z === 5 || z === 9) {
          g.fillStyle = c;
          g.fillRect(px, py, 1, 1);
          if (rnd() > 0.7) g.fillRect(px, py, (2 + rnd() * 5) * sc, 0.5);
        } else {
          g.fillStyle = DT[1];
          g.beginPath();
          g.ellipse(
            px + 0.4,
            py + 0.5,
            (1 + rnd() * 2) * sc,
            (0.7 + rnd() * 0.8) * sc,
            0,
            0,
            6.283,
          );
          g.fill();
          g.fillStyle = DT[0];
          g.globalAlpha = 0.4;
          g.beginPath();
          g.ellipse(
            px,
            py,
            (1 + rnd() * 1.5) * sc * 0.8,
            (0.5 + rnd() * 0.6) * sc,
            0,
            0,
            6.283,
          );
          g.fill();
        }
      }
      g.globalAlpha = 1;
    }
    return c;
  }

  /* ===== Atmosphere layer: tier-gated (QP.det 0 off, 1 particles, 2 + rays/weather, 3 + sparkles/grade) ===== */
  function atmos(t, z) {
    const D = QP[Q].det;
    if (!D) return;
    const HYv = 42,
      rgba = (h, a) => {
        const n = parseInt(h.slice(1), 16);
        return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
      },
      AC = [
        "#fff7c2",
        "#c8ffa0",
        "#ffe2a0",
        "#ffffff",
        "#ffb060",
        "#4fe3ff",
        "#e8d4ff",
        "#bff6ff",
        "#ffffff",
        "#ff9be0",
      ][z],
      CNT = [18, 24, 22, 42, 26, 20, 16, 22, 14, 30][z],
      VX = [0.022, 0.008, 0.14, 0.012, 0.004, 0.03, 0, 0.004, 0.02, -0.01][z],
      VY = [-0.008, -0.004, 0, 0.02, -0.03, 0, 0, -0.025, 0.003, 0.006][z],
      n = Math.round(CNT * QP[Q].pf * (D >= 3 ? 1.5 : 1)),
      sway = z === 0 || z === 3 || z === 8 ? 3 : 0.6;
    x.save();
    x.globalCompositeOperation = "source-over";
    if (D >= 2) {
      const fg = x.createLinearGradient(0, HYv - 26, 0, HYv + 6);
      fg.addColorStop(0, rgba(AC, 0));
      fg.addColorStop(1, rgba(AC, 0.1));
      x.fillStyle = fg;
      x.fillRect(0, HYv - 26, W, 32);
      if (z === 0 || z === 1 || z === 6 || z === 7 || z === 8) {
        for (let k = 0; k < (D >= 3 ? 5 : 3); k++) {
          const a = ((k * 83 + 30) % W) + Math.sin(t / 2600 + k) * 10,
            al = 0.035 + 0.025 * Math.sin(t / 1800 + k * 2);
          x.fillStyle = rgba(AC, Math.max(0, al));
          x.beginPath();
          x.moveTo(a, 0);
          x.lineTo(a + 16, 0);
          x.lineTo(a - 30, H * 0.75);
          x.lineTo(a - 58, H * 0.75);
          x.closePath();
          x.fill();
        }
      }
      if (z === 2) {
        const hg = x.createRadialGradient(W * 0.85, 0, 2, W * 0.85, 0, 150);
        hg.addColorStop(0, "rgba(255,225,150,0.18)");
        hg.addColorStop(1, "rgba(255,225,150,0)");
        x.fillStyle = hg;
        x.fillRect(0, 0, W, H);
      } else if (z === 3) {
        for (let i = 0; i < W; i += 6) {
          x.fillStyle =
            i % 12 ? "rgba(90,255,200,0.05)" : "rgba(170,120,255,0.05)";
          x.fillRect(i, 8 + Math.sin(i / 38 + t / 900) * 7, 6, 16);
        }
      } else if (z === 4) {
        x.fillStyle = "rgba(255,130,50,0.045)";
        for (let k = 0; k < 6; k++)
          x.fillRect(0, HYv + 8 + k * 32 + Math.sin(t / 420 + k) * 3, W, 2);
      } else if (z === 5) {
        if (((t / 700) | 0) % 7 === 0) {
          x.fillStyle = "rgba(255,107,214,0.06)";
          x.fillRect(0, HYv + ((t / 9) % 150), W, 3);
        }
      } else if (z === 6) {
        x.fillStyle = "#fff";
        for (let k = 0; k < 8; k++) {
          const a = Math.pow(Math.max(0, Math.sin(t / 520 + k * 2.3)), 3);
          if (a > 0.05) {
            const cx = (k * 47 + 23) % W,
              cy = HYv + 10 + ((k * 61) % (H - HYv - 20));
            x.globalAlpha = a * 0.9;
            x.fillRect(cx - 2, cy, 5, 1);
            x.fillRect(cx, cy - 2, 1, 5);
          }
        }
        x.globalAlpha = 1;
      } else if (z === 7) {
        x.fillStyle = "rgba(200,255,255,0.05)";
        for (let k = 0; k < 8; k++) {
          x.beginPath();
          x.ellipse(
            ((k * 61 + t / 22) % (W + 40)) - 20,
            HYv + 18 + ((k * 37) % (H - HYv - 30)),
            15 + Math.sin(t / 500 + k) * 4,
            5,
            0,
            0,
            6.283,
          );
          x.fill();
        }
      } else if (z === 8) {
        x.fillStyle = "rgba(255,255,255,0.08)";
        for (let k = 0; k < 3; k++) {
          x.beginPath();
          x.ellipse(
            ((t / 70 + k * 130) % (W + 160)) - 80,
            HYv + 40 + k * 46,
            60,
            6,
            0,
            0,
            6.283,
          );
          x.fill();
        }
      } else if (z === 9) {
        const p = ((t / 1000) % 5) / 0.7;
        if (p < 1) {
          x.strokeStyle = "rgba(255,255,255,0.8)";
          x.lineWidth = 1;
          x.beginPath();
          x.moveTo(W * 0.85 - p * 180, 8 + p * 70);
          x.lineTo(W * 0.85 - p * 180 + 26, 8 + p * 70 - 10);
          x.stroke();
        }
      }
    }
    /* floating particles: pollen / fireflies / sand / snow / embers / pixels / glints / bubbles / wisps / stars */
    x.fillStyle = AC;
    for (let i = 0; i < n; i++) {
      const px =
          ((((i * 97.3 + VX * t) % W) + W) % W) + Math.sin(t / 900 + i) * sway,
        py = ((((i * 53.1 + VY * t) % (H - 10)) + (H - 10)) % (H - 10)) + 8,
        tw = 0.35 + 0.35 * Math.sin(t / 260 + i * 1.7);
      x.globalAlpha = z === 2 ? 0.22 : tw;
      if (z === 2) x.fillRect(px, py, 5, 1);
      else x.fillRect(px, py, i % 5 === 0 ? 2 : 1, i % 5 === 0 ? 2 : 1);
      if (z === 1 && D >= 2) {
        x.globalAlpha = tw * 0.25;
        x.fillRect(px - 1, py - 1, 4, 4);
      }
    }
    x.globalAlpha = 1;
    if (D >= 3) {
      x.fillStyle = "#fff";
      for (let k = 0; k < 10; k++) {
        const a = Math.pow(Math.max(0, Math.sin(t / 430 + k * 1.9)), 4);
        if (a > 0.1) {
          const px = (k * 71 + 13) % W,
            py = HYv + 8 + ((k * 43) % (H - HYv - 16));
          x.globalAlpha = a * 0.8;
          x.fillRect(px - 1, py, 3, 1);
          x.fillRect(px, py - 1, 1, 3);
        }
      }
      x.globalAlpha = 0.1;
      x.globalCompositeOperation = "soft-light";
      x.fillStyle = AC;
      x.fillRect(0, 0, W, H);
    }
    x.restore();
  }

  function draw(t) {
    x.setTransform(S, 0, 0, S, 0, 0);
    x.globalAlpha = 1;
    x.globalCompositeOperation = "source-over";
    const z = G.zone,
      [g1, g2] = ZG[z],
      R = (a, b, w, h, c) => {
        x.fillStyle = c;
        x.fillRect(Math.round(a), Math.round(b), Math.round(w), Math.round(h));
      },
      shd = (cx, cy, rx, ry, al = 0.42) => {
        x.save();
        x.translate(cx, cy);
        x.scale(1, ry / rx);
        const g = x.createRadialGradient(0, 0, 1, 0, 0, rx);
        g.addColorStop(0, `rgba(6,8,18,${al})`);
        g.addColorStop(0.65, `rgba(6,8,18,${al * 0.45})`);
        g.addColorStop(1, "rgba(6,8,18,0)");
        x.fillStyle = g;
        x.beginPath();
        x.arc(0, 0, rx, 0, Math.PI * 2);
        x.fill();
        x.restore();
      },
      K = "#1a1226",
      HY = 42;

    /* 1. Sky Gradient, Celestial Glow & Distant Horizon (y: 0..42) */
    const sky = x.createLinearGradient(0, 0, 0, HY);
    if (z === 0) {
      sky.addColorStop(0, "#5cb4ff");
      sky.addColorStop(0.55, "#93d8ff");
      sky.addColorStop(1, "#daf5ff");
      x.fillStyle = sky;
      x.fillRect(0, 0, W, HY);
      /* Sun halo + sun + volumetric sunbeams */
      const sunG = x.createRadialGradient(W - 37, 14, 2, W - 37, 14, 48);
      sunG.addColorStop(0, "rgba(255,248,200,0.85)");
      sunG.addColorStop(0.4, "rgba(255,235,150,0.3)");
      sunG.addColorStop(1, "rgba(255,245,180,0)");
      x.fillStyle = sunG;
      x.fillRect(W - 96, 0, 96, HY);
      R(W - 44, 7, 14, 14, "#ffe066");
      R(W - 42, 9, 10, 10, "#fff8cc");
      x.save();
      x.fillStyle = "rgba(255,248,210,0.08)";
      for (let b = 0; b < 3; b++) {
        x.beginPath();
        x.moveTo(W - 40, 14);
        x.lineTo(120 + b * 75, HY);
        x.lineTo(155 + b * 75, HY);
        x.closePath();
        x.fill();
      }
      x.restore();
      /* Drifting layered pixel clouds */
      [
        [24, 9, 30],
        [128, 6, 36],
        [230, 12, 28],
        [312, 7, 32],
      ].forEach(([cx, cy, cw], i) => {
        const ox = ((cx + t / (90 + i * 25)) % (W + 40)) - 30;
        R(ox, cy + 4, cw, 4, "rgba(210,235,255,0.8)");
        R(ox + 2, cy + 2, cw - 4, 4, "rgba(255,255,255,0.92)");
        R(ox + 6, cy, cw - 12, 3, "#fff");
      });
      /* Distant birds */
      for (let i = 0; i < 3; i++) {
        const bx = ((t / 35 + i * 130) % (W + 24)) - 12,
          by = 8 + i * 6,
          flap = ((t / 140 + i) | 0) % 2;
        R(bx, by, 2, 1, "#3a2a22");
        R(bx - (flap ? 3 : 2), by - 1, flap ? 3 : 2, 1, "#3a2a22");
        R(bx + 2, by - 1, flap ? 3 : 2, 1, "#3a2a22");
      }
      /* Layered rolling hills */
      for (let i = 0; i < W; i += 4) {
        const h1 = 9 + Math.round(Math.sin(i * 0.035 + 1) * 4),
          h2 = 6 + Math.round(Math.sin(i * 0.05) * 4 + Math.cos(i * 0.025) * 3);
        R(i, HY - h1, 4, h1, "#5cb861");
        R(i, HY - h2, 4, h2, "#459c4a");
      }
      R(0, HY - 3, W, 3, "#36803b");
      /* Windmill on the left ridge */
      R(54, 16, 8, 26, "#b08968");
      R(55, 17, 6, 24, "#f0e0c0");
      R(56, 24, 4, 4, "#5b3a1e");
      R(56, 32, 4, 3, "#7ec8e8");
      const spin = t / 480;
      for (let b = 0; b < 4; b++) {
        const a = spin + (b * Math.PI) / 2,
          dx = Math.cos(a),
          dy = Math.sin(a);
        R(56 + dx * 5, 15 + dy * 5, 3, 2, "#fffaf0");
        R(56 + dx * 9, 15 + dy * 9, 3, 2, "#e7dcc8");
      }
      R(56, 14, 3, 3, "#5b3a1e");
    } else if (z === 1) {
      sky.addColorStop(0, "#10132b");
      sky.addColorStop(0.6, "#1f2a4d");
      sky.addColorStop(1, "#334b70");
      x.fillStyle = sky;
      x.fillRect(0, 0, W, HY);
      /* Moon halo + crescent moon */
      const moonG = x.createRadialGradient(W - 35, 12, 2, W - 35, 12, 28);
      moonG.addColorStop(0, "rgba(255,243,176,0.45)");
      moonG.addColorStop(1, "rgba(255,243,176,0)");
      x.fillStyle = moonG;
      x.fillRect(W - 66, 0, 66, HY);
      R(W - 40, 7, 10, 10, "#fff3b0");
      R(W - 37, 7, 8, 8, "#161c38");
      for (let i = 0; i < 24; i++)
        if (((t / 400 + i) | 0) % 4)
          R((i * 43 + 9) % W, (i * 19 + 3) % 24, 1, 1, "#d8e8ff");
      /* Occasional shooting star */
      const shoot = (t / 28) % 260;
      if (shoot < 36) R(shoot * 6, 6 + shoot * 0.15, 3, 1, "#fff");
      /* Distant pine silhouettes */
      for (let i = 0; i < W; i += 8) {
        const h = 8 + ((i * 7) % 9);
        R(i + 2, HY - h, 4, h, "#1e472e");
        R(i, HY - h + 4, 8, h - 4, "#15301f");
      }
    } else if (z === 2) {
      sky.addColorStop(0, "#b83d46");
      sky.addColorStop(0.55, "#e87a43");
      sky.addColorStop(1, "#ffd773");
      x.fillStyle = sky;
      x.fillRect(0, 0, W, HY);
      /* Desert sun glow */
      const dSun = x.createRadialGradient(W / 2, 20, 4, W / 2, 20, 44);
      dSun.addColorStop(0, "rgba(255,250,200,0.65)");
      dSun.addColorStop(1, "rgba(255,209,102,0)");
      x.fillStyle = dSun;
      x.fillRect(W / 2 - 48, 0, 96, HY);
      R(W / 2 - 10, 12, 20, 16, "#fff3b0");
      R(W / 2 - 7, 14, 14, 12, "#fff");
      /* Circling vulture */
      {
        const vx = W / 2 + Math.cos(t / 900) * 78,
          vy = 6 + Math.sin(t / 700) * 3,
          flap = ((t / 160) | 0) % 2;
        R(vx, vy, 2, 1, "#3a2218");
        R(vx - (flap ? 5 : 2), vy - 1, flap ? 5 : 2, 1, "#3a2218");
        R(vx + 2, vy - 1, flap ? 5 : 2, 1, "#3a2218");
      }
      /* Distant pyramids */
      [
        [48, 18],
        [86, 13],
        [290, 20],
        [336, 14],
      ].forEach(([px, ph]) => {
        for (let r = 0; r < ph; r++) {
          R(px - r, HY - ph + r, r * 2, 1, "#c47d34");
          R(px, HY - ph + r, r, 1, "#9a5d22");
        }
      });
    } else if (z === 3) {
      sky.addColorStop(0, "#06091a");
      sky.addColorStop(0.55, "#101f44");
      sky.addColorStop(1, "#1e3a6e");
      x.fillStyle = sky;
      x.fillRect(0, 0, W, HY);
      /* Twinkling stars */
      for (let i = 0; i < 34; i++)
        R(
          (i * 37 + 5) % W,
          (i * 17 + 2) % 26,
          1,
          1,
          ((t / 300 + i) | 0) % 3 ? "#ffffffaa" : "#7ff0ff",
        );
      /* Shimmering Aurora Borealis ribbons */
      for (let i = 0; i < W; i += 3) {
        const ay = 10 + Math.round(Math.sin(i * 0.04 + t / 900) * 4);
        R(i, ay - 2, 3, 2, "rgba(79,227,193,0.18)");
        R(i, ay, 3, 3, "rgba(79,227,193,0.45)");
        R(i, ay + 2, 3, 2, "rgba(181,76,255,0.35)");
      }
      /* Jagged snow-capped mountain peaks */
      [28, 92, 164, 240, 316, 360].forEach((mx, idx) => {
        const mh = 16 + (idx % 2) * 6;
        for (let r = 0; r < mh; r++) {
          R(mx - r, HY - mh + r, r * 2, 1, r < 6 ? "#eaf6ff" : "#315382");
          if (r >= 6) R(mx, HY - mh + r, r, 1, "#223c63");
        }
      });
    } else if (z === 4) {
      sky.addColorStop(0, "#1a050a");
      sky.addColorStop(0.55, "#4d1118");
      sky.addColorStop(1, "#a82e1b");
      x.fillStyle = sky;
      x.fillRect(0, 0, W, HY);
      /* Glowing volcanic moon */
      const vG = x.createRadialGradient(72, 16, 2, 72, 16, 34);
      vG.addColorStop(0, "rgba(255,140,60,0.6)");
      vG.addColorStop(1, "rgba(255,90,30,0)");
      x.fillStyle = vG;
      x.fillRect(36, 0, 72, HY);
      R(66, 10, 12, 12, "#ff7847");
      R(68, 12, 8, 8, "#ffd166");
      /* Smoking volcanoes */
      [52, 180, 318].forEach((vx, idx) => {
        const vh = 20 + (idx % 2) * 5;
        for (let r = 0; r < vh; r++) {
          R(
            vx - r - 3,
            HY - vh + r,
            r * 2 + 6,
            1,
            r < 3 ? "#ff5a1f" : "#2d1216",
          );
          if (r > 4 && r % 5 === 0) R(vx - 2, HY - vh + r, 3, 1, "#4a1820");
        }
        for (let s = 0; s < 3; s++) {
          const age = (t / 420 + s * 0.85 + idx) % 3;
          R(
            vx - 2 + Math.sin(t / 600 + s + idx) * 4,
            HY - vh - 2 - age * 5,
            3 + (age | 0),
            2,
            `rgba(70,36,32,${0.5 - age * 0.13})`,
          );
        }
      });
    } else if (z === 5) {
      sky.addColorStop(0, "#050614");
      sky.addColorStop(0.55, "#11163b");
      sky.addColorStop(1, "#212b63");
      x.fillStyle = sky;
      x.fillRect(0, 0, W, HY);
      /* Cyber grid horizon & neon stars */
      for (let i = 0; i < 30; i++)
        R(
          (i * 41 + 7) % W,
          (i * 19 + 3) % 28,
          1,
          1,
          i % 2 ? "#4fe3ff" : "#ff6bd6",
        );
      for (let i = 0; i < W; i += 24) {
        R(i, HY - 14, 1, 14, "rgba(79,227,255,0.28)");
      }
      R(0, HY - 8, W, 1, "rgba(181,76,255,0.4)");
      R(0, (t / 12) % HY, W, 1, "rgba(79,227,255,0.14)");
    } else {
      const T = NT[z - 6];
      sky.addColorStop(0, T.s[0]);
      sky.addColorStop(1, T.s[1]);
      x.fillStyle = sky;
      x.fillRect(0, 0, W, HY);
      for (let i = 0; i < 26; i++) {
        const a = (i * 41 + 7) % W,
          b = (i * 19 + 3) % 32;
        if (z === 8) R(a, b + 4, 18 + (i % 4) * 8, 4, "rgba(255,255,255,0.55)");
        else if (z === 7)
          R(a, (b * 2 + t / 40 + i * 9) % HY, 2, 2, "rgba(255,255,255,0.35)");
        else R(a, b, 1, 1, i % 2 ? T.ac : T.ln);
      }
      R(0, HY - 8, W, 1, T.ln + "66");
    }

    /* 2. Ground Plane & Atmospheric Horizon Blend (y: 42..H) */
    const grd = x.createLinearGradient(0, HY, 0, H);
    grd.addColorStop(0, g1);
    grd.addColorStop(1, g2);
    x.fillStyle = grd;
    x.fillRect(0, HY, W, H - HY);
    /* Subtle terrain path / biome landmark */
    if (z === 0) {
      for (let i = 0; i < W; i += 4) {
        const py = 128 + Math.sin(i * 0.025) * 14;
        R(i, py, 8, 18, "rgba(168,124,68,0.34)");
        R(i + 1, py + 3, 4, 12, "rgba(230,198,132,0.28)");
        if (i % 16 === 0) {
          R(i, py + 1, 2, 2, "rgba(120,90,50,0.45)");
          R(i + 5, py + 14, 2, 2, "rgba(120,90,50,0.4)");
        }
      }
    } else if (z === 1) {
      for (let i = 0; i < W; i += 4) {
        const py = 132 + Math.cos(i * 0.022) * 16;
        R(i, py, 6, 14, "rgba(24,54,32,0.28)");
      }
      for (let i = 0; i < W; i += 3) {
        const sy = 176 + Math.sin(i * 0.028) * 8;
        R(i, sy, 6, 8, "rgba(36,92,120,0.42)");
        R(i, sy + 2, 3, 2, "rgba(190,235,255,0.28)");
        if (i % 18 === 0) R(i + 1, sy + 1, 2, 1, "rgba(255,255,255,0.45)");
      }
    } else if (z === 2) {
      for (let i = 0; i < W; i += 6) {
        const py = 96 + Math.sin(i * 0.02) * 10;
        R(i, py, 8, 3, "rgba(120,78,32,0.28)");
        R(i, py + 3, 8, 3, "rgba(255,236,190,0.3)");
        R(i, py + 56, 8, 3, "rgba(120,78,32,0.24)");
        R(i, py + 59, 8, 2, "rgba(255,228,170,0.18)");
      }
    } else if (z === 3) {
      x.save();
      const ice = x.createRadialGradient(W / 2, 134, 8, W / 2, 134, 84);
      ice.addColorStop(0, "rgba(140,225,255,0.34)");
      ice.addColorStop(0.7, "rgba(180,238,255,0.18)");
      ice.addColorStop(1, "rgba(180,238,255,0)");
      x.fillStyle = ice;
      x.beginPath();
      x.ellipse(W / 2, 134, 86, 26, 0, 0, Math.PI * 2);
      x.fill();
      x.restore();
      for (let i = 0; i < 9; i++) {
        const cx = W / 2 - 68 + ((i * 16) % 136),
          cy = 122 + (i % 4) * 7;
        R(cx, cy, i % 2 ? 7 : 4, 1, "rgba(70,130,170,0.38)");
        R(cx + 3, cy, 1, 4, "rgba(70,130,170,0.32)");
      }
    } else if (z === 4) {
      for (let i = 0; i < W; i += 6) {
        const py = 128 + Math.sin(i * 0.03 + t / 900) * 10;
        R(i, py - 2, 8, 2, "rgba(18,8,10,0.6)");
        R(i, py, 8, 10, "rgba(255,90,31,0.4)");
        R(i + 1, py + 2, 6, 4, "rgba(255,209,102,0.38)");
        R(i, py + 10, 8, 2, "rgba(18,8,10,0.5)");
      }
    } else if (z === 5) {
      for (let i = 0; i < W; i += 24)
        R(i, HY, 1, H - HY, "rgba(79,227,255,0.1)");
      for (let j = HY + 24; j < H; j += 24)
        R(0, j, W, 1, "rgba(181,76,255,0.1)");
      for (let i = 0; i < W; i += 24)
        for (let j = HY + 24; j < H; j += 24) {
          const pulse = Math.sin(t / 380 + i * 0.02 + j * 0.03) > 0.55;
          R(
            i - 1,
            j - 1,
            3,
            3,
            pulse ? "rgba(255,107,214,0.7)" : "rgba(79,227,255,0.4)",
          );
        }
    } else {
      const T = NT[z - 6];
      for (let i = 0; i < W; i += 32) R(i, HY, 1, H - HY, T.ln + "1a");
      for (let j = HY + 28; j < H; j += 28) R(0, j, W, 1, T.ln + "1a");
      for (let i = 0; i < 14; i++) {
        const a = (i * 83 + 20) % W,
          b = HY + 14 + ((i * 47) % (H - HY - 26));
        R(a, b, 6, 2, T.ac + "40");
        R(a + 2, b - 2, 2, 2, T.ln + "59");
      }
    }
    /* Subtle terrain speckles / pebbles */
    const spk = [
      "rgba(255,255,255,0.08)",
      "rgba(0,0,0,0.1)",
      "rgba(255,240,200,0.12)",
      "rgba(255,255,255,0.22)",
      "rgba(255,140,60,0.22)",
      "rgba(79,227,255,0.2)",
      ...NT.map((T) => T.ln + "33"),
    ][z];
    for (let i = 0; i < 64; i++) {
      R((i * 59 + 13) % W, HY + 4 + ((i * 37 + 19) % (H - HY - 8)), 2, 1, spk);
    }
    /* Detailed ground texture layer */
    const tk = z + "|" + W + "|" + S + "|" + QP[Q].tex;
    if (QP[Q].tex)
      x.drawImage(texCache[tk] || (texCache[tk] = genTex(z)), 0, HY, W, H - HY);
    /* Soft cloud shadows drifting over the ground */
    if (z < 4 && QP[Q].clouds) {
      x.save();
      x.imageSmoothingEnabled = true;
      for (let i = 0; i < 3; i++) {
        x.drawImage(
          cloudTex(),
          ((t / (62 + i * 9) + i * 190) % (W + 220)) - 110 - 88,
          HY + 34 + i * 56 - 31,
        );
      }
      x.restore();
    }
    /* Horizon mist & atmospheric depth */
    const mist = x.createLinearGradient(0, HY, 0, HY + 28);
    mist.addColorStop(
      0,
      [
        "rgba(224,248,255,0.34)",
        "rgba(62,92,135,0.42)",
        "rgba(255,220,130,0.32)",
        "rgba(150,245,255,0.28)",
        "rgba(255,90,31,0.32)",
        "rgba(79,227,255,0.24)",
        ...NT.map((T) => `rgba(${T.gl},0.28)`),
      ][z],
    );
    mist.addColorStop(1, "rgba(0,0,0,0)");
    x.fillStyle = mist;
    x.fillRect(0, HY, W, 28);
    /* Foreground sunlight/ambient rim */
    const rim = x.createLinearGradient(0, H - 36, 0, H);
    rim.addColorStop(0, "rgba(0,0,0,0)");
    rim.addColorStop(1, "rgba(6,8,18,0.18)");
    x.fillStyle = rim;
    x.fillRect(0, H - 36, W, 36);
    R(
      0,
      HY,
      W,
      2,
      [
        "#36803b",
        "#15301f",
        "#b87430",
        "#8fb6d4",
        "#ff5a1f",
        "#4fe3ff",
        ...NT.map((T) => T.ln),
      ][z],
    );

    /* Biome ground cover */
    if (z === 0) {
      for (let i = 0; i < 48; i++) {
        const a = (i * 47 + 9) % W,
          b = HY + 8 + ((i * 53 + 5) % (H - HY - 14)),
          s = Math.sin(t / 400 + i) > 0.3 ? 1 : 0;
        R(a + s, b, 1, 3, "#2d7a2d");
        R(a - 1, b + 1, 1, 2, "#3f9a3a");
        R(a + 2, b + 1, 1, 2, "#2d7a2d");
        if (i % 6 === 0) R(a, b + 3, 2, 1, "#6fbf4a");
      }
    } else if (z === 1) {
      for (let i = 0; i < 28; i++) {
        const a = (i * 61 + 7) % W,
          b = HY + 10 + ((i * 47 + 11) % (H - HY - 18)),
          s = Math.sin(t / 500 + i) > 0 ? 1 : 0;
        R(a + s, b, 1, 5, "#1c4f26");
        R(a - 2, b + 2, 2, 1, "#2f7d3a");
        R(a + 1, b + 3, 2, 1, "#246b30");
        R(a, b + 4, 2, 1, "#14381c");
      }
    } else if (z === 2) {
      for (let i = 0; i < 36; i++) {
        const a = (i * 53 + 4) % W,
          b = HY + 10 + ((i * 41 + 9) % (H - HY - 16));
        R(a, b, i % 3 === 0 ? 3 : 2, 1, i % 2 ? "#c4a06a" : "#a88448");
        if (i % 5 === 0) {
          R(a, b - 3, 1, 3, "#8a7040");
          R(a - 2, b - 2, 2, 1, "#b8913f");
          R(a + 1, b - 1, 2, 1, "#c4a06a");
        }
      }
    } else if (z === 3) {
      for (let i = 0; i < 40; i++) {
        const a = (i * 43 + 6) % W,
          b = HY + 8 + ((i * 37 + 13) % (H - HY - 14));
        R(a, b, 3, 2, "#fff");
        R(a + 1, b + 1, 2, 1, "#d5e8f6");
      }
    } else if (z === 4) {
      for (let i = 0; i < 22; i++) {
        const a = (i * 67 + 8) % W,
          b = HY + 12 + ((i * 49 + 5) % (H - HY - 20));
        R(a, b, 5, 3, "#2a1216");
        R(a + 1, b, 2, 1, "#4a2428");
        if (i % 3 === 0) R(a + 2, b + 2, 2, 1, "#ff5a1f");
      }
    } else if (z === 5) {
      for (let i = 0; i < 18; i++) {
        const a = 18 + ((i * 20) % (W - 36)),
          b = HY + 16 + ((i * 29) % (H - HY - 28));
        R(a, b, 8, 1, "rgba(79,227,255,0.28)");
        R(a + 3, b - 2, 1, 5, "rgba(255,107,214,0.35)");
      }
    } else {
      const T = NT[z - 6];
      for (let i = 0; i < 22; i++) {
        const a = 14 + ((i * 37) % (W - 28)),
          b = HY + 12 + ((i * 29) % (H - HY - 22));
        R(a, b, 3, 2, T.ac);
        R(a + 1, b - 3, 1, 3, T.ln);
      }
    }

    /* 3. Zone Props & Ambient Life */
    if (z === 0) {
      [
        [18, 78, "#ff8fab"],
        [350, 72, "#fff"],
        [44, 198, "#ffd166"],
        [332, 206, "#7eb6ff"],
        [28, 128, "#fff"],
        [362, 146, "#ffd166"],
        [192, 220, "#ff8fab"],
        [300, 96, "#7eb6ff"],
        [120, 210, "#ff8fab"],
      ].forEach(([a, b, c]) => {
        R(a, b, 4, 4, K);
        R(a + 1, b, 2, 4, c);
        R(a, b + 1, 4, 2, c);
        R(a + 1, b + 1, 2, 2, c === "#fff" ? "#ffd166" : "#fff");
      });
      /* Cottage on the left */
      shd(22, 78, 16, 5, 0.28);
      R(6, 52, 32, 18, "#e7d3a4");
      R(6, 66, 32, 4, "#d2b48a");
      R(4, 46, 36, 4, "#a33b32");
      R(8, 42, 28, 4, "#c45042");
      R(12, 38, 20, 4, "#d46552");
      R(28, 32, 5, 12, "#6b5344");
      R(30, 30, 3, 3, "#4a3a30");
      R(10, 56, 6, 5, "#7ec8e8");
      R(11, 57, 2, 2, "#fff");
      R(24, 56, 6, 5, "#ffe08a");
      R(16, 60, 6, 10, "#5b3a1e");
      R(18, 64, 1, 2, "#ffd166");
      for (let s = 0; s < 3; s++) {
        const age = (t / 360 + s * 0.8) % 2.6;
        R(
          29 + Math.sin(t / 500 + s) * 2,
          28 - age * 6,
          2 + (age | 0),
          2,
          `rgba(255,255,255,${0.55 - age * 0.16})`,
        );
      }
      /* Beehive and a bee */
      R(46, 58, 7, 6, "#e6b422");
      R(47, 59, 5, 2, "#5b3a1e");
      R(48, 64, 2, 4, "#6b4423");
      R(
        52 + Math.sin(t / 180) * 8,
        50 + Math.cos(t / 140) * 4,
        2,
        1,
        "#ffd166",
      );
      /* Split-rail fence, bottom left */
      for (let fy = 186; fy <= 226; fy += 12) {
        R(4, fy, 2, 8, "#6b4423");
        R(4, fy + 2, 24, 2, "#8b5a2b");
        R(4, fy + 5, 24, 1, "#c4a574");
      }
      R(26, 186, 2, 48, "#6b4423");
      /* Pond */
      x.save();
      x.fillStyle = "#2f8fb8";
      x.beginPath();
      x.ellipse(328, 214, 30, 12, 0, 0, Math.PI * 2);
      x.fill();
      x.fillStyle = "rgba(255,255,255,0.35)";
      x.beginPath();
      x.ellipse(322, 210, 12, 4, 0, 0, Math.PI * 2);
      x.fill();
      x.restore();
      R(312, 212, 7, 1, "rgba(255,255,255,0.45)");
      R(334, 218, 8, 1, "rgba(255,255,255,0.28)");
      R(338, 208, 6, 3, "#3d9a4a");
      R(340, 207, 2, 2, "#ff8fab");
      R(316, 220, 5, 2, "#2f7d3a");
      /* Butterflies */
      for (let i = 0; i < 5; i++) {
        const bx = (40 + i * 75 + Math.sin(t / 700 + i * 2) * 18) % W,
          by = 75 + i * 32 + Math.cos(t / 500 + i) * 8,
          wing = ((t / 120 + i) | 0) % 2;
        R(bx, by, wing ? 3 : 1, 2, i % 2 ? "#ffd166" : "#ff8fab");
      }
    } else if (z === 1) {
      [
        [14, 58],
        [366, 62],
        [362, 212],
        [18, 208],
        [192, 224],
      ].forEach(([a, b], i) => {
        shd(a, b + 12, 13, 5, 0.36);
        R(a - 2, b + 6, 6, 7, K);
        R(a - 1, b + 6, 4, 6, "#7a4a24");
        R(a - 8, b - 7, 18, 14, K);
        R(a - 7, b - 6, 16, 12, "#2f9a45");
        R(a - 5, b - 10, 12, 5, K);
        R(a - 4, b - 9, 10, 4, "#3fbf5a");
        R(a - 6, b - 4, 4, 3, "#58d672");
        if (i === 0 && ((t / 700) | 0) % 6 < 5) {
          R(a - 2, b - 4, 1, 1, "#ffe08a");
          R(a + 2, b - 4, 1, 1, "#ffe08a");
        }
      });
      /* Mushrooms */
      [
        [38, 148],
        [344, 122],
      ].forEach(([a, b]) => {
        R(a, b + 2, 4, 3, "#f4f1ea");
        R(a - 1, b, 6, 3, "#e63946");
        R(a, b, 1, 1, "#fff");
        R(a + 3, b + 1, 1, 1, "#fff");
      });
      /* Fallen log, rocks, and a campfire */
      shd(318, 204, 16, 4, 0.3);
      R(300, 196, 32, 6, "#5b3a1e");
      R(300, 196, 32, 2, "#7a5430");
      R(328, 194, 4, 8, "#4a3018");
      R(306, 198, 7, 2, "#3f9f4f");
      R(318, 197, 5, 2, "#2f7d3a");
      R(70, 118, 8, 5, "#6b655c");
      R(72, 117, 4, 2, "#8a8478");
      R(250, 96, 10, 4, "#5c564e");
      shd(36, 218, 14, 4, 0.35);
      R(26, 214, 18, 4, "#5b3a1e");
      R(28, 212, 14, 3, "#7a4a24");
      {
        const fl = ((t / 90) | 0) % 3;
        R(32, 206 - fl, 4, 6, "#ffd166");
        R(33, 204 - fl, 2, 4, "#fff6d0");
        R(30, 208, 3, 3, "#ff5a1f");
        R(36, 209, 2, 3, "#ff5a1f");
        R(22, 206, 26, 12, "rgba(255,140,40,0.14)");
      }
      /* Glowing Fireflies */
      for (let i = 0; i < 9; i++) {
        const fx = (25 + i * 42 + Math.sin(t / 800 + i) * 12) % W,
          fy = 65 + ((i * 29) % (H - 80)) + Math.cos(t / 600 + i) * 6;
        if (Math.sin(t / 300 + i * 2) > -0.2) {
          R(fx - 2, fy - 2, 6, 6, "rgba(214,255,184,0.2)");
          R(fx, fy, 2, 2, "#d6ffb8");
        }
      }
    } else if (z === 2) {
      [
        [18, 68],
        [360, 148],
        [352, 62],
        [34, 210],
      ].forEach(([a, b], i) => {
        if (i < 3) {
          shd(a, b + 13, 10, 4, 0.32);
          R(a - 4, b - 2, 10, 16, K);
          R(a - 2, b, 6, 14, "#3f9f4f");
          R(a - 5, b + 4, 4, 3, "#3f9f4f");
          R(a + 4, b + 6, 4, 3, "#3f9f4f");
          R(a, b + 1, 2, 11, "#6fd07a");
          R(a - 1, b - 2, 4, 2, "#ff6bd6");
        } else {
          R(a - 7, b - 1, 16, 8, K);
          R(a - 6, b, 14, 6, "#a08a6a");
          R(a - 4, b, 6, 2, "#c8b08a");
        }
      });
      /* Oasis and palms */
      x.save();
      x.fillStyle = "#2a9bb5";
      x.beginPath();
      x.ellipse(46, 168, 22, 8, 0, 0, Math.PI * 2);
      x.fill();
      x.fillStyle = "rgba(255,255,255,0.3)";
      x.beginPath();
      x.ellipse(42, 166, 8, 3, 0, 0, Math.PI * 2);
      x.fill();
      x.restore();
      [
        [30, 150],
        [54, 156],
      ].forEach(([a, b]) => {
        R(a, b, 3, 20, "#6b4423");
        R(a - 8, b, 8, 2, "#2f9a45");
        R(a + 3, b + 1, 8, 2, "#2f9a45");
        R(a - 5, b - 3, 6, 3, "#3fbf5a");
        R(a + 1, b - 2, 6, 2, "#3fbf5a");
        R(a - 1, b + 6, 2, 2, "#c47d34");
      });
      /* Sandstone arch */
      R(338, 86, 6, 26, "#e6c98a");
      R(360, 92, 6, 20, "#d4b072");
      R(336, 82, 32, 5, "#f3ddb0");
      R(344, 90, 10, 8, "#b8925a");
      /* Bones and a rolling tumbleweed */
      R(292, 222, 7, 5, "#f4efe4");
      R(293, 223, 1, 1, "#2a2018");
      R(296, 223, 1, 1, "#2a2018");
      R(286, 226, 4, 1, "#e6dcc8");
      R(300, 226, 4, 1, "#e6dcc8");
      {
        const tx = ((t / 22) % (W + 24)) - 12,
          ty = 204 + Math.sin(t / 180) * 2;
        R(tx, ty, 7, 5, "#c4a574");
        R(tx + 1, ty - 2, 4, 2, "#a08050");
        R(tx - 1, ty + 3, 4, 2, "#8b6914");
      }
    } else if (z === 3) {
      [
        [22, 62],
        [354, 198],
        [348, 68],
        [30, 206],
      ].forEach(([a, b], i) => {
        if (i % 2 === 0) {
          /* Snow-dusted pine */
          shd(a, b + 11, 11, 4, 0.3);
          R(a - 1, b + 6, 4, 6, "#5b3a1e");
          R(a - 7, b, 16, 7, "#2a6e6a");
          R(a - 5, b - 5, 12, 6, "#34857f");
          R(a - 3, b - 9, 8, 5, "#eaf6ff");
        } else {
          /* Snowdrift */
          R(a - 6, b - 1, 14, 9, K);
          R(a - 5, b, 12, 7, "#fff");
          R(a - 4, b + 5, 10, 2, "#bcd9ef");
        }
      });
      /* Cabin with a warm window */
      shd(24, 176, 16, 5, 0.28);
      R(8, 152, 30, 18, "#7a3e32");
      R(6, 146, 34, 6, "#f7fbff");
      R(10, 142, 26, 5, "#fff");
      R(30, 134, 5, 14, "#5b3a1e");
      R(14, 158, 7, 6, Math.sin(t / 280) > 0 ? "#ffe08a" : "#ffd166");
      R(22, 160, 6, 10, "#3a2418");
      for (let s = 0; s < 3; s++) {
        const age = (t / 340 + s) % 2.8;
        R(
          31 + Math.sin(t / 480 + s) * 2,
          130 - age * 5,
          2 + (age | 0),
          2,
          `rgba(230,236,244,${0.6 - age * 0.16})`,
        );
      }
      /* Snowman */
      shd(356, 186, 8, 3, 0.25);
      R(350, 174, 12, 8, "#fff");
      R(352, 166, 8, 8, "#fff");
      R(354, 168, 1, 1, "#2a2018");
      R(357, 168, 1, 1, "#2a2018");
      R(356, 170, 3, 1, "#ff5a1f");
      R(351, 176, 10, 2, "#c0392b");
      /* Ice shards */
      [
        [78, 210],
        [300, 206],
      ].forEach(([a, b]) => {
        R(a, b, 2, 10, "#e7f6ff");
        R(a - 3, b + 3, 2, 7, "#c5e4f8");
        R(a + 3, b + 4, 2, 6, "#fff");
      });
      for (let i = 0; i < 54; i++)
        R(
          (i * 31 + t / 35) % W,
          (i * 47 + t / 22) % H,
          i % 3 ? 1 : 2,
          i % 3 ? 1 : 2,
          "#fff",
        );
    } else if (z === 4) {
      /* Obsidian spires & floating embers */
      [
        [24, 64],
        [356, 70],
        [28, 204],
        [352, 208],
      ].forEach(([a, b]) => {
        shd(a, b + 10, 10, 4, 0.4);
        R(a - 5, b, 10, 10, K);
        R(a - 3, b - 6, 6, 15, "#2b1920");
        R(a - 1, b - 4, 2, 10, "#ff5a1f");
      });
      for (let i = 0; i < 24; i++) {
        const ex = (i * 43 + Math.sin(t / 500 + i) * 14) % W,
          ey = H - ((i * 29 + t / 24) % H);
        R(ex, ey, 2, 2, i % 2 ? "#ffd166" : "#ff5a1f");
      }
      /* Lava bubbles and obsidian lips */
      for (let i = 0; i < 7; i++) {
        const bx = (i * 52 + 24 + Math.sin(t / 280 + i) * 8) % W,
          by = 146 + (i % 4) * 18,
          bob = ((t / 110 + i) | 0) % 2;
        R(bx, by - bob, 4, 2, "#ffd166");
        R(bx + 1, by + 2, 2, 1, "#fff");
      }
      [
        [96, 138],
        [210, 158],
        [300, 146],
      ].forEach(([a, b]) => {
        R(a, b, 18, 5, "#241014");
        R(a + 2, b, 8, 2, "#4a2428");
        R(a + 8, b + 3, 4, 1, "#ff5a1f");
      });
    } else if (z === 5) {
      /* Neon Void Pillars & digital motes */
      [
        [24, 64],
        [356, 68],
        [26, 204],
        [356, 206],
      ].forEach(([a, b]) => {
        shd(a, b + 10, 10, 4, 0.45);
        R(a - 5, b - 6, 10, 16, K);
        R(a - 4, b - 5, 8, 14, "#1e2749");
        R(a - 1, b - 4, 2, 12, "#4fe3ff");
      });
      for (let i = 0; i < 24; i++) {
        const cx = (i * 53 + t / 30) % W,
          cy = HY + ((i * 37) % (H - HY));
        R(cx, cy, 2, 1, i % 2 ? "#4fe3ff" : "#ff6bd6");
      }
      /* Neon gate and floor pads */
      R(156, 56, 4, 30, "#12182f");
      R(220, 56, 4, 30, "#12182f");
      R(156, 52, 68, 4, "#4fe3ff");
      R(160, 56, 60, 2, "rgba(79,227,255,0.4)");
      R(186, 48, 8, 4, "#ff6bd6");
      for (let i = 0; i < 4; i++) {
        const on = ((t / 240 + i) | 0) % 3 === 0,
          px = 78 + i * 62;
        R(
          px,
          176,
          16,
          8,
          on ? "rgba(255,107,214,0.45)" : "rgba(79,227,255,0.18)",
        );
        R(px + 2, 178, 12, 2, on ? "#ff6bd6" : "#4fe3ff");
        R(px + 6, 174, 4, 2, on ? "#fff" : "#9af6ff");
      }
    } else {
      const T = NT[z - 6];
      [
        [24, 64],
        [356, 68],
        [26, 204],
        [356, 206],
        [190, 66],
      ].forEach(([a, b], i) => {
        shd(a, b + 10, 10, 4, 0.45);
        if (z === 6) {
          R(a - 4, b - 12, 8, 22, K);
          R(a - 3, b - 11, 6, 20, T.ln);
          R(a - 1, b - 11, 2, 16, "#fff");
          R(a - 8, b - 2, 4, 12, K);
          R(a - 7, b - 1, 2, 10, T.ac);
        } else if (z === 7) {
          R(a - 4, b - 2, 8, 12, K);
          R(a - 3, b - 1, 6, 10, i % 2 ? "#ff8fab" : "#ff7847");
          R(a - 7, b - 8, 3, 8, "#ff8fab");
          R(a + 4, b - 10, 3, 10, "#ff8fab");
        } else if (z === 8) {
          R(a - 5, b - 9, 10, 19, K);
          R(a - 4, b - 8, 8, 17, "#fff");
          R(a - 4, b - 8, 8, 2, T.ln);
          R(a - 6, b - 10, 12, 2, T.ln);
        } else {
          R(a - 5, b - 5, 10, 10, K);
          R(a - 4, b - 4, 8, 8, i % 2 ? T.ln : T.ac);
          R(a - 2, b - 3, 3, 3, "#fff");
          R(a - 8, b - 1, 16, 2, "rgba(255,255,255,0.5)");
        }
      });
      for (let i = 0; i < 24; i++) {
        const dy = z === 7 ? -t / 40 : 0,
          cx = (((i * 53 + t / 30) % W) + W) % W,
          cy = HY + ((((i * 37 + dy) % (H - HY)) + (H - HY)) % (H - HY));
        R(cx, cy, z === 7 ? 2 : 2, z === 7 ? 2 : 1, i % 2 ? T.ac : T.ln);
      }
    }
    /* Ambient drifting pollen / dust / spores across all biomes */
    if (z < 3 && QP[Q].amb) {
      const mc = [
        "rgba(255,245,180,0.45)",
        "rgba(180,255,200,0.38)",
        "rgba(255,220,150,0.35)",
      ][z];
      for (let i = 0; i < 16; i++) {
        const mx = (i * 47 + t / (55 + (i % 3) * 18)) % W,
          my =
            HY + 12 + ((i * 31 + Math.sin(t / 700 + i) * 14) % (H - HY - 16));
        R(mx, my, 1, 1, mc);
      }
    }

    /* 4. Depth-sorted Zombies/Monsters & Equipped Pets */
    const actors = [];
    br.forEach((b) => actors.push({ k: 0, y: b.y, o: b }));
    G.eq.forEach((id, i) => {
      const p = byId(id),
        r = rt[id];
      if (p && r) actors.push({ k: 1, y: r.y, o: p, r, i });
    });
    actors.sort((a, b) => a.y - b.y);

    actors.forEach((it) => {
      if (it.k === 0) {
        const b = it.o,
          shamble = Math.sin(t / 240 + b.x) * 1.1,
          X = b.x + (b.sh > 0 ? (Math.random() < 0.5 ? -2 : 2) : 0),
          Y = b.y + Math.abs(Math.sin(t / 260 + b.x)) * -1.4;
        shd(X, b.y + 7, b.t === 2 ? 14 : 11, 4.5, 0.42);
        if (b.fl > 0) {
          R(X - 8, Y - 11, 16, 17, "#fff");
        } else if (b.t === 0) {
          /* Shambling Zombie with rim highlight & stitches */
          R(X - 7, Y - 11, 14, 18, K);
          /* Head */
          R(X - 6, Y - 10, 12, 8, "#6ab04c");
          R(X - 5, Y - 10, 10, 2, "#9be378");
          R(X - 6, Y - 4, 12, 2, "#4f8c36");
          /* Glowing eyes, scar & mouth */
          R(X - 4, Y - 7, 2, 2, "#ff4d6d");
          R(X + 2, Y - 7, 2, 2, "#ff4d6d");
          R(X - 4, Y - 7, 1, 1, "#fff");
          R(X + 2, Y - 7, 1, 1, "#fff");
          R(X - 3, Y - 4, 6, 1, "#2c4a21");
          /* Outstretched zombie arms & tattered shirt */
          R(X - 8, Y - 2 + shamble * 0.5, 3, 3, "#6ab04c");
          R(X + 5, Y - 2 - shamble * 0.5, 3, 3, "#6ab04c");
          R(X - 5, Y - 2, 10, 6, "#4a5a6a");
          R(X - 3, Y - 1, 4, 3, "#364350");
          R(X + 1, Y + 1, 2, 2, "#2b3540");
          /* Legs */
          R(X - 4, Y + 4, 3, 3, "#2b3540");
          R(X + 1, Y + 4, 3, 3, "#2b3540");
        } else if (b.t === 1) {
          /* Horned Orc / Brute Monster */
          R(X - 10, b.y + 4, 20, 6, "rgba(181,76,255,0.16)");
          R(X - 9, Y - 12, 18, 19, K);
          /* Horns with highlight */
          R(X - 8, Y - 14, 3, 4, "#e6d8b5");
          R(X + 5, Y - 14, 3, 4, "#e6d8b5");
          R(X - 8, Y - 14, 1, 2, "#fff");
          R(X + 5, Y - 14, 1, 2, "#fff");
          /* Head & brow */
          R(X - 7, Y - 11, 14, 9, "#7d5ba6");
          R(X - 6, Y - 11, 12, 2, "#b18fe0");
          R(X - 7, Y - 4, 14, 2, "#5b3e82");
          /* Eyes & tusks */
          R(X - 5, Y - 7, 3, 2, "#ffd166");
          R(X + 2, Y - 7, 3, 2, "#ffd166");
          R(X - 4, Y - 7, 1, 1, "#fff");
          R(X + 3, Y - 7, 1, 1, "#fff");
          R(X - 4, Y - 4, 2, 2, "#fff");
          R(X + 2, Y - 4, 2, 2, "#fff");
          /* Armored torso & shoulder plates */
          R(X - 8, Y - 2, 16, 7, "#4b3869");
          R(X - 8, Y - 2, 3, 3, "#8b9bb4");
          R(X + 5, Y - 2, 3, 3, "#8b9bb4");
          R(X - 6, Y - 1, 12, 4, "#634b8a");
          R(X - 3, Y - 1, 6, 3, "#8b9bb4");
          /* Feet */
          R(X - 6, Y + 5, 4, 2, "#2f2242");
          R(X + 2, Y + 5, 4, 2, "#2f2242");
        } else {
          /* Boss Demon Monster */
          const pulse = Math.sin(t / 220 + b.x) > 0 ? 1 : 0;
          R(X - 13, b.y + 3, 26, 7, "rgba(255,77,109,0.24)");
          R(X - 10, b.y + 4, 20, 5, "rgba(255,209,102,0.16)");
          R(X - 11, Y - 6, 22, 14, "rgba(255,77,109,.18)");
          /* Wings */
          R(X - 12, Y - 8 + shamble * 0.6, 4, 8, K);
          R(X + 8, Y - 8 + shamble * 0.6, 4, 8, K);
          R(X - 11, Y - 7 + shamble * 0.6, 3, 6, "#8a1c33");
          R(X + 8, Y - 7 + shamble * 0.6, 3, 6, "#8a1c33");
          /* Body outline */
          R(X - 9, Y - 14, 18, 21, K);
          /* Crown / Horns */
          R(X - 8, Y - 17, 3, 5, "#ffd166");
          R(X + 5, Y - 17, 3, 5, "#ffd166");
          R(X - 2, Y - 16, 4, 3, "#ff4d6d");
          /* Face */
          R(X - 7, Y - 13, 14, 10, "#c92a49");
          R(X - 6, Y - 12, 12, 2, "#e84a68");
          /* Glowing eyes */
          R(X - 5, Y - 9, 3, 2, pulse ? "#4fe3ff" : "#fff");
          R(X + 2, Y - 9, 3, 2, pulse ? "#4fe3ff" : "#fff");
          R(X - 3, Y - 5, 6, 2, "#400");
          /* Torso & claws */
          R(X - 8, Y - 3, 16, 8, "#70162b");
          R(X - 5, Y - 2, 10, 5, "#9c1f3c");
          R(X - 6, Y + 5, 4, 2, "#400b17");
          R(X + 2, Y + 5, 4, 2, "#400b17");
        }
        if (b.hp < b.mx) {
          R(X - 11, Y - 19, 22, 6, K);
          R(X - 10, Y - 18, 20, 4, "#2a0812");
          const bw = Math.max(1, (20 * b.hp) / b.mx);
          R(X - 10, Y - 18, bw, 4, b.hp / b.mx > 0.4 ? "#5dff7a" : "#ff4d6d");
          R(X - 10, Y - 18, bw, 1, "rgba(255,255,255,0.45)");
        }
      } else {
        const p = it.o,
          r = it.r,
          i = it.i,
          by = Math.abs(Math.sin(t / 170 + i * 2)) * -2.5;
        /* Ground shadow shrinks slightly when pet hops; Epic/Leg get soft aura */
        const sw = Math.max(8, Math.round(14 + by));
        if (p.r > 1) {
          R(
            r.x - 10,
            r.y + 3,
            20,
            5,
            p.r >= 5
              ? "rgba(79,227,255,0.3)"
              : p.r === 4
                ? "rgba(255,77,109,0.28)"
                : p.r === 3
                  ? "rgba(255,180,0,0.22)"
                  : "rgba(181,76,255,0.22)",
          );
        }
        shd(r.x, r.y + 5, sw * 0.65 * PET_SCALE, 3.5 * PET_SCALE, 0.5);
        if (Math.abs(r.lx) > 1.5) {
          R(
            r.x - 4 + r.lx * 0.35,
            r.y - 6 + by + r.ly * 0.35,
            8,
            8,
            "rgba(255,255,255,0.18)",
          );
        }
        /* Pets are drawn bigger, with a rarity-coloured glow + ring so they stand out */
        x.save();
        x.globalAlpha = 0.6 + 0.25 * Math.sin(t / 200 + i);
        x.strokeStyle = RC[p.r];
        x.lineWidth = 2;
        x.beginPath();
        x.ellipse(
          Math.round(r.x),
          Math.round(r.y + 6),
          17,
          6,
          0,
          0,
          Math.PI * 2,
        );
        x.stroke();
        x.restore();
        {
          const ox = Math.round(r.x - 8 + r.lx),
            oy = Math.round(r.y - 12 + by + r.ly),
            pv = r.y + 4;
          x.drawImage(
            petSprite(p.s, p.r, r.dir || 1, Math.floor(t / 110) % 8),
            r.x + (ox - 8 - r.x) * PET_SCALE,
            pv + (oy - 8 - pv) * PET_SCALE,
            32 * PET_SCALE,
            32 * PET_SCALE,
          );
        }
        if (p.r > 1)
          for (let k = 0; k < (p.r >= 4 ? 4 : 3); k++) {
            const a = t / 280 + k * (p.r >= 4 ? 1.57 : 2.1) + i;
            R(
              r.x + Math.cos(a) * 12 * PET_SCALE,
              r.y - 5 + Math.sin(a) * 9 * PET_SCALE,
              2,
              2,
              p.r >= 3
                ? `hsl(${(t / (p.r >= 5 ? 3 : 6) + k * 90) % 360},100%,65%)`
                : RC[p.r],
            );
          }
      }
    });

    /* 5. Glowing Attack Slashes, Shockwave Rings, Particles & Vignette */
    slashes.forEach((s) => {
      x.save();
      x.globalAlpha = Math.min(1, s.l * 7);
      x.strokeStyle = s.c;
      x.lineWidth = 4;
      x.beginPath();
      x.moveTo(Math.round(s.x1), Math.round(s.y1));
      x.lineTo(Math.round(s.x2), Math.round(s.y2));
      x.stroke();
      x.strokeStyle = "#fff";
      x.lineWidth = 1.5;
      x.stroke();
      x.restore();
    });
    rings.forEach((q) => {
      const p = 1 - q.l / q.ml,
        rad = q.r + (q.mr - q.r) * p;
      x.strokeStyle = q.c;
      x.globalAlpha = Math.max(0, q.l / q.ml);
      x.lineWidth = 1.5;
      x.strokeRect(
        Math.round(q.x - rad),
        Math.round(q.y - rad * 0.7),
        Math.round(rad * 2),
        Math.round(rad * 1.4),
      );
      x.globalAlpha = 1;
    });
    parts.forEach((p) => {
      const sz = p.l > 0.35 ? p.s || 2 : 1;
      R(p.x - 1, p.y - 1, sz + 2, sz + 2, "rgba(255,255,255,0.16)");
      R(p.x, p.y, sz, sz, p.c);
    });
    /* Subtle Atmospheric Vignette */
    /* Soft bloom (ULTRA only; blurred copy refreshed every 2nd frame) */
    atmos(t, G.zone);
    if (QP[Q].bloom) {
      if (frameN % QP[Q].bloom === 0) {
        bloomX.clearRect(0, 0, bloomCv.width, bloomCv.height);
        bloomX.drawImage(cv, 0, 0, bloomCv.width, bloomCv.height);
      }
      x.save();
      x.globalCompositeOperation = "screen";
      x.globalAlpha = 0.16;
      x.imageSmoothingEnabled = true;
      x.drawImage(bloomCv, 0, 0, W, H);
      x.restore();
    }
    if (QP[Q].vig) {
      x.save();
      x.imageSmoothingEnabled = true;
      x.drawImage(vigTex(), 0, 0, W, H);
      x.restore();
    }
  }
  let last = 0;
  let ema = 16.7 /* smoothed frame interval, ms */,
    cost = 6 /* smoothed CPU time of update+draw per frame, ms */,
    gvn = -150,
    qBest = 0 /* best level auto mode may use (lowered if a step up proves unstable) */,
    lastDrop = -1e9,
    lastRaise = -1e9,
    fpsT = -1 /* start of the current FPS window */,
    fpsN = 0; /* frames in the current window */
  /* Apply the current Q: remember it for next visit and resize the canvas */
  function applyQ() {
    try {
      localStorage.setItem("ppq", Q);
    } catch (e) {}
    resizeWorld();
    ema = 16.7;
    cost = 6;
    gvn = -60;
  }
  function loop(t) {
    const raw = t - last,
      dt = Math.min(0.05, raw / 1000);
    last = t;
    /* FPS counter: real frames per second, measured over ~0.5 s windows */
    if (fpsT < 0 || t - fpsT > 2000) {
      fpsT = t;
      fpsN = 0;
    } else {
      fpsN++;
      const el = t - fpsT;
      if (el >= 500) {
        const f = Math.round((fpsN * 1000) / el);
        fpsN = 0;
        fpsT = t;
        if (G.fps) {
          fpsEl.textContent = f + " FPS";
          fpsEl.dataset.l = f >= 55 ? "g" : f >= 30 ? "y" : "r";
        }
      }
    }
    if (raw < 250) {
      ema += (raw - ema) * 0.08;
      if (G.ql < 0 && ++gvn >= 90) {
        gvn = 0;
        const now = performance.now();
        if (ema > 24 && Q < 3) {
          /* too slow (below ~42 FPS): step down; if we just stepped up, that level is not sustainable */
          if (now - lastRaise < 30000) qBest = Q + 1;
          Q++;
          lastDrop = now;
          applyQ();
        } else if (
          Q > qBest &&
          cost < 5 &&
          ema < 18.5 &&
          now - lastDrop > 20000 &&
          now - lastRaise > 20000
        ) {
          /* smooth 60 FPS with plenty of headroom: try the next level up */
          Q--;
          lastRaise = now;
          applyQ();
        }
      }
    }
    const w0 = performance.now();
    update(dt);
    frameN++;
    if (
      !(document.documentElement.classList.contains("pn-open") && frameN & 1)
    ) {
      draw(t);
      cost += (performance.now() - w0 - cost) * 0.05;
    }
    requestAnimationFrame(loop);
  }

  /* UI */
  let tab = "eggs",
    sel = null,
    rs = 0;
  const panel = $("#panel"),
    ov = $("#ov");
  const idle = () =>
    (G.eq.reduce((s, id) => s + (byId(id) ? P(byId(id)) : 0), 0) *
      spdM() *
      (1 + (critM() - 1) * critC()) *
      1.19 *
      cm() *
      0.41 *
      ZV[G.zone]) /
    ZH[G.zone];
  function goal() {
    const e = G.uz.lastIndexOf(1),
      c = [
        ["Hatch " + EN[e], EP[e]],
        ["Coin Bonus", ucost("coin")],
      ],
      z = G.uz.indexOf(0);
    if (z > 0) c.push(["Unlock " + ZN[z], ZC[z]]);
    const f = c.filter((a) => a[1] > G.coins).sort((a, b) => a[1] - b[1])[0];
    return (
      (f
        ? `NEXT: ${f[0]} $${fmt(f[1])}<div style="height:6px;background:#0c0c1a;margin-top:4px"><div style="height:100%;width:${Math.min(100, (G.coins / f[1]) * 100)}%;background:#ffd166"></div></div>`
        : "SPEND YOUR COINS!") +
      `<small style="display:block;opacity:.7;font-size:7px;margin-top:3px">PETS AUTO-FARM ~$${fmt(idle())}/s</small>`
    );
  }
  function upd() {
    $("#coins").textContent = fmt(G.coins);
    $("#zn").textContent = ZN[G.zone].toUpperCase();
    $("#sl").textContent = "PETS " + G.eq.length + "/" + slots();
    panel
      .querySelectorAll("[data-cost]")
      .forEach((b) => (b.disabled = G.coins < +b.dataset.cost));
    panel.querySelectorAll(".wprog[data-cost]").forEach((el) => {
      const c = +el.dataset.cost;
      el.querySelector(".pips > div").style.width =
        Math.min(100, (G.coins / c) * 100) + "%";
      el.querySelector("small").textContent = `$${fmt(G.coins)} / $${fmt(c)}`;
    });
    $("#gl").innerHTML = goal();
    const bt = document.querySelector('.tabs [data-tab="book"]'),
      rd = bkReady();
    if (bt) {
      bt.textContent = rd ? "BOOK !" : "BOOK";
      bt.classList.toggle("bk-ready", rd > 0);
    }
  }
  function updPets() {
    panel.querySelectorAll(".pc[data-v]").forEach((el) => {
      const p = byId(+el.dataset.v);
      if (!p) return;
      el.classList.toggle("eq", G.eq.includes(p.id));
      const lvEl = el.querySelector(".plv");
      if (lvEl) lvEl.textContent = `Lv${p.lv || 1} | ${fmtD(P(p))}`;
    });
    const row = panel.querySelector(".row[data-sel]");
    if (row) {
      const p = byId(+row.dataset.sel);
      if (p) {
        const need = xpNeed(p.lv || 1),
          pct = Math.min(100, ((p.xp || 0) / need) * 100);
        const slv = row.querySelector(".slv"),
          sstat = row.querySelector(".sstat"),
          bar = row.querySelector(".xpbar > div"),
          eqb = row.querySelector('button[data-a="eq"]');
        if (slv) slv.textContent = `Lv${p.lv || 1}`;
        if (sstat)
          sstat.textContent = `XP ${p.xp || 0}/${need} | DMG ${fmtD(P(p))} | Sell $${fmt(sellVal(p))}`;
        if (bar) bar.style.width = `${pct}%`;
        if (eqb) eqb.textContent = G.eq.includes(p.id) ? "UNEQUIP" : "EQUIP";
      }
    }
    upd();
  }
  /* World upgrades: each one appears in the UPGRADE tab once its world is unlocked.
     [world, key, name, icon, max level, cost growth, description(lv)] */
  const UPW = [
    [
      1,
      "cp",
      "Crit Power",
      "&#128293;",
      20,
      1.5,
      () => `Crits hit harder (x${critM().toFixed(1)} damage)`,
    ],
    [
      2,
      "disc",
      "Egg Discount",
      "&#127991;",
      15,
      1.55,
      (l) => `-2% egg prices (-${2 * l}%)`,
    ],
    [
      3,
      "sell",
      "Sell Value",
      "&#128178;",
      20,
      1.5,
      (l) => `+10% pet sell price (+${10 * l}%)`,
    ],
    [
      4,
      "dmg",
      "Pet Power",
      "&#128170;",
      25,
      1.5,
      (l) => `+12% pet damage (x${dmgM().toFixed(2)})`,
    ],
    [
      5,
      "dbl",
      "Double Coins",
      "&#127922;",
      25,
      1.45,
      (l) => `+2% chance for x2 coins (${2 * l}%)`,
    ],
    [
      6,
      "prism",
      "Prism Focus",
      "&#128142;",
      20,
      1.55,
      (l) => `+1.5% crit chance (+${(1.5 * l).toFixed(1)}%)`,
    ],
    [
      7,
      "dive",
      "Deep Dive",
      "&#127754;",
      15,
      1.6,
      (l) => `+6% pet speed (+${6 * l}%)`,
    ],
    [
      8,
      "sky",
      "Sky Wisdom",
      "&#9729;",
      20,
      1.5,
      (l) => `+20% pet EXP (+${20 * l}%)`,
    ],
    [
      9,
      "cosmic",
      "Cosmic Fortune",
      "&#127756;",
      20,
      1.55,
      (l) => `+10% coins (+${10 * l}%)`,
    ],
  ];
  const ucost0 = (k) =>
    Math.floor(
      [
        30 * Math.pow(1.47, G.up.coin),
        400 * Math.pow(3.5, G.up.slots),
        300 * Math.pow(1.62, G.up.luck),
        250 * Math.pow(1.65, G.up.crit),
        400 * Math.pow(1.75, G.up.spd),
        180 * Math.pow(1.55, G.up.xp),
      ][["coin", "slots", "luck", "crit", "spd", "xp"].indexOf(k)],
    );
  const ucost = (k) => {
    const w = UPW.find((u) => u[1] === k);
    return w
      ? Math.floor(ZC[w[0]] * 0.08 * Math.pow(w[5], G.up[k]))
      : ucost0(k);
  };
  const sellable = () => {
    const un = G.pets.filter((p) => !G.eq.includes(p.id));
    return G.eq.length ? un : un.slice(1);
  };
  const fuseNeed = (r) => 3 + r;
  const isEq = (q) => G.eq.includes(q.id),
    lvOf = (q) => q.lv || 1,
    byHi = (a, b) => lvOf(b) - lvOf(a) || a.id - b.id,
    byLo = (a, b) => lvOf(a) - lvOf(b) || a.id - b.id;
  const dmgAt = (s, r, lv) =>
    EB[zoneOf(s)] * RM[r] * (1 + 0.2 * (lv - 1)) * dmgM();
  /* ===== Click-to-fuse (Pet Simulator X style) ===== */
  let fsel = [];
  const fuseInfo = () => {
    fsel = fsel.filter((id) => byId(id));
    const ps = fsel.map(byId);
    if (!ps.length) return null;
    const p0 = ps[0],
      need = fuseNeed(p0.r),
      lv = Math.max(...ps.map(lvOf)),
      s2 = EPET[zoneOf(p0.s)][p0.r + 1];
    return { p0, need, n: ps.length, lv, s2, ok: ps.length === need };
  };
  function fuseToggle(p) {
    if (p.r >= 5) {
      ft("SECRET CAN'T FUSE", W / 2, H / 2, "#ff9a9a");
      return;
    }
    const first = fsel.length ? byId(fsel[0]) : null;
    if (!first || first.s !== p.s) {
      fsel = [p.id];
      return;
    }
    if (fsel.includes(p.id)) fsel = fsel.filter((i) => i !== p.id);
    else if (fsel.length < fuseNeed(p.r)) fsel.push(p.id);
  }
  function fuseAuto() {
    fsel = fsel.filter((id) => byId(id));
    const cnt = {};
    G.pets.forEach((p) => {
      if (p.r < 5) cnt[p.s] = (cnt[p.s] || 0) + 1;
    });
    let s = fsel.length ? byId(fsel[0]).s : null;
    if (s === null || cnt[s] < fuseNeed(byId(fsel[0]).r)) {
      const c = G.pets
        .filter((p) => p.r < 5 && cnt[p.s] >= fuseNeed(p.r))
        .sort((a, b) => b.r - a.r || P(b) - P(a))[0];
      if (!c) return false;
      s = c.s;
    }
    const arr = G.pets.filter((p) => p.s === s),
      need = fuseNeed(arr[0].r),
      base = arr.slice().sort((a, b) => isEq(b) - isEq(a) || byHi(a, b))[0],
      rest = arr
        .filter((p) => p !== base)
        .sort((a, b) => isEq(a) - isEq(b) || byLo(a, b))
        .slice(0, need - 1);
    fsel = [base.id, ...rest.map((p) => p.id)];
    return true;
  }
  function fuseGo() {
    const f = fuseInfo();
    if (!f || !f.ok) return null;
    const ps = fsel.map(byId),
      base = ps.slice().sort((a, b) => isEq(b) - isEq(a) || byHi(a, b))[0];
    base.lv = f.lv;
    rm(ps.filter((q) => q !== base).map((q) => q.id));
    base.r++;
    base.s = f.s2;
    if (dexAdd(base.s)) NEWP.add(base);
    rarAdd(base);
    fsel = [];
    return base;
  }
  /* ===== Fuse ALL: cascades (e.g. 12 Common -> 4 Rare -> 1 Epic) up to the chosen max rarity ===== */
  function planFuseAll() {
    const sim = G.pets.map((p) => ({
        id: p.id,
        s: p.s,
        r: p.r,
        lv: lvOf(p),
        eq: isEq(p),
      })),
      ops = [];
    let ch = true;
    while (ch) {
      ch = false;
      const groups = {};
      sim.forEach((p) => {
        if (p.r < 5 && p.r + 1 <= G.fm)
          (groups[p.s] = groups[p.s] || []).push(p);
      });
      Object.keys(groups)
        .map(Number)
        .sort((a, b) => a - b)
        .forEach((k) => {
          const g = groups[k],
            need = fuseNeed(g[0].r);
          while (g.length >= need) {
            g.sort((a, b) => b.eq - a.eq || b.lv - a.lv || a.id - b.id);
            const base = g[0],
              pool = g
                .slice(1)
                .filter((p) => !G.fp || !p.eq)
                .sort((a, b) => a.eq - b.eq || a.lv - b.lv || a.id - b.id);
            if (pool.length < need - 1) break;
            const used = pool.slice(0, need - 1);
            base.lv = Math.max(base.lv, ...used.map((p) => p.lv));
            ops.push({
              base: base.id,
              used: used.map((p) => p.id),
              lv: base.lv,
            });
            used.forEach((u) => {
              sim.splice(sim.indexOf(u), 1);
              g.splice(g.indexOf(u), 1);
            });
            g.shift();
            base.r++;
            base.s = EPET[zoneOf(base.s)][base.r];
            ch = true;
          }
        });
    }
    return ops;
  }
  function fuseAll() {
    const ops = planFuseAll();
    if (!ops.length) return null;
    const made = {};
    ops.forEach((o) => {
      const b = byId(o.base);
      rm(o.used);
      b.lv = o.lv;
      b.r++;
      b.s = EPET[zoneOf(b.s)][b.r];
      if (dexAdd(b.s)) NEWP.add(b);
      rarAdd(b);
      made[o.base] = (made[o.base] || 0) + 1;
    });
    fsel = [];
    const list = Object.keys(made)
        .map((i) => byId(+i))
        .filter(Boolean)
        .sort((a, b) => b.r - a.r || P(b) - P(a)),
      best = list[0];
    return {
      best,
      list,
      n: ops.length,
      oldR: Math.max(0, best.r - made[best.id]),
    };
  }
  /* ===== World travel animation ===== */
  let trav = 0;
  const TCOL = [
    ["#5cb4ff", "#9be86b"],
    ["#1f2a4d", "#3fbf5a"],
    ["#e87a43", "#ffd773"],
    ["#1e3a6e", "#eaf6ff"],
    ["#7a1a18", "#ff7a1f"],
    ["#212b63", "#ff6bd6"],
    ...NT.map((T) => [T.s[0] === "#7fc4ff" ? "#4a9de6" : T.s[1], T.ln]),
  ];
  function travelFx(i) {
    trav = 1;
    const calm = rmq.matches,
      el = document.createElement("div");
    el.id = "wt";
    el.className = calm ? "calm" : "";
    el.style.setProperty("--c1", TCOL[i][0]);
    el.style.setProperty("--c2", TCOL[i][1]);
    el.innerHTML =
      '<div class="wt-ring"></div><div class="wt-ring r2"></div>' +
      `<div class="wt-txt"><small>TRAVELING TO</small><b>${ZN[i].toUpperCase()}</b><small>WORLD ${i + 1}</small></div>`;
    document.body.appendChild(el);
    tone(220, 880, 0.55, "triangle", 0.05);
    tone(330, 1320, 0.55, "sine", 0.03, 0.05);
    setTimeout(
      () => {
        G.zone = i;
        br = [];
        closePanel();
        save();
        render();
        beep(988, 0.12, "square", 0.03);
        setTimeout(() => beep(1318, 0.18, "square", 0.03), 110);
        cv.classList.remove("arr");
        void cv.offsetWidth;
        if (!calm) cv.classList.add("arr");
      },
      calm ? 120 : 520,
    );
    setTimeout(
      () => {
        el.remove();
        trav = 0;
      },
      calm ? 450 : 1550,
    );
  }
  /* ===== Pixel-art scenes for the Worlds tab ===== */
  function worldArt(g, z) {
    const Wd = 256,
      Hd = 128,
      HZ = 62;
    let sd = z * 977 + 13;
    const rnd = () => {
        sd = (sd * 1664525 + 1013904223) >>> 0;
        return sd / 4294967296;
      },
      R = (x, y, w, h, c) => {
        g.fillStyle = c;
        g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
      },
      hx = (c) => {
        const n = parseInt(c.slice(1), 16);
        return [n >> 16, (n >> 8) & 255, n & 255];
      },
      lp = (a, b, t) => {
        const A = hx(a),
          B = hx(b);
        return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(",")})`;
      },
      band = (y0, y1, c1, c2, st = 2) => {
        for (let y = y0; y < y1; y += st)
          R(0, y, Wd, st, lp(c1, c2, (y - y0) / Math.max(1, y1 - y0)));
      },
      disc = (cx, cy, r, c) => {
        for (let dy = -r; dy <= r; dy++) {
          const w = Math.floor(Math.sqrt(r * r - dy * dy));
          R(cx - w, cy + dy, w * 2 + 1, 1, c);
        }
      },
      glow = (cx, cy, r, rgb, a) => {
        const gr = g.createRadialGradient(cx, cy, 1, cx, cy, r);
        gr.addColorStop(0, `rgba(${rgb},${a})`);
        gr.addColorStop(1, `rgba(${rgb},0)`);
        g.fillStyle = gr;
        g.fillRect(cx - r, cy - r, r * 2, r * 2);
      },
      ridge = (h0, a, f, ph, c) => {
        for (let x = 0; x < Wd; x += 2) {
          const h =
            h0 +
            Math.sin(x * f + ph) * a +
            Math.sin(x * f * 2.3 + ph * 1.7) * a * 0.4;
          R(x, HZ - h, 2, h + 1, c);
        }
      },
      tri = (cx, base, h, cl, cd, cap) => {
        for (let r = 0; r < h; r++) {
          const y = base - h + r,
            w = Math.round((r / h) * (h * 0.9));
          R(cx - w, y, w, 1, cap && r < h * 0.28 ? "#fff" : cl);
          R(cx, y, w, 1, cap && r < h * 0.28 ? "#d7ebfa" : cd);
        }
      },
      pine = (x, base, h, c1, c2, snow) => {
        R(x - 1, base - 3, 3, 4, "#4a2e18");
        for (let k = 0; k < 3; k++) {
          const y0 = base - h + k * (h / 3.4),
            hh = h / 2.2;
          for (let r = 0; r < hh; r++) {
            const w = Math.round(((r + 2) / hh) * (h * 0.32 + k * 1.5));
            R(x - w, y0 + r, w, 1, c1);
            R(x, y0 + r, w, 1, c2);
            if (snow && r < 3) R(x - w + 1, y0 + r, w * 2 - 2, 1, "#fff");
          }
        }
      },
      cloud = (x, y, w) => {
        R(x, y + 3, w, 3, "rgba(205,230,255,.9)");
        R(x + 3, y + 1, w - 6, 3, "#fff");
        R(x + 7, y - 1, w - 14, 3, "#fff");
      },
      stars = (n, maxY, cols) => {
        for (let i = 0; i < n; i++)
          R(
            rnd() * Wd,
            rnd() * maxY,
            1,
            1,
            cols[Math.floor(rnd() * cols.length)],
          );
      };
    g.clearRect(0, 0, Wd, Hd);
    const SK = [
        ["#3f9bff", "#dff6ff"],
        ["#080b20", "#3a5578"],
        ["#9c2f45", "#ffd070"],
        ["#040716", "#27478a"],
        ["#16040a", "#c23a1c"],
        ["#04040f", "#322a86"],
        ...NT.map((T) => T.s),
      ][z],
      GR = [
        ["#68c860", "#2d7a2d"],
        ["#2f7d3a", "#0f2618"],
        ["#f0cd8a", "#b0803f"],
        ["#fbfeff", "#a9c9e6"],
        ["#44141c", "#100507"],
        ["#141a45", "#07071c"],
        ...NT.map((T) => T.g),
      ][z];
    band(0, HZ, SK[0], SK[1]);
    band(HZ, Hd, GR[0], GR[1]);

    if (z === 0) {
      glow(196, 20, 46, "255,240,170", 0.55);
      disc(196, 20, 11, "#ffe066");
      disc(196, 20, 8, "#fff8cc");
      cloud(20, 14, 34);
      cloud(104, 24, 28);
      cloud(150, 8, 36);
      ridge(20, 6, 0.03, 1, "#86d681");
      ridge(13, 5, 0.05, 0, "#55b95a");
      ridge(6, 3, 0.07, 2, "#389040");
      /* windmill */
      R(46, HZ - 30, 9, 30, "#b08968");
      R(47, HZ - 29, 7, 28, "#f4e6c8");
      R(49, HZ - 18, 3, 4, "#5b3a1e");
      for (let k = 1; k < 12; k++) {
        R(50 + k, HZ - 34 - k, 2, 2, "#fffaf0");
        R(50 - k, HZ - 34 + k, 2, 2, "#fffaf0");
        R(50 + k, HZ - 34 + k, 2, 2, "#e7dcc8");
        R(50 - k, HZ - 34 - k, 2, 2, "#e7dcc8");
      }
      R(49, HZ - 36, 4, 4, "#5b3a1e");
      /* path */
      for (let x = 0; x < Wd; x += 2)
        R(x, 98 + Math.sin(x * 0.04) * 7, 2, 12, "rgba(200,160,100,.5)");
      /* flowers + grass */
      for (let i = 0; i < 90; i++) {
        const x = rnd() * Wd,
          y = HZ + 6 + rnd() * (Hd - HZ - 8);
        R(x, y, 1, 3, rnd() > 0.5 ? "#2d7a2d" : "#4fae4a");
        if (i % 6 === 0)
          R(
            x - 1,
            y - 1,
            3,
            3,
            ["#fff", "#ff8fab", "#ffd166", "#9ac8ff"][i % 4],
          );
      }
      /* trees */
      [
        [24, 100],
        [226, 92],
        [200, 110],
      ].forEach(([x, y]) => {
        R(x - 2, y, 5, 12, "#6b4423");
        disc(x, y - 4, 10, "#2f8a3a");
        disc(x - 3, y - 7, 6, "#4fae4a");
      });
      /* pond */
      for (let dy = -5; dy <= 5; dy++) {
        const w = Math.round(22 * Math.sqrt(1 - (dy * dy) / 30));
        R(150 - w, 112 + dy, w * 2, 1, dy < -2 ? "#5fc4e8" : "#2f8fb8");
      }
    } else if (z === 1) {
      stars(46, 40, ["#fff", "#d8e8ff", "#7ff0ff"]);
      glow(204, 20, 40, "255,243,176", 0.4);
      disc(204, 20, 11, "#fff3b0");
      disc(208, 18, 10, "#101a3a");
      for (let x = 0; x < Wd; x += 5) {
        const h = 16 + rnd() * 16;
        pine(x, HZ + 2, h, "#17382a", "#102a1f", false);
      }
      for (let x = 2; x < Wd; x += 9)
        pine(x, HZ + 8, 14 + rnd() * 10, "#1f4d34", "#173c28", false);
      for (let i = 0; i < 160; i++) {
        const x = rnd() * Wd,
          y = HZ + 4 + rnd() * (Hd - HZ - 4);
        R(x, y, 1, 3, ["#1f5a3a", "#2f8a4a", "#3fa05a"][i % 3]);
      }
      glow(42, 112, 34, "255,140,40", 0.45);
      R(30, 114, 24, 4, "#5b3a1e");
      R(36, 106, 5, 9, "#ffd166");
      R(37, 103, 3, 6, "#fff6d0");
      R(33, 110, 3, 5, "#ff5a1f");
      [
        [12, 98],
        [226, 94],
        [248, 112],
      ].forEach(([x, y], i) => {
        R(x - 2, y + 4, 6, 14, "#5a3a1e");
        disc(x, y - 2, 13, "#20693a");
        disc(x - 4, y - 8, 8, "#2f9a4a");
        disc(x + 5, y - 6, 6, "#3fbf5a");
      });
      [
        [78, 104],
        [150, 116],
      ].forEach(([x, y]) => {
        R(x, y + 2, 4, 3, "#f4f1ea");
        R(x - 1, y, 6, 3, "#e63946");
        R(x, y, 1, 1, "#fff");
      });
      for (let i = 0; i < 16; i++) {
        const x = 20 + rnd() * 220,
          y = HZ + 8 + rnd() * 50;
        glow(Math.round(x), Math.round(y), 4, "214,255,184", 0.6);
        R(x, y, 2, 2, "#e8ffcf");
      }
    } else if (z === 2) {
      glow(128, 48, 70, "255,230,150", 0.55);
      disc(128, 48, 17, "#fff3b0");
      disc(128, 48, 13, "#fffbe6");
      for (let i = 0; i < 3; i++) {
        const bx = 50 + i * 70,
          by = 14 + i * 5;
        R(bx, by, 3, 1, "#3a2218");
        R(bx - 4, by - 1, 4, 1, "#3a2218");
        R(bx + 3, by - 1, 4, 1, "#3a2218");
      }
      tri(60, HZ + 2, 30, "#e0a050", "#9a5d22", false);
      tri(98, HZ + 2, 20, "#e0a050", "#9a5d22", false);
      tri(206, HZ + 2, 34, "#e0a050", "#9a5d22", false);
      ridge(9, 4, 0.04, 0, "#e3aa5c");
      ridge(5, 3, 0.07, 2, "#f2c880");
      for (let x = 0; x < Wd; x += 2) {
        const y = HZ + 14 + Math.sin(x * 0.035) * 6;
        R(x, y, 2, 1, "rgba(255,244,205,.6)");
        R(x, y + 1, 2, 3, "rgba(150,95,40,.25)");
        const y2 = HZ + 36 + Math.sin(x * 0.03 + 2) * 5;
        R(x, y2, 2, 1, "rgba(255,244,205,.5)");
        R(x, y2 + 1, 2, 3, "rgba(150,95,40,.22)");
      }
      for (let i = 0; i < 70; i++)
        R(
          rnd() * Wd,
          HZ + 6 + rnd() * 60,
          1,
          1,
          rnd() > 0.5 ? "#c9a266" : "#fff0c8",
        );
      [
        [34, 104, 20],
        [224, 98, 24],
      ].forEach(([x, y, h]) => {
        R(x - 2, y - h, 5, h, "#2f8f45");
        R(x - 1, y - h, 1, h, "#6fd07a");
        R(x - 7, y - h * 0.65, 3, 8, "#2f8f45");
        R(x - 7, y - h * 0.65 + 6, 6, 3, "#2f8f45");
        R(x + 4, y - h * 0.5, 3, 7, "#2f8f45");
        R(x + 4, y - h * 0.5 + 5, 6, 3, "#2f8f45");
        R(x - 1, y - h - 2, 3, 2, "#ff6bd6");
      });
      for (let dy = -5; dy <= 5; dy++) {
        const w = Math.round(20 * Math.sqrt(1 - (dy * dy) / 30));
        R(100 - w, 112 + dy, w * 2, 1, dy < -2 ? "#6bd6ea" : "#2a9bb5");
      }
      R(92, 90, 3, 22, "#6b4423");
      [
        [-9, 0],
        [2, 1],
      ].forEach(([dx, dy]) => R(93 + dx, 90 + dy, 9, 2, "#2f9a45"));
      disc(94, 89, 4, "#3fbf5a");
    } else if (z === 3) {
      stars(50, 36, ["#fff", "#fff", "#7ff0ff"]);
      for (let x = 0; x < Wd; x += 2) {
        const ay = 20 + Math.sin(x * 0.045) * 9;
        R(x, ay - 7, 2, 7, "rgba(79,227,193,.18)");
        R(x, ay, 2, 9, "rgba(79,227,193,.42)");
        R(x, ay + 8, 2, 7, "rgba(181,76,255,.3)");
      }
      [
        [30, 38],
        [88, 52],
        [148, 34],
        [210, 48],
        [250, 30],
      ].forEach(([x, h]) => tri(x, HZ + 2, h, "#3d67a2", "#22406a", true));
      for (let i = 0; i < 160; i++)
        R(
          rnd() * Wd,
          HZ + 3 + rnd() * 62,
          1,
          1,
          rnd() > 0.5 ? "#fff" : "#c8e2f6",
        );
      for (let x = 0; x < Wd; x += 2) {
        R(x, HZ + 18 + Math.sin(x * 0.04) * 4, 2, 1, "rgba(150,190,230,.5)");
      }
      pine(24, 106, 34, "#2d7f78", "#1f625e", true);
      pine(226, 100, 38, "#2d7f78", "#1f625e", true);
      pine(200, 116, 26, "#2d7f78", "#1f625e", true);
      disc(132, 110, 7, "#fff");
      disc(132, 101, 5, "#fff");
      R(130, 99, 1, 1, "#222");
      R(133, 99, 1, 1, "#222");
      R(131, 101, 4, 1, "#ff5a1f");
      R(126, 105, 12, 2, "#c0392b");
      for (let i = 0; i < 40; i++)
        R(
          rnd() * Wd,
          rnd() * Hd,
          rnd() > 0.7 ? 2 : 1,
          rnd() > 0.7 ? 2 : 1,
          "#fff",
        );
    } else if (z === 4) {
      glow(60, 24, 44, "255,120,50", 0.5);
      disc(60, 24, 13, "#ff7847");
      disc(60, 24, 9, "#ffd166");
      for (let r = 0; r < 38; r++) {
        const w = 14 + r * 1.6;
        R(128 - w, HZ - 38 + r, w * 2, 1, r % 6 === 0 ? "#3a1a20" : "#2a1015");
      }
      R(118, HZ - 40, 20, 3, "#ff5a1f");
      R(121, HZ - 41, 14, 2, "#ffd166");
      glow(128, HZ - 42, 28, "255,110,30", 0.6);
      for (let s = 0; s < 4; s++)
        disc(
          124 + s * 4 + (s % 2) * 3,
          HZ - 50 - s * 8,
          5 + s,
          `rgba(60,30,30,${0.55 - s * 0.1})`,
        );
      tri(30, HZ + 2, 26, "#2a1015", "#1c0a0e", false);
      tri(226, HZ + 2, 30, "#2a1015", "#1c0a0e", false);
      ridge(6, 3, 0.06, 1, "#1b0a0e");
      for (let x = 0; x < Wd; x += 2) {
        const y = 96 + Math.sin(x * 0.045) * 8;
        R(x, y - 2, 2, 2, "#1b0a0e");
        R(x, y, 2, 8, "#ff5a1f");
        R(x, y + 2, 2, 3, "#ffd166");
        R(x, y + 8, 2, 2, "#1b0a0e");
      }
      glow(128, 100, 90, "255,90,30", 0.25);
      [
        [16, 100],
        [240, 112],
      ].forEach(([x, y]) => {
        R(x - 5, y, 10, 14, "#1c0a0e");
        R(x - 3, y - 12, 6, 14, "#2f1620");
        R(x - 1, y - 8, 2, 12, "#ff5a1f");
      });
      for (let i = 0; i < 46; i++)
        R(rnd() * Wd, rnd() * Hd, 1, 1, i % 2 ? "#ffd166" : "#ff5a1f");
    } else if (z === 5) {
      stars(50, 44, ["#4fe3ff", "#ff6bd6", "#fff"]);
      for (let dy = -22; dy <= 22; dy++) {
        const w = Math.floor(Math.sqrt(22 * 22 - dy * dy)),
          t = (dy + 22) / 44;
        if (dy > 2 && dy % 5 > 1 + Math.floor(t * 3)) continue;
        R(128 - w, 44 + dy, w * 2 + 1, 1, lp("#ffe27a", "#ff2f9e", t));
      }
      glow(128, 44, 70, "255,60,170", 0.35);
      for (let x = 0; x < Wd; x += 8) {
        const h = 10 + ((x * 37) % 28);
        R(x, HZ - h, 8, h, "#0c0f2e");
        R(x, HZ - h, 8, 1, "#4fe3ff");
        for (let k = 0; k < h - 4; k += 4)
          if (rnd() > 0.55)
            R(
              x + 1 + (k % 3) * 2,
              HZ - h + 3 + k,
              2,
              2,
              rnd() > 0.5 ? "#4fe3ff" : "#ff6bd6",
            );
      }
      R(0, HZ, Wd, 1, "#ff6bd6");
      g.lineWidth = 1;
      g.strokeStyle = "rgba(181,76,255,.75)";
      for (let k = -14; k <= 14; k++) {
        g.beginPath();
        g.moveTo(128 + k * 6, HZ);
        g.lineTo(128 + k * 44, Hd);
        g.stroke();
      }
      g.strokeStyle = "rgba(79,227,255,.7)";
      for (let i = 1; i < 9; i++) {
        const y = HZ + Math.pow(i / 9, 2) * (Hd - HZ);
        g.beginPath();
        g.moveTo(0, y);
        g.lineTo(Wd, y);
        g.stroke();
      }
      glow(128, HZ + 6, 80, "181,76,255", 0.25);
    } else {
      const T = NT[z - 6];
      stars(40, HZ - 8, [T.ac, T.ln, "#fff"]);
      glow(128, HZ, 90, T.gl, 0.35);
      if (z === 6) {
        for (let i = 0; i < 9; i++) {
          const bx = 8 + i * 28,
            h = 14 + ((i * 37) % 24);
          R(bx, HZ - h, 8, h, i % 2 ? T.ln : T.ac);
          R(bx, HZ - h, 2, h, "#fff");
          R(bx + 8, HZ - h / 2, 5, h / 2, "#1a1226");
        }
      } else if (z === 7) {
        for (let i = 0; i < 10; i++) {
          const bx = 6 + i * 26,
            h = 8 + ((i * 29) % 20);
          R(bx, HZ - h, 4, h, "#ff8fab");
          R(bx - 3, HZ - h - 4, 3, 6, "#ff7847");
          R(bx + 4, HZ - h - 2, 3, 8, "#ff8fab");
        }
        for (let i = 0; i < 12; i++)
          R((i * 47) % Wd, 8 + ((i * 23) % 40), 2, 2, "rgba(255,255,255,.5)");
      } else if (z === 8) {
        [
          [24, 20, 40],
          [150, 14, 52],
          [200, 30, 36],
          [70, 38, 44],
        ].forEach(([cx, cy, w]) => {
          R(cx, cy, w, 6, "#fff");
          R(cx + 6, cy - 4, w - 14, 4, "#fff");
        });
        R(108, HZ - 28, 40, 28, "#fff");
        R(102, HZ - 38, 10, 38, "#fff");
        R(144, HZ - 38, 10, 38, "#fff");
        R(100, HZ - 42, 14, 4, "#ffd166");
        R(142, HZ - 42, 14, 4, "#ffd166");
        R(122, HZ - 18, 12, 18, "#9bd1ff");
      } else {
        for (let dy = -18; dy <= 18; dy++) {
          const w = Math.floor(Math.sqrt(18 * 18 - dy * dy));
          R(
            128 - w,
            36 + dy,
            w * 2 + 1,
            1,
            lp("#7a3cff", "#ff6bd6", (dy + 18) / 36),
          );
        }
        R(96, 38, 64, 2, "rgba(255,226,122,.8)");
        glow(128, 36, 60, "255,107,214", 0.3);
      }
    }
    /* pets you've discovered in this world, standing in the scene */
    const found = EPET[z]
      .map((s, r) => [s, r])
      .filter(([s]) => G.dx.includes(s))
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3);
    found.forEach(([s, r], i) => {
      const x = 150 + i * 34 - (found.length - 1) * 8,
        y = 84 + (i % 2) * 4;
      g.fillStyle = "rgba(0,0,0,.35)";
      g.beginPath();
      g.ellipse(x + 16, y + 30, 13, 4, 0, 0, 7);
      g.fill();
      g.save();
      g.translate(x, y);
      g.scale(2, 2);
      dp(g, s, 0, 0, r, 1, 0);
      g.restore();
    });
    /* vignette */
    const vg = g.createRadialGradient(
      Wd / 2,
      Hd / 2,
      Wd * 0.3,
      Wd / 2,
      Hd / 2,
      Wd * 0.75,
    );
    vg.addColorStop(0, "rgba(0,0,0,0)");
    vg.addColorStop(1, "rgba(0,0,0,.4)");
    g.fillStyle = vg;
    g.fillRect(0, 0, Wd, Hd);
  }
  function render() {
    let h = "";
    const ps = panel.scrollTop,
      sg = panel.querySelector(".grid"),
      st = sg && !rs ? sg.scrollTop : 0;
    rs = 0;
    panel.dataset.tab = tab;
    if (tab === "eggs") {
      const t = G.zone;
      h +=
        `<div class="hero z${t}"><div class="pedestal"><canvas class="eg" width="16" height="16" data-t="${t}"></canvas></div><div class="hinfo"><b>${EN[t]}</b><small>${ZN[t]} &middot; Base power ${EB[t]}</small><span class="price">$${fmt(eggC(t))} per egg</span></div></div>` +
        '<div class="hatchbar">' +
        [1, 3, 10]
          .map(
            (n) =>
              `<button data-a="hatch" data-v="${t},${n}" data-cost="${eggC(t) * n}"><b>HATCH x${n}</b><small>$${fmt(eggC(t) * n)}</small></button>`,
          )
          .join("") +
        "</div>";
      const o = odds();
      h += `<div class="sec"><span>POSSIBLE PETS</span><i>Tap a rarity to toggle auto-sell</i></div>`;
      h +=
        '<div class="grid g3" style="grid-template-columns:repeat(3,1fr);max-height:none;margin-top:4px">';
      for (let r = 0; r < RN.length; r++) {
        const s = EPET[t][r];
        h += `<div class="pc r${r}${G.as[r] ? " as-on" : ""}" style="border-color:${RC[r]}" data-a="as" data-v="${r}">${pcv({ s, r })}<div style="color:${RC[r]}">${RN[r]}</div>${SPD[s][0]}<div style="opacity:.75;margin-top:2px">${o[r].toFixed(r >= 4 ? 2 : 1)}%</div></div>`;
      }
      h += "</div>";
    } else if (tab === "pets" || tab === "fuse") {
      const fmode = tab === "fuse",
        sm = SORTS.find((o) => o[0] === G.sort) || SORTS[0];
      h +=
        '<div class="sortbar"><span>SORT</span>' +
        SORTS.map(
          (o) =>
            `<button data-a="sort" data-v="${o[0]}"${o[0] === G.sort ? ' class="on"' : ""}>${o[1]}</button>`,
        ).join("") +
        `<button data-a="sortdir">${sm[2][G.sd]}</button></div>`;
      const need0 = {};
      G.pets.forEach((q) => {
        need0[q.s] = (need0[q.s] || 0) + 1;
      });
      const fi = fmode ? fuseInfo() : null;
      if (fmode) {
        h +=
          `<div class="row fzinfo"><div class="nfo"><b>FUSE LAB</b><small>${
            fi
              ? `${SPD[fi.p0.s][0]} (${RN[fi.p0.r]}) ${fi.n}/${fi.need} selected &rarr; ${SPD[fi.s2][0]} (${RN[fi.p0.r + 1]}) | DMG ${fmtD(dmgAt(fi.s2, fi.p0.r + 1, fi.lv))} (keeps Lv${fi.lv})`
              : "Tap pets to select them. You need the same pet: Common x3, Rare x4, Epic x5, Legendary x6, Mythic x7."
          }</small></div><div class="acts"><button data-a="fgo"${fi && fi.ok ? "" : " disabled"}><small>FUSE</small><b>${fi ? fi.n + "/" + fi.need : "0"}</b></button><button data-a="fauto">AUTO</button><button data-a="fall"${planFuseAll().length ? "" : " disabled"}><small>FUSE</small><b>ALL x${planFuseAll().length}</b></button><button data-a="fclr"${fi ? "" : " disabled"}>CLEAR</button></div></div>` +
          `<div class="fzopt"><button data-a="fmax">FUSE ALL MAX: ${RN[G.fm].toUpperCase()}</button><button data-a="fprot">PROTECT EQUIPPED: ${G.fp ? "ON" : "OFF"}</button></div>`;
      }
      h +=
        '<div class="grid">' +
        G.pets
          .slice()
          .sort(petSort())
          .map((p) => {
            const isSel = fsel.includes(p.id),
              dim = fmode && fi && (p.s !== fi.p0.s || p.r >= 5),
              ready = p.r < 5 && need0[p.s] >= fuseNeed(p.r);
            return `<div class="pc r${p.r}${G.eq.includes(p.id) ? " eq" : ""}${!fmode && sel === p.id ? " sel" : ""}${isSel ? " fs" : ""}${dim ? " fdim" : ""}" style="border-color:${RC[p.r]}" data-a="sel" data-v="${p.id}">${isSel ? '<span class="fk">&#10003;</span>' : !isSel && ready ? '<span class="fb">FUSE</span>' : ""}${pcv(p)}<span class="pnm">${SPD[p.s][0]}</span><span class="prr" style="color:${RC[p.r]}">${RN[p.r]}</span><span class="plv">Lv${p.lv || 1} | ${fmtD(P(p))}</span></div>`;
          })
          .join("") +
        "</div>";
      const p = fmode ? null : byId(sel);
      if (p) {
        const need = xpNeed(p.lv || 1),
          pct = Math.min(100, ((p.xp || 0) / need) * 100);
        h += `<div class="row det" data-sel="${p.id}">${pcv(p)}<div style="flex:1"><b class="dn">${SPD[p.s][0]}</b><span class="rtag" style="color:${RC[p.r]};border-color:${RC[p.r]}">${RN[p.r]}</span> <span class="slv" style="color:#4fe3ff">Lv${p.lv || 1}</span><small class="sstat">XP ${p.xp || 0}/${need} | DMG ${fmtD(P(p))} | Sell $${fmt(sellVal(p))}</small><div class="xpbar"><div style="width:${pct}%"></div></div></div><div class="acts"><button data-a="eq" data-v="${p.id}">${G.eq.includes(p.id) ? "UNEQUIP" : "EQUIP"}</button><button data-a="sell" data-v="${p.id}">SELL</button></div></div>`;
      }
      if (!fmode)
        h += `<div class="acts dock"><button data-a="best">EQUIP BEST</button><button data-a="sellall"${sellable().length ? "" : " disabled"}>SELL ALL PETS</button><button data-a="auto">AUTO-EQUIP: ${G.auto ? "ON" : "OFF"}</button></div>`;
    } else if (tab === "book") {
      const have = G.dx.length,
        tot = SPD.length,
        cl = G.bk.filter(Boolean).length,
        ZCOL = [
          "#6fd16a",
          "#3fbf7a",
          "#e8b24a",
          "#8fd3ff",
          "#ff6a2b",
          "#b54cff",
          "#c77dff",
          "#29c7e6",
          "#ffd166",
          "#ff6bd6",
        ];
      h +=
        `<div class="bkh"><div class="bkt"><b>PET BOOK</b><span>${have}/${tot} FOUND</span></div>` +
        `<div class="bkbar"><i style="width:${(have / tot) * 100}%"></i></div>` +
        `<div class="bkchips"><span>&#128214; ${cl}/${ZN.length} ZONES CLAIMED</span><span>&#128176; COINS x${bkM().toFixed(2)}</span><span>&#11088; ${Math.round((have / tot) * 100)}% DONE</span></div>` +
        `<small>Finish a zone for coins + a permanent +5% coin bonus.</small></div><div class="bk">`;
      ZN.forEach((n, z) => {
        const got = EPET[z].filter((s) => G.dx.includes(s)).length,
          done = got === EPET[z].length,
          lockd = !G.uz[z];
        h +=
          `<div class="bkzone${lockd ? " lk" : ""}${G.bk[z] ? " cl" : ""}${done && !G.bk[z] ? " rd" : ""}" style="--zc:${ZCOL[z]}">` +
          `<div class="bkzh"><div class="bkzn"><b>${n}</b>${lockd ? "<em>LOCKED</em>" : ""}<small>Reward $${fmt(EP[z] * 40)} + 5% coins</small></div>` +
          `<div class="bkzs">${G.bk[z] ? '<span class="bkok">&#10003; CLAIMED</span>' : done ? `<button class="bkc" data-a="bk" data-v="${z}">CLAIM</button>` : `<span class="bkct">${got}/${EPET[z].length}</span>`}</div></div>` +
          `<div class="bkbar sm"><i style="width:${(got / EPET[z].length) * 100}%"></i></div>` +
          '<div class="grid" style="grid-template-columns:repeat(3,1fr);max-height:none;margin-top:6px">' +
          EPET[z]
            .map((s, r) => {
              const k = G.dx.includes(s),
                own = G.pets.filter((q) => q.s === s).length;
              return `<div class="pc r${r}${k ? "" : " lock"}" style="border-color:${k ? RC[r] : "#3a3a5a"}">${k ? "" : '<span class="q">?</span>'}${pcv({ s, r })}<div style="color:${k ? RC[r] : "#6a6a8a"}">${RN[r]}</div>${k ? SPD[s][0] : "???"}<div style="opacity:.7;margin-top:2px">${k ? (own ? "OWN x" + own : "SEEN") : "NOT FOUND"}</div></div>`;
            })
            .join("") +
          "</div></div>";
      });
      h += `<div class="bkd">ALL ${ZN.length} ZONES COMPLETE: ${G.bk.every(Boolean) ? '<span style="color:#8be37a">+20% COINS ACTIVE</span>' : "+20% COINS EXTRA"} (${G.bk.filter(Boolean).length}/${ZN.length} CLAIMED)</div></div>`;
    } else if (tab === "up") {
      [
        ["coin", "Coin Bonus", `+30% coins (x${cm().toFixed(2)})`, 45],
        ["slots", "Pet Slots", "+1 equipped pet (max 8)", 5],
        ["luck", "Luck", "Better rarity odds", 20],
        [
          "crit",
          "Crit Chance",
          `+2% crit chance (${Math.round(critC() * 100)}%)`,
          15,
        ],
        ["spd", "Attack Speed", `+8% pet speed (x${spdM().toFixed(2)})`, 10],
        ["xp", "EXP Boost", `+25% pet EXP (x${xpM().toFixed(2)})`, 20],
      ]
        .concat(
          UPW.filter((u) => G.uz[u[0]]).map((u) => [
            u[1],
            u[2],
            u[6](G.up[u[1]]),
            u[4],
          ]),
        )
        .forEach(([k, n, d, m]) => {
          const lv = G.up[k],
            ic =
              {
                coin: "&#128176;",
                slots: "&#128062;",
                luck: "&#127808;",
                crit: "&#128165;",
                spd: "&#9889;",
                xp: "&#11088;",
              }[k] || (UPW.find((u) => u[1] === k) || [])[3];
          h +=
            `<div class="row up u-${k}${lv >= m ? " maxed" : ""}"><div class="ico">${ic}</div><div class="nfo"><b>${n}</b><i class="lvb">Lv ${lv}/${m}</i><small>${d}</small><div class="pips"><div style="width:${Math.min(100, (lv / m) * 100)}%"></div></div></div>` +
            (lv >= m
              ? "<span>MAX</span>"
              : `<button data-a="up" data-v="${k}" data-cost="${ucost(k)}"><small>UPGRADE</small><b>$${fmt(ucost(k))}</b></button>`) +
            `</div>`;
        });
      const nu = UPW.find((u) => !G.uz[u[0]]);
      if (nu)
        h += `<div class="row up lkup"><div class="ico">&#128274;</div><div class="nfo"><b>???</b><small>Unlock ${ZN[nu[0]]} to reveal a new upgrade</small></div></div>`;
    } else if (tab === "settings") {
      const row = (c, ic, n, d, ctl) =>
          `<div class="row st" style="--c:${c}"><div class="ico">${ic}</div><div class="nfo"><b>${n}</b><small>${d}</small></div>${ctl || ""}</div>`,
        sw = (a, on, tx) =>
          `<button class="sb ${on ? "is-on" : "is-off"}" data-a="${a}"><b>${tx || (on ? "ON" : "OFF")}</b></button>`,
        qn = QP.map((p) => p.n),
        fsOn = !!document.fullscreenElement;
      h += `<div class="sec"><span>GAMEPLAY</span><i>how the game plays</i></div>`;
      h += row(
        "#ffd166",
        "&#128266;",
        "Sound",
        "Sound effects and hatch fanfares",
        sw("s-snd", !G.mute),
      );
      h += row(
        "#ff8a8a",
        "&#127919;",
        "Pet Targeting",
        G.atk
          ? "Pets spread out and attack different targets"
          : "All pets gang up on one target at a time",
        sw("s-atk", !!G.atk, G.atk ? "SPREAD" : "ALL PETS"),
      );
      h += `<div class="sec"><span>DISPLAY</span><i>performance &amp; screen</i></div>`;
      h +=
        `<div class="row st" style="--c:#c79bff"><div class="ico">&#127912;</div><div class="nfo"><b>Graphics Quality</b></div>` +
        `<div class="sortbar" style="flex:1 1 100%;margin:4px 0 0">` +
        [["-1", "AUTO"], ...qn.map((n, i) => ["" + i, n])]
          .map(
            ([v, n]) =>
              `<button data-a="s-ql" data-v="${v}"${+v === G.ql ? ' class="on"' : ""}>${n}</button>`,
          )
          .join("") +
        `</div></div>`;
      h += row(
        "#4fe3ff",
        "&#128202;",
        "Show FPS",
        "Live frame-rate counter at the top of the screen",
        sw("s-fps", !!G.fps),
      );
      if (document.documentElement.requestFullscreen)
        h += row(
          "#7fc0ff",
          "&#128250;",
          "Fullscreen",
          "Fill the whole screen",
          sw("s-fs", fsOn, fsOn ? "EXIT" : "ENTER"),
        );
      h += `<div class="sec"><span>SAVE DATA</span><i>stored in this browser</i></div>`;
      h +=
        `<div class="row st" style="--c:#7fc0ff"><div class="ico">&#128190;</div><div class="nfo"><b>Backup &amp; Transfer</b><small>EXPORT shows your save as text you can copy. To restore it (or move it to another device), paste it below and press IMPORT.</small></div>` +
        `<textarea id="sv" spellcheck="false" autocomplete="off" placeholder="Save data appears here. Paste a save to import it."></textarea>` +
        `<div class="acts" style="flex:1 1 100%;justify-content:flex-start"><button class="sb blue" data-a="s-exp"><b>EXPORT</b></button><button class="sb is-on" data-a="s-imp"><b>IMPORT</b></button></div>` +
        `<div id="smsg" class="smsg"></div></div>`;
      h += row(
        "#ff6a6a",
        "&#9888;",
        "Reset Progress",
        "Delete everything and start over from scratch",
        `<button class="sb danger" data-a="s-reset"><b>RESET</b></button>`,
      );
    } else {
      h += '<div class="wgrid">';
      ZN.forEach((n, i) => {
        const here = G.uz[i] && G.zone === i,
          lock = !G.uz[i],
          next = lock && G.uz[i - 1],
          found = EPET[i].filter((q) => G.dx.includes(q)).length,
          btn = G.uz[i]
            ? `<button data-a="zone" data-v="${i}"${here ? " disabled" : ""}><b>${here ? "YOU ARE HERE" : "TRAVEL"}</b></button>`
            : next
              ? `<button data-a="zone" data-v="${i}" data-cost="${ZC[i]}"><small>UNLOCK</small><b>$${fmt(ZC[i])}</b></button>`
              : `<button disabled><small>LOCKED</small><b>Unlock ${ZN[i - 1]} first</b></button>`;
        h +=
          `<div class="wcard z${i}${here ? " here" : ""}${lock ? " lk" : ""}${next ? " nxt" : ""}">` +
          `<div class="wscene"><canvas class="wart" width="256" height="128" data-z="${i}"></canvas><span class="wnum">WORLD ${i + 1}</span>${here ? '<span class="wtag ok">&#128205; HERE</span>' : next ? '<span class="wtag nx">NEXT</span>' : ""}${lock ? '<span class="wlock">&#128274;</span>' : ""}</div>` +
          `<div class="wbody"><b class="wn">${n}</b><div class="wstats">` +
          `<span title="Coin value">&#128176; x${fmt(ZV[i])} coins</span><span title="Target health">&#10084; x${fmt(ZH[i])} HP</span>` +
          `<span>&#129370; ${EN[i]} $${fmt(EP[i])}</span><span class="${found === EPET[i].length ? "done" : ""}">&#128214; ${found}/${EPET[i].length} pets</span></div>` +
          (next
            ? `<div class="wprog" data-cost="${ZC[i]}"><div class="pips"><div></div></div><small></small></div>`
            : "") +
          `<div class="wact">${btn}</div></div></div>`;
      });
      h += "</div>";
    }
    panel.innerHTML = h;
    if (
      tab === "book" ||
      tab === "fuse" ||
      tab === "settings" ||
      tab === "world"
    )
      panel.scrollTop = ps;
    const g2 = panel.querySelector(".grid");
    if (g2) g2.scrollTop = st;
    thumbs(panel);
    panel
      .querySelectorAll("canvas.wart")
      .forEach((c) => worldArt(c.getContext("2d"), +c.dataset.z));
    upd();
  }
  const odds = () => {
    const L = G.up.luck,
      sec = 0.08 + 0.04 * L,
      myt = 0.35 + 0.12 * L,
      lg = 1.2 + 0.22 * L,
      ep = 7 * (1 + 0.1 * L),
      ra = 22 * (1 + 0.05 * L);
    return [100 - sec - myt - lg - ep - ra, ra, ep, lg, myt, sec];
  };
  function roll(t) {
    const o = odds();
    let u = Math.random() * 100,
      r = 0;
    for (let i = 5; i > 0; i--) {
      if (u < o[i]) {
        r = i;
        break;
      }
      u -= o[i];
    }
    return {
      id: G.nid++,
      s: EPET[t][r],
      r,
      lv: 1,
      xp: 0,
    };
  }
  let pend = null,
    hid = 0;
  const NEWP =
      new WeakSet() /* pets whose species you got for the first time */,
    NEWR = new WeakSet(); /* pets that are your first of a Legendary+ rarity */
  const rarAdd = (p) => {
    if (p.r >= 3 && !G.rx.includes(p.r)) {
      G.rx.push(p.r);
      NEWR.add(p);
    }
  };
  function show(res, title, fx) {
    pend = null;
    lastRes = title ? null : res;
    clearTm();
    stopRiser();
    const mr = Math.max(...res.map((p) => p.r)),
      lg = mr >= 3,
      best = res.filter((p) => p.r === mr).sort((p, q) => P(q) - P(p))[0],
      cnt = res.filter((p) => p.r >= 3).length,
      fp = res.filter((p) => NEWR.has(p)).sort((p, q) => q.r - p.r)[0],
      bt = fp ? fp.r : mr;
    const zc = [
        ...new Set(res.filter((p) => NEWP.has(p)).map((p) => zoneOf(p.s))),
      ].filter((z) => bkDone(z) && !G.bk[z]),
      bkHint = zc.length
        ? `<div class="lsub" style="color:#ffd166;margin:-2px 0 10px">BOOK: ${zc.map((z) => ZN[z].toUpperCase()).join(" + ")} COMPLETE!<br>CLAIM YOUR REWARD IN THE BOOK TAB</div>`
        : "";
    if (lg) {
      if (fx) fanfare(mr);
    } else beep([300, 440, 600, 900, 1080, 1280][mr], 0.25, "triangle", 0.05);
    ov.className = lg ? "lgr" : "";
    if (lg) ov.style.setProperty("--lr", LR[mr]);
    const ban = lg
      ? `<div class="lgd t${bt}${fx ? " fx" : ""}">${fp ? "NEW " : ""}${["LEGENDARY!", "MYTHIC!!", "SECRET!!!"][bt - 3]}</div>` +
        `<div class="lsub"><span style="color:${RC[mr]}">${RN[mr].toUpperCase()}</span> ${SPD[best.s][0].toUpperCase()}${cnt > 1 ? ` +${cnt - 1} MORE` : ""}</div>`
      : "";
    ov.innerHTML =
      `<div class="ovb${fx ? (lg ? " shk2" : mr >= 2 ? " shk" : "") : ""}">` +
      ban +
      (title
        ? `<div style="color:#ffd166;margin-bottom:8px;font-size:11px">${title}</div>`
        : "") +
      `<div class="res${lg ? " lg" : ""}">` +
      res
        .map(
          (p, i) =>
            `<div class="pc r${p.r}${p._sold ? " sold" : ""}" style="border-color:${RC[p.r]};box-shadow:0 6px 16px ${RC[p.r]}44;animation-delay:${(lg && fx ? 420 : 0) + i * 70}ms">${NEWP.has(p) ? '<span class="nw">NEW!</span>' : ""}${pcv(p)}<div style="color:${RC[p.r]}">${RN[p.r]}</div>${SPD[p.s][0]}<br>DMG ${fmtD(P(p))}${p._sold ? `<div style="color:#ffd166;margin-top:3px">SOLD +$${fmt(p._sold)}</div>` : !title && G.pets.length > 1 ? `<div><button data-a="hsell" data-v="${p.id}">SELL +$${fmt(sellVal(p))}</button></div>` : ""}</div>`,
        )
        .join("") +
      "</div>" +
      bkHint +
      '<button data-a="close">OK</button></div>';
    thumbs(ov);
    if (fx) {
      burst(mr, [8, 14, 26, 80, 120, 160][mr]);
      if (lg) flash(mr);
    }
  }
  function fuseAnim(p, oldR, list, cnt) {
    ov.className = "";
    ov.innerHTML =
      `<div class="ovb"><div class="stage3d">` +
      `<div class="rays3d"></div>` +
      `<div class="sparks3d"></div>` +
      `<div class="ring3d" style="color:${RC[p.r]};border-color:${RC[p.r]}"></div>` +
      `<div class="ring3d r2" style="color:${RC[p.r]};border-color:${RC[p.r]}"></div>` +
      `<div class="shd3d"></div>` +
      `<div class="orbit3d">` +
      `<canvas class="pt fuse-p1" width="16" height="16" data-s="${p.s}" data-r="${oldR}"></canvas>` +
      `<canvas class="pt fuse-p2" width="16" height="16" data-s="${p.s}" data-r="${oldR}"></canvas>` +
      `<canvas class="pt fuse-p3" width="16" height="16" data-s="${p.s}" data-r="${oldR}"></canvas>` +
      `</div>` +
      `<div class="flash3d" style="background:radial-gradient(circle,#fff 18%,${RC[p.r]} 60%,transparent 75%)"></div>` +
      `</div><div>FUSING TO <span style="color:${RC[p.r]}">${RN[p.r].toUpperCase()}</span>...</div><small style="opacity:.6">tap to skip</small></div>`;
    thumbs(ov);
    beep(440, 0.14, "triangle", 0.04);
    setTimeout(() => beep(600, 0.14, "triangle", 0.04), 240);
    setTimeout(() => beep(780, 0.16, "triangle", 0.04), 520);
    const k = ++hid;
    pend = () =>
      show(
        cnt > 1 && list && list.length ? list.slice(0, 12) : [p],
        cnt > 1
          ? "FUSED x" +
              cnt +
              "!" +
              (list && list.length > 12 ? " (TOP 12)" : "")
          : "FUSED!",
        true,
      );
    setTimeout(() => {
      if (pend && k === hid) pend();
    }, 1250);
  }
  function hatch(t, n) {
    const c = eggC(t) * n;
    if (G.coins < c || !G.uz[t]) return;
    G.coins -= c;
    const res = [];
    for (let i = 0; i < n; i++) {
      const p = roll(t);
      if (dexAdd(p.s)) NEWP.add(p);
      rarAdd(p);
      if (G.as[p.r] && G.pets.length >= 1) {
        const sv = sellVal(p);
        G.coins += sv;
        p._sold = sv;
      } else {
        G.pets.push(p);
        if (G.eq.length < slots()) G.eq.push(p.id);
      }
      res.push(p);
    }
    auto();
    save();
    upd();
    const mr = Math.max(...res.map((p) => p.r)),
      lg = mr >= 3,
      ec = lg ? RC[mr] : EGC[t][1],
      wait = lg && !rmq.matches ? 2450 : 1350;
    clearTm();
    stopRiser();
    ov.className = lg ? "lgb" : "";
    if (lg) ov.style.setProperty("--lr", LR[mr]);
    ov.innerHTML =
      `<div class="ovb${lg ? " lgb trem" : ""}"><div class="stage3d">` +
      `<div class="rays3d"></div>` +
      `<div class="sparks3d"></div>` +
      `<div class="ring3d" style="color:${ec};border-color:${ec}"></div>` +
      `<div class="ring3d r2" style="color:${ec};border-color:${ec}"></div>` +
      `<div class="shd3d"></div>` +
      `<canvas class="eg egg3d${lg ? " lg" : ""}" width="16" height="16" data-t="${t}"></canvas>` +
      `<div class="flash3d${lg ? " lg" : ""}" style="background:radial-gradient(circle,#fff 20%,${ec} 60%,transparent 75%)"></div>` +
      `</div><div>${lg ? "SOMETHING'S HAPPENING!!" : "HATCHING..."}</div><small style="opacity:.6">tap to skip</small></div>`;
    thumbs(ov);
    if (lg) {
      buildFx();
      later(() => {
        const b = ov.querySelector(".ovb");
        if (b) b.classList.add("trem2");
      }, 1500);
    } else {
      beep(360, 0.08, "triangle", 0.03);
      later(() => beep(480, 0.08, "triangle", 0.03), 380);
      later(() => beep(640, 0.1, "triangle", 0.035), 760);
      later(() => noise(0.12, 0.05, 2500), 1150);
    }
    const k = ++hid;
    pend = () => show(res, null, true);
    setTimeout(() => {
      if (pend && k === hid) pend();
    }, wait);
  }
  function claimBook(z) {
    if (!bkDone(z) || G.bk[z]) return;
    G.bk[z] = 1;
    const c = EP[z] * 40,
      all = G.bk.every(Boolean);
    G.coins += c;
    auto();
    save();
    upd();
    pend = null;
    lastRes = null;
    clearTm();
    stopRiser();
    const r = all ? 5 : 3;
    ov.className = "lgr";
    ov.style.setProperty("--lr", LR[r]);
    ov.innerHTML =
      `<div class="ovb shk2"><div class="lgd t${r} fx">${all ? "BOOK COMPLETE!!!" : "ZONE COMPLETE!"}</div>` +
      `<div class="lsub"><span style="color:#ffd166">${ZN[z].toUpperCase()}</span> ${EPET[z].length}/${EPET[z].length} PETS FOUND</div>` +
      '<div class="res lg">' +
      EPET[z]
        .map(
          (s, i) =>
            `<div class="pc r${i}" style="border-color:${RC[i]};box-shadow:0 6px 16px ${RC[i]}44;animation-delay:${400 + i * 70}ms">${pcv({ s, r: i })}<div style="color:${RC[i]}">${RN[i]}</div>${SPD[s][0]}</div>`,
        )
        .join("") +
      `</div><div style="margin-bottom:6px;color:#ffd166">+$${fmt(c)}</div>` +
      `<div style="margin-bottom:12px;color:#8be37a">COIN BONUS +5% (NOW x${bkM().toFixed(2)})${all ? "<br>+20% COMPLETIONIST BONUS!" : ""}</div>` +
      '<button data-a="close">OK</button></div>';
    thumbs(ov);
    fanfare(r);
    burst(r, all ? 160 : 110);
    flash(r);
  }
  let lastRes = null;
  ov.onclick = (e) => {
    if (pend) {
      pend();
      return;
    }
    const hs = e.target.closest("[data-a=hsell]");
    if (hs && lastRes) {
      const id = +hs.dataset.v,
        p = lastRes.find((q) => q.id === id);
      if (p && !p._sold && G.pets.length > 1) {
        const sv = sellVal(p);
        sell(id);
        p._sold = sv;
        auto();
        save();
        upd();
        show(lastRes);
      }
      return;
    }
    if (e.target.closest("[data-a=close]")) {
      lastRes = null;
      ov.className = "hide";
      render();
    }
  };
  addEventListener("keydown", (e) => {
    if (ov.className === "hide") return;
    if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (pend) pend();
      else {
        lastRes = null;
        ov.className = "hide";
        render();
      }
    }
  });
  const rm = (ids) => {
    G.pets = G.pets.filter((q) => !ids.includes(q.id));
    G.eq = G.eq.filter((i) => !ids.includes(i));
    ids.forEach((i) => delete rt[i]);
  };
  const sell = (id) => {
    const p = byId(id);
    if (!p || G.pets.length < 2) return;
    G.coins += sellVal(p);
    rm([id]);
    if (sel === id) sel = null;
  };
  panel.onclick = (e) => {
    const b = e.target.closest("[data-a]");
    if (!b || b.disabled) return;
    const a = b.dataset.a,
      v = b.dataset.v;
    if (a.startsWith("s-")) {
      settingsAct(a, v);
      return;
    }
    if (a === "hatch") {
      const [t, n] = v.split(",").map(Number);
      hatch(t, n);
      return;
    }
    if (a === "bk") {
      claimBook(+v);
      return;
    }
    if (a === "sel") {
      if (tab === "fuse") {
        const q = byId(+v);
        if (q) fuseToggle(q);
      } else sel = +v;
    } else if (a === "as") {
      const i = +v;
      G.as[i] = G.as[i] ? 0 : 1;
    } else if (a === "sort") {
      if (G.sort === v) G.sd = G.sd ? 0 : 1;
      else {
        G.sort = v;
        G.sd = 0;
      }
      rs = 1;
    } else if (a === "sortdir") {
      G.sd = G.sd ? 0 : 1;
      rs = 1;
    } else if (a === "eq") {
      const id = +v;
      if (G.eq.includes(id)) G.eq = G.eq.filter((i) => i !== id);
      else if (G.eq.length < slots()) G.eq.push(id);
    } else if (a === "sell") sell(+v);
    else if (a === "best")
      G.eq = G.pets
        .slice()
        .sort((p, q) => P(q) - P(p))
        .slice(0, slots())
        .map((p) => p.id);
    else if (a === "sellall") {
      const list = sellable();
      if (!list.length) return;
      const total = list.reduce((s, p) => s + sellVal(p), 0);
      $("#confirm-msg").textContent =
        `Sell ${list.length} unequipped pet${list.length === 1 ? "" : "s"} for $${fmt(total)}? Equipped pets will be kept.`;
      $("#confirm").showModal();
      return;
    } else if (a === "up") {
      const c = ucost(v);
      if (G.coins >= c) {
        G.coins -= c;
        G.up[v]++;
        if (v === "slots") auto();
      }
    } else if (a === "auto") {
      G.auto = G.auto ? 0 : 1;
      auto();
    } else if (a === "fclr") {
      fsel = [];
    } else if (a === "fmax") {
      G.fm = G.fm >= 5 ? 1 : G.fm + 1;
    } else if (a === "fprot") {
      G.fp = G.fp ? 0 : 1;
    } else if (a === "fall") {
      const res = fuseAll();
      if (res) {
        auto();
        save();
        render();
        fuseAnim(res.best, res.oldR, res.list, res.n);
        return;
      }
      ft("NOTHING TO FUSE", W / 2, H / 2, "#ff9a9a");
    } else if (a === "fauto") {
      fuseAuto();
    } else if (a === "fgo") {
      const old = fuseInfo(),
        oldR = old ? old.p0.r : 0,
        res = fuseGo();
      if (res) {
        auto();
        save();
        render();
        fuseAnim(res, oldR, [res], 1);
        return;
      }
    } else if (a === "zone") {
      const i = +v;
      if (trav) return;
      if (!G.uz[i]) {
        if (!G.uz[i - 1] || G.coins < ZC[i]) return;
        G.coins -= ZC[i];
        G.uz[i] = 1;
        const nu = UPW.find((u) => u[0] === i);
        if (nu)
          ft(
            "NEW UPGRADE: " + nu[2].toUpperCase(),
            W / 2,
            H / 2 - 14,
            "#ffd166",
          );
      }
      if (G.zone !== i) travelFx(i);
    }
    if (a === "sell") auto();
    save();
    render();
  };
  /* ===== Settings tab ===== */
  const fpsEl = $("#fpsb");
  const syncFps = () => {
    fpsEl.hidden = !G.fps;
    if (G.fps) {
      fpsEl.textContent = "-- FPS";
      fpsT = -1;
    }
  };
  const setMsg = (t, ok) => {
    const m = $("#smsg");
    if (m) {
      m.textContent = t;
      m.style.color = ok ? "#8be37a" : "#ff9a9a";
    }
  };
  function settingsAct(a, v) {
    if (a === "s-snd") {
      G.mute = G.mute ? 0 : 1;
      if (!G.mute) beep(660, 0.08, "triangle", 0.04);
    } else if (a === "s-atk") {
      G.atk = G.atk ? 0 : 1;
    } else if (a === "s-fps") {
      G.fps = G.fps ? 0 : 1;
      syncFps();
    } else if (a === "s-ql") {
      G.ql = +v;
      if (G.ql >= 0) Q = G.ql;
      else {
        Q = qSaved();
        qBest = 0;
        lastDrop = lastRaise = -1e9;
      }
      resizeWorld();
      ema = 16.7;
      cost = 6;
      gvn = -60;
    } else if (a === "s-fs") {
      toggleFs();
      return;
    } else if (a === "s-exp") {
      const t = $("#sv");
      t.value = JSON.stringify(G);
      t.focus();
      t.select();
      try {
        navigator.clipboard.writeText(t.value).then(
          () => setMsg("Copied to clipboard! Keep it somewhere safe.", 1),
          () =>
            setMsg(
              "Select the text above and copy it to back up your save.",
              1,
            ),
        );
      } catch (e) {
        setMsg("Select the text above and copy it to back up your save.", 1);
      }
      return;
    } else if (a === "s-imp") {
      let d;
      try {
        d = JSON.parse($("#sv").value.trim());
      } catch (e) {}
      if (
        !d ||
        !Array.isArray(d.pets) ||
        !d.pets.length ||
        typeof d.coins !== "number"
      ) {
        setMsg("That doesn't look like valid save data.", 0);
        return;
      }
      frozen = true;
      try {
        localStorage.setItem(KEY, JSON.stringify(d));
      } catch (e) {
        frozen = false;
        setMsg("Couldn't write the save to this browser.", 0);
        return;
      }
      location.reload();
      return;
    } else if (a === "s-reset") {
      $("#confirm-reset").showModal();
      return;
    }
    save();
    render();
  }
  const resetDlg = $("#confirm-reset");
  resetDlg.addEventListener("close", () => {
    const val = resetDlg.returnValue;
    resetDlg.returnValue = "";
    if (val !== "reset") return;
    frozen = true;
    try {
      localStorage.removeItem(KEY);
      localStorage.removeItem("ppq");
    } catch (e) {}
    location.reload();
  });
  const confirmDlg = $("#confirm");
  confirmDlg.addEventListener("close", () => {
    const val = confirmDlg.returnValue;
    confirmDlg.returnValue = "";
    if (val !== "sell") return;
    sellable().forEach((p) => sell(p.id));
    beep(560, 0.12, "triangle", 0.04);
    auto();
    save();
    render();
  });
  const MLS = matchMedia("all");
  const closePanel = () => document.documentElement.classList.remove("pn-open");
  $("#pclose").onclick = closePanel;
  $(".view").addEventListener("click", closePanel);
  addEventListener("keydown", (e) => {
    if (e.key === "Escape") closePanel();
  });
  document.querySelectorAll(".tabs button").forEach(
    (b) =>
      (b.onclick = () => {
        const root = document.documentElement,
          mobile = MLS.matches;
        if (
          mobile &&
          root.classList.contains("pn-open") &&
          tab === b.dataset.tab
        ) {
          root.classList.remove("pn-open");
          return;
        }
        if (mobile) root.classList.add("pn-open");
        tab = b.dataset.tab;
        document
          .querySelectorAll(".tabs button")
          .forEach((o) => o.classList.toggle("on", o === b));
        render();
      }),
  );
  setInterval(save, 5000);
  const vw = $(".view"),
    stg = $(".stage"),
    de = document.documentElement;
  function resizeWorld() {
    const nw = Math.max(
        384,
        Math.min(576, Math.round(((innerWidth / innerHeight) * H) / 2) * 2),
      ),
      dpr = window.devicePixelRatio || 1,
      base = matchMedia("(pointer:coarse)").matches ? 3 : 4,
      cap = Math.max(1, Math.min(base, QP[Q].cap)),
      ns = Math.max(
        1,
        Math.min(cap, Math.round((innerHeight * 1.04 * dpr * 2) / H) / 2),
      );
    if (nw !== W || ns !== S || cv.width !== nw * ns) {
      W = nw;
      S = ns;
      cv.width = Math.round(W * S);
      cv.height = Math.round(H * S);
      x.imageSmoothingEnabled = false;
      bloomCv.width = Math.ceil(W / 3);
      bloomCv.height = Math.ceil(H / 3);
      Object.keys(texCache).forEach((k) => delete texCache[k]);
      br.forEach((b) => {
        b.x = Math.min(b.x, W - 24);
      });
      Object.keys(rt).forEach((k) => {
        rt[k].x = Math.min(rt[k].x, W - 12);
      });
    }
    document.documentElement.style.setProperty("--ar", (W / H).toFixed(4));
  }
  resizeWorld();
  addEventListener("resize", resizeWorld);
  function fit() {
    if (MLS.matches) {
      stg.style.width = "";
      return;
    }
    if (matchMedia("(orientation:portrait)").matches) {
      stg.style.width = "100%";
      return;
    }
    const w = Math.min(vw.clientWidth, (vw.clientHeight * W) / H);
    stg.style.width = Math.max(160, Math.floor(w)) + "px";
  }
  new ResizeObserver(fit).observe(vw);
  addEventListener("resize", fit);
  fit();
  const toggleFs = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else {
        await de.requestFullscreen();
        try {
          await screen.orientation.lock("landscape");
        } catch (e) {}
      }
    } catch (e) {}
  };
  const goFull = async () => {
    try {
      if (!document.fullscreenElement && de.requestFullscreen)
        await de.requestFullscreen();
    } catch (e) {}
    try {
      await screen.orientation.lock("landscape");
    } catch (e) {}
  };
  $("#rotbtn").onclick = goFull;
  let autoFs = false;
  addEventListener(
    "pointerdown",
    (e) => {
      if (autoFs || !matchMedia("(pointer:coarse)").matches) return;
      autoFs = true;
      if (e.target.closest && e.target.closest("#rotbtn,[data-a=s-fs]")) return;
      goFull();
    },
    { passive: true },
  );
  MLS.addEventListener &&
    MLS.addEventListener("change", () => {
      if (!MLS.matches) document.documentElement.classList.remove("pn-open");
      fit();
    });
  document.addEventListener("fullscreenchange", () => {
    fit();
    if (tab === "settings") render();
  });
  addEventListener("pagehide", save);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) save();
  });
  const away = Math.max(
    0,
    Math.min(3600, (Date.now() - (G.t || Date.now())) / 1000),
  );
  if (away > 60 && G.eq.length) {
    const g = Math.floor(idle() * away * 0.2);
    if (g > 0) {
      G.coins += g;
      ov.className = "";
      ov.innerHTML = `<div class="ovb">WELCOME BACK!<br><br>Your pets earned<br><b style="color:#ffd166">$${fmt(g)}</b><br>while you were away<br><br><button data-a="close">COLLECT</button></div>`;
    }
  }
  syncFps();
  render();
  requestAnimationFrame(loop);
})();
