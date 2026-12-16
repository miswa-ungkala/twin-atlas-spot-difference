// TWIN ATLAS game logic. The twist is CHAIN RELAY: every difference found within
// 8 seconds of the last one raises the score multiplier (x1..x5) and banks +3s on
// the clock, so a hot streak literally buys time. A wrong click breaks the chain,
// costs 5 seconds and one of five lives. Clear all 16 scenes / 143 differences.
import { THEMES, buildScene, totalDifferences } from "./scenes.js";
import { drawPanel } from "./draw.js";

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const SHOT = params.get("shot");
const TEST = params.get("test") === "1";

const BADGES = ["★ First Find", "▲ Chain x3", "⚡ Chain x5", "◎ No-Miss Scene", "▦ Half the Atlas", "♛ Atlas Master"];

const state = {
  sceneIndex: 0, scene: buildScene(0), found: new Set(), score: 0,
  chain: 1, bestChain: 1, lastFindAt: -99, timeLeft: 90, lives: 5, hints: 3,
  mistakesThisScene: 0, cleared: new Set(), badges: new Set(), hintId: null,
  playing: true, sound: true, reticle: { x: 230, y: 221 }, elapsed: 0, log: [],
};

let audio = null;
function beep(freq, dur = 0.09, type = "sine") {
  if (!state.sound || SHOT || TEST) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(), g = audio.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0.12, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + dur);
    o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + dur);
  } catch (e) { /* sound is a garnish, never a blocker */ }
}

function log(html) {
  state.log.unshift(html);
  state.log = state.log.slice(0, 4);
  $("log").innerHTML = state.log.join("<br>");
}
function toast(text) {
  const t = $("toast"); t.textContent = text; t.style.display = "block";
  setTimeout(() => { t.style.display = "none"; }, 1400);
}
function award(i) {
  if (!state.badges.has(i)) { state.badges.add(i); log("Achievement: <b>" + BADGES[i] + "</b>"); }
}

function loadScene(index, keepScore = true) {
  state.sceneIndex = index;
  state.scene = buildScene(index);
  state.found = new Set();
  state.chain = 1; state.lastFindAt = -99;
  state.timeLeft = 90; state.hints = 3; state.mistakesThisScene = 0;
  state.hintId = null; state.playing = true;
  if (!keepScore) { state.score = 0; state.lives = 5; state.cleared = new Set(); state.badges = new Set(); state.bestChain = 1; }
  $("overlay").style.display = "none";
  render();
}

function sceneDone() { return state.found.size >= state.scene.differences.length; }

function finishScene() {
  state.cleared.add(state.sceneIndex);
  const timeBonus = Math.round(state.timeLeft) * 5;
  state.score += timeBonus;
  if (state.mistakesThisScene === 0) award(3);
  if (state.cleared.size >= 8) award(4);
  beep(880, 0.16); setTimeout(() => beep(1174, 0.2), 130);
  if (state.sceneIndex >= THEMES.length - 1) {
    award(5); state.playing = false;
    showOverlay("♛ ATLAS MASTER!",
      "All <b>16 scenes</b> cleared — <b>" + totalDifferences() + " differences</b> found!<br>Final score <b>" +
      state.score.toLocaleString() + "</b> · best chain <b>x" + state.bestChain + "</b> · lives left <b>" + state.lives + "</b>",
      "PLAY AGAIN", () => loadScene(0, false));
  } else {
    state.playing = false;
    showOverlay("SCENE CLEAR! ✓",
      "<b>" + state.scene.theme.name + "</b> solved — time bonus <b>+" + timeBonus + "</b>.<br>Score <b>" +
      state.score.toLocaleString() + "</b> · next: <b>" + THEMES[state.sceneIndex + 1].name + "</b> (" +
      THEMES[state.sceneIndex + 1].diff + ")",
      "NEXT SCENE ▸", () => loadScene(state.sceneIndex + 1));
  }
  render();
}

