// TWIN ATLAS scene factory: 16 hand-themed places, each built from a fixed seed so
// every player (and every screenshot) sees exactly the same pair of pictures.
// A scene is a list of bold, readable objects on a painted backdrop. The right-hand
// picture is the same list with a chosen few objects mutated; those mutations are
// the differences to find. No network, no wall clock, no free randomness.

export const PANEL_W = 460;
export const PANEL_H = 520;

// kind pools are per-theme so each place reads as itself at thumbnail size.
export const THEMES = [
  { name: "Harbor Dawn",      sky: ["#ffd98a", "#ff9e7a"], ground: "#2e7f9e", far: "#c96f4a", kinds: ["boat", "lighthouse", "gull", "buoy", "house", "flag"],        sun: "#fff3b0", diff: "Easy" },
  { name: "Night Market",     sky: ["#241b4d", "#4a2a72"], ground: "#33204f", far: "#1a1233", kinds: ["lantern", "stall", "star", "cat", "kite", "lamp"],            sun: "#f6ead2", diff: "Easy" },
  { name: "Alpine Village",   sky: ["#a8dcff", "#e8f7ff"], ground: "#eef6fb", far: "#7fa8c9", kinds: ["cabin", "pine", "snowman", "sled", "bird", "lamp"],           sun: "#ffffff", diff: "Easy" },
  { name: "Desert Oasis",     sky: ["#ffe3a3", "#ffb36b"], ground: "#e8b96a", far: "#c98a4b", kinds: ["palm", "camel", "tent", "cactus", "sunFace", "jar"],          sun: "#fff7cc", diff: "Medium" },
  { name: "Coral Reef",       sky: ["#0b5e7a", "#12a3b4"], ground: "#0a4a63", far: "#083c52", kinds: ["fish", "coral", "shell", "turtle", "bubble", "starfish"],     sun: "#bffcff", diff: "Medium" },
  { name: "Autumn Park",      sky: ["#ffd9a0", "#ffb27a"], ground: "#a85f33", far: "#7d4526", kinds: ["tree", "bench", "kite", "squirrel", "lamp", "mushroom"],      sun: "#fff0c0", diff: "Medium" },
  { name: "Space Dock",       sky: ["#0b1026", "#1d2a52"], ground: "#232c47", far: "#131a33", kinds: ["rocket", "planet", "star", "satellite", "alien", "flag"],     sun: "#dfe9ff", diff: "Medium" },
  { name: "Farm Morning",     sky: ["#bfe8ff", "#eafbe0"], ground: "#7fbf4d", far: "#5d9c3a", kinds: ["barn", "cow", "sunflower", "tractor", "hen", "tree"],         sun: "#fff6a8", diff: "Medium" },
  { name: "Snow Town",        sky: ["#cfe6ff", "#f4faff"], ground: "#ffffff", far: "#9db9d6", kinds: ["house", "snowman", "pine", "lamp", "sled", "bird"],           sun: "#ffffff", diff: "Hard" },
  { name: "Jungle Ruins",     sky: ["#9fe8b0", "#d8ffd0"], ground: "#2f7d43", far: "#1f5c30", kinds: ["temple", "parrot", "banana", "frog", "flower", "butterfly"],  sun: "#fff9b0", diff: "Hard" },
  { name: "Lighthouse Bay",   sky: ["#8fd0ff", "#dff4ff"], ground: "#2a7fb8", far: "#5b8fc4", kinds: ["lighthouse", "boat", "gull", "rock", "buoy", "house"],        sun: "#ffffff", diff: "Hard" },
  { name: "Candy Street",     sky: ["#ffd6f2", "#fff0fa"], ground: "#f7a8d8", far: "#d97ab8", kinds: ["lollipop", "cupcake", "house", "balloon", "cat", "flag"],     sun: "#fff3fb", diff: "Hard" },
  { name: "Rainy City",       sky: ["#5a6b8a", "#8a9bb8"], ground: "#3d4a63", far: "#2c3750", kinds: ["building", "umbrella", "taxi", "lamp", "cat", "sign"],        sun: "#dfe8f5", diff: "Hard" },
  { name: "Balloon Fair",     sky: ["#aee3ff", "#eafaff"], ground: "#8fd07a", far: "#6aa85c", kinds: ["balloon", "tent", "kite", "tree", "bird", "flag"],            sun: "#fff8c8", diff: "Expert" },
  { name: "Volcano Island",   sky: ["#ffb37a", "#ff7a5c"], ground: "#4a3436", far: "#332426", kinds: ["volcano", "palm", "rock", "crab", "boat", "flower"],          sun: "#ffe9a8", diff: "Expert" },
  { name: "Moon Garden",      sky: ["#141033", "#33255e"], ground: "#241a47", far: "#1a1238", kinds: ["moon", "flower", "owl", "mushroom", "star", "cat"],           sun: "#f2ecff", diff: "Expert" },
];

const PALETTE = ["#e63946", "#f4a261", "#e9c46a", "#2a9d8f", "#4361ee", "#9b5de5", "#f15bb5", "#00b4d8", "#80b918", "#ff7b00"];
const MUTATIONS = ["recolor", "vanish", "grow", "shrink", "swap", "ring"];

// mulberry32: tiny deterministic PRNG, same stream on every machine.
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Differences per scene climb 8 -> 9 -> 10 across the atlas: 143 in total.
export function diffCount(sceneIndex) {
  return 8 + (sceneIndex % 3);
}

export function totalDifferences() {
  return THEMES.reduce((sum, _t, i) => sum + diffCount(i), 0);
}

// Build one scene: backdrop seed, 24 placed objects, and the mutation list.
// Objects sit on a jittered 6x4 grid so nothing overlaps and every difference
// is big enough to click and to see in a 300px-wide thumbnail.
export function buildScene(sceneIndex) {
  const theme = THEMES[sceneIndex];
  const rand = rng(0x9e3779b9 ^ (sceneIndex * 2654435761));
  const objects = [];
  const cols = 6, rows = 4;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const kind = theme.kinds[Math.floor(rand() * theme.kinds.length)];
      objects.push({
        id: r * cols + c,
        kind,
        x: 44 + c * 74 + (rand() * 18 - 9),
        y: 88 + r * 108 + (rand() * 16 - 8),
        size: 30 + rand() * 14,
        color: PALETTE[Math.floor(rand() * PALETTE.length)],
        flip: rand() < 0.5 ? 1 : -1,
      });
    }
  }
  // Pick the mutated objects: shuffled ids, spread across the grid.
  const ids = objects.map((o) => o.id);
  for (let i = ids.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  const wanted = diffCount(sceneIndex);
  const chosen = ids.slice(0, wanted).sort((a, b) => a - b);
  const differences = chosen.map((id, k) => {
    const base = objects[id];
    const type = MUTATIONS[k % MUTATIONS.length];
    const mutated = { ...base };
    if (type === "recolor") {
      const others = PALETTE.filter((p) => p !== base.color);
      mutated.color = others[Math.floor(rand() * others.length)];
    } else if (type === "vanish") {
      mutated.kind = "ghost"; // drawn as nothing on the right picture
    } else if (type === "grow") {
      mutated.size = base.size * 1.55;
    } else if (type === "shrink") {
      mutated.size = base.size * 0.52;
    } else if (type === "swap") {
      const others = theme.kinds.filter((k2) => k2 !== base.kind);
      mutated.kind = others[Math.floor(rand() * others.length)];
    } else if (type === "ring") {
      mutated.ring = true;
    }
    return { id, type, x: base.x, y: base.y, radius: 36, mutated };
  });
  return { index: sceneIndex, theme, objects, differences, backdropSeed: 1234 + sceneIndex * 777 };
}