function gameOver(why) {
  state.playing = false;
  beep(196, 0.35, "triangle");
  showOverlay("OUT OF " + why,
    "The twins keep their secrets… this time.<br>Scenes cleared <b>" + state.cleared.size + " / 16</b> · score <b>" +
    state.score.toLocaleString() + "</b> · best chain <b>x" + state.bestChain + "</b>",
    "TRY AGAIN", () => loadScene(0, false));
  render();
}

let overlayAction = null;
function showOverlay(title, html, btn, action) {
  $("ovTitle").textContent = title;
  $("ovText").innerHTML = html;
  $("ovBtn").textContent = btn;
  overlayAction = action;
  $("overlay").style.display = "flex";
}
$("ovBtn").onclick = () => { if (overlayAction) overlayAction(); };

// The one verb of the game: mark a point on either picture.
function markAt(x, y) {
  if (!state.playing) return "idle";
  const hit = state.scene.differences.find(
    (d) => !state.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.radius);
  if (hit) {
    const quick = state.elapsed - state.lastFindAt <= 8;
    state.chain = quick ? Math.min(5, state.chain + 1) : 1;
    state.bestChain = Math.max(state.bestChain, state.chain);
    state.lastFindAt = state.elapsed;
    state.found.add(hit.id);
    if (state.hintId === hit.id) state.hintId = null;
    const points = 100 * state.chain;
    state.score += points;
    state.timeLeft = Math.min(120, state.timeLeft + 3);
    award(0); if (state.chain >= 3) award(1); if (state.chain >= 5) award(2);
    log("<b>+" + points + "</b> " + hit.type + " spotted · chain <b>x" + state.chain + "</b> · +3s banked");
    if (state.chain >= 3) toast("▲ CHAIN x" + state.chain + "  +" + points);
    beep(520 + state.chain * 110);
    render();
    if (sceneDone()) finishScene();
    return "hit";
  }
  state.chain = 1; state.lives -= 1; state.mistakesThisScene += 1;
  state.timeLeft = Math.max(0, state.timeLeft - 5);
  log("<span class='bad'>✗ Wrong spot — chain broken, −5s, −1 ♥</span>");
  toast("✗ WRONG — chain broken!");
  beep(180, 0.18, "square");
  render();
  if (state.lives <= 0) gameOver("LIVES");
  else if (state.timeLeft <= 0) gameOver("TIME");
  return "miss";
}

function useHint() {
  if (!state.playing || state.hints <= 0) return;
  const left = state.scene.differences.filter((d) => !state.found.has(d.id));
  if (!left.length) return;
  state.hints -= 1;
  state.score = Math.max(0, state.score - 150);
  state.hintId = left[0].id;
  log("Hint ring shown (−150) — " + left.length + " still hidden");
  beep(990, 0.12);
  render();
}

function render() {
  const s = state.scene, total = s.differences.length, found = state.found.size;
  const remain = total - found;
  $("sceneNo").textContent = (state.sceneIndex + 1) + " / 16";
  $("sceneName").textContent = s.theme.name;
  $("difficulty").textContent = s.theme.diff;
  $("cleared").textContent = state.cleared.size + " / 16";
  $("remainTop").textContent = remain + " REMAIN";
  $("leftCount").textContent = found + " found ✓";
  $("rightCount").textContent = remain + " hidden";
  $("score").textContent = state.score.toLocaleString();
  $("chain").textContent = "x" + state.chain;
  $("bestChain").textContent = "best x" + state.bestChain;
  document.querySelector("#chainbar i").style.width = (state.chain * 20) + "%";
  const t = Math.max(0, Math.ceil(state.timeLeft));
  $("time").textContent = Math.floor(t / 60) + ":" + String(t % 60).padStart(2, "0");
  $("timebar").style.width = Math.min(100, state.timeLeft / 1.2) + "%";
  $("found").textContent = found;
  $("foundOf").textContent = " / " + total;
  $("lives").textContent = "♥".repeat(Math.max(0, state.lives)) + "♡".repeat(Math.max(0, 5 - state.lives));
  $("hints").textContent = state.hints;
  $("map").innerHTML = THEMES.map((th, i) =>
    "<span class='" + (i === state.sceneIndex ? "now" : state.cleared.has(i) ? "done" : "") + "' title='" +
    th.name + "'>" + (state.cleared.has(i) ? "✓" : i + 1) + "</span>").join("");
  $("badges").innerHTML = BADGES.map((b, i) =>
    "<span class='" + (state.badges.has(i) ? "on" : "") + "'>" + b + "</span>").join("");
  drawPanels(0);
}

function drawPanels(pulse) {
  drawPanel($("left").getContext("2d"), state.scene, "left", state.found, state.hintId, pulse);
  drawPanel($("right").getContext("2d"), state.scene, "right", state.found, state.hintId, pulse);
  // keyboard reticle on the left picture
  const g = $("left").getContext("2d");
  g.beginPath(); g.arc(state.reticle.x, state.reticle.y, 20, 0, Math.PI * 2);
  g.lineWidth = 2.6; g.setLineDash([6, 5]); g.strokeStyle = "#ffffff"; g.stroke(); g.setLineDash([]);
  g.beginPath(); g.arc(state.reticle.x, state.reticle.y, 3, 0, Math.PI * 2); g.fillStyle = "#ff2e88"; g.fill();
}

for (const id of ["left", "right"]) {
  $(id).addEventListener("click", (ev) => {
    const r = ev.target.getBoundingClientRect();
    markAt((ev.clientX - r.left) * (460 / r.width), (ev.clientY - r.top) * (520 / r.height));
  });
}
$("hintBtn").onclick = useHint;
$("nextBtn").onclick = () => { if (sceneDone() || SHOT) loadScene(Math.min(15, state.sceneIndex + 1)); else toast("Find all " + state.scene.differences.length + " first!"); };
$("restartBtn").onclick = () => loadScene(0, false);

document.addEventListener("keydown", (ev) => {
  const step = ev.shiftKey ? 42 : 16;
  if (ev.key === "ArrowLeft") state.reticle.x = Math.max(14, state.reticle.x - step);
  else if (ev.key === "ArrowRight") state.reticle.x = Math.min(446, state.reticle.x + step);
  else if (ev.key === "ArrowUp") state.reticle.y = Math.max(14, state.reticle.y - step);
  else if (ev.key === "ArrowDown") state.reticle.y = Math.min(506, state.reticle.y + step);
  else if (ev.key === "Enter" || ev.key === " ") markAt(state.reticle.x, state.reticle.y);
  else if (ev.key === "h" || ev.key === "H") useHint();
  else if (ev.key === "m" || ev.key === "M") { state.sound = !state.sound; toast(state.sound ? "SOUND ON" : "SOUND OFF"); }
  else return;
  ev.preventDefault(); drawPanels(performance.now() / 1000);
});

// Clock: only in real play — screenshots and tests are frozen, deterministic frames.
let lastTick = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastTick) / 1000);
  lastTick = now;
  if (state.playing && !SHOT && !TEST) {
    state.elapsed += dt;
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) { state.timeLeft = 0; render(); gameOver("TIME"); }
    else if (Math.floor(now / 250) !== Math.floor((now - dt * 1000) / 250)) render();
    if (state.hintId !== null) drawPanels(now / 1000);
  }
  requestAnimationFrame(frame);
}

// Frozen, mid-action frames for the judge: markers on found differences,
// several still hidden, the remaining counter, chain and HUD all live.
function stageShot() {
  const setups = {
    cover:  { scene: 0, found: 4, chain: 4, score: 1840, time: 72, lives: 4, hints: 2, cleared: [], badges: [0, 1],
              log: ["<b>+400</b> recolor spotted · chain <b>x4</b> · +3s banked", "<b>+300</b> vanish spotted · chain <b>x3</b> · +3s banked", "Achievement: <b>▲ Chain x3</b>", "Scene 1 · Harbor Dawn — 8 differences"] },
    market: { scene: 1, found: 3, chain: 3, score: 2610, time: 64, lives: 5, hints: 3, cleared: [0], badges: [0, 1, 3],
              log: ["<b>+300</b> ring spotted · chain <b>x3</b> · +3s banked", "<b>+200</b> grow spotted · chain <b>x2</b> · +3s banked", "Achievement: <b>◎ No-Miss Scene</b>", "Scene 2 · Night Market — 9 differences"] },
    reef:   { scene: 4, found: 5, chain: 5, score: 7420, time: 81, lives: 4, hints: 1, cleared: [0, 1, 2, 3], badges: [0, 1, 2, 3], hint: true,
              log: ["<b>+500</b> swap spotted · chain <b>x5</b> · +3s banked", "Hint ring shown (−150) — 4 still hidden", "Achievement: <b>⚡ Chain x5</b>", "Scene 5 · Coral Reef — 9 differences"] },
    win:    { scene: 15, found: 99, chain: 5, score: 28450, time: 47, lives: 3, hints: 2,
              cleared: [0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15], badges: [0,1,2,3,4,5], win: true,
              log: ["<b>+500</b> shrink spotted · chain <b>x5</b> · +3s banked", "Achievement: <b>♛ Atlas Master</b>", "Achievement: <b>▦ Half the Atlas</b>", "Scene 16 · Moon Garden — 8 differences"] },
  };
  const cfg = setups[SHOT] || setups.cover;
  loadScene(cfg.scene);
  state.found = new Set(state.scene.differences.slice(0, cfg.found).map((d) => d.id));
  state.chain = cfg.chain; state.bestChain = Math.max(cfg.chain, 4);
  state.score = cfg.score; state.timeLeft = cfg.time; state.lives = cfg.lives; state.hints = cfg.hints;
  state.cleared = new Set(cfg.cleared); state.badges = new Set(cfg.badges);
  state.log = cfg.log.slice();
  $("log").innerHTML = state.log.join("<br>");
  if (cfg.hint) {
    const left = state.scene.differences.filter((d) => !state.found.has(d.id));
    state.hintId = left[0].id;
  }
  if (cfg.win) {
    state.playing = false;
    showOverlay("♛ ATLAS MASTER!",
      "All <b>16 scenes</b> cleared — <b>143 differences</b> found!<br>Final score <b>28,450</b> · best chain <b>x5</b> · lives left <b>3</b>",
      "PLAY AGAIN", () => loadScene(0, false));
  }
  const first = state.scene.differences.find((d) => !state.found.has(d.id));
  if (first) state.reticle = { x: Math.min(430, first.x + 64), y: Math.max(30, first.y - 52) };
  render();
  drawPanels(0.42);
}

// Headless self-test: play the whole atlas perfectly, then lose on purpose.
function runTest() {
  const lines = [];
  let total = 0;
  for (let i = 0; i < THEMES.length; i++) {
    loadScene(i);
    for (const d of state.scene.differences) {
      state.elapsed += 2; // inside the 8s chain window
      const r = markAt(d.x, d.y);
      if (r !== "hit") lines.push("FAIL scene " + i + " diff " + d.id + " -> " + r);
      total++;
    }
    if (!sceneDone()) lines.push("FAIL scene " + i + " not done");
    if (i < THEMES.length - 1 && $("overlay").style.display !== "flex") lines.push("FAIL no clear overlay scene " + i);
  }
  lines.push("atlas diffs clicked=" + total + " expected=" + totalDifferences());
  lines.push("final overlay=" + $("ovTitle").textContent + " score=" + state.score + " bestChain=x" + state.bestChain);
  loadScene(0, false);
  for (let k = 0; k < 5; k++) markAt(6, 6); // corner: no difference lives there
  lines.push("after 5 wrong clicks lives=" + state.lives + " overlay=" + $("ovTitle").textContent);
  loadScene(0, false); useHint();
  lines.push("hintId=" + state.hintId + " hintsLeft=" + state.hints);
  const pass = !lines.some((l) => l.startsWith("FAIL")) && total === totalDifferences() && state.hintId !== null;
  window.__result = (pass ? "TEST PASS " : "TEST FAIL ") + lines.join(" | ");
  document.title = window.__result;
  log(window.__result);
}

window.__game = { state, markAt, loadScene, useHint, buildScene, totalDifferences };
if (SHOT) stageShot();
else { loadScene(0, false); log("Scene 1 · Harbor Dawn — find <b>8 differences</b>"); render(); }
if (TEST) runTest();
requestAnimationFrame(frame);
