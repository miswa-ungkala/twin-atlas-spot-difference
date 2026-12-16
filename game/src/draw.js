// TWIN ATLAS painter: every object is a bold flat silhouette with a dark outline,
// drawn from primitives so a difference (colour, size, shape, a ring, a missing
// object) stays obvious even when the whole cover is shrunk to thumbnail size.
import { PANEL_W, PANEL_H, rng } from "./scenes.js";

const INK = "#1d2333";

function circ(g, x, y, r, fill) {
  g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2);
  g.fillStyle = fill; g.fill(); g.lineWidth = 2.4; g.strokeStyle = INK; g.stroke();
}
function rect(g, x, y, w, h, fill) {
  g.beginPath(); g.rect(x, y, w, h);
  g.fillStyle = fill; g.fill(); g.lineWidth = 2.4; g.strokeStyle = INK; g.stroke();
}
function tri(g, x1, y1, x2, y2, x3, y3, fill) {
  g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.lineTo(x3, y3); g.closePath();
  g.fillStyle = fill; g.fill(); g.lineWidth = 2.4; g.strokeStyle = INK; g.stroke();
}
function line(g, x1, y1, x2, y2, w = 3.4, col = INK) {
  g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2);
  g.lineWidth = w; g.strokeStyle = col; g.lineCap = "round"; g.stroke();
}

// One painter per object kind. s = half-size in px, c = its main colour.
const PAINTERS = {
  boat(g, s, c) { tri(g, -s, s * .5, s, s * .5, s * .6, s); tri(g, -s, s * .5, -s * .6, s, s * .6, s, c); line(g, 0, s * .5, 0, -s); tri(g, 0, -s, 0, s * .3, s * .75, s * .3, "#ffffff"); },
  lighthouse(g, s, c) { rect(g, -s * .45, -s * .2, s * .9, s * 1.2, "#ffffff"); rect(g, -s * .45, s * .15, s * .9, s * .32, c); rect(g, -s * .45, s * .72, s * .9, s * .3, c); rect(g, -s * .55, -s * .75, s * 1.1, s * .55, c); circ(g, 0, -s * .48, s * .2, "#ffe66d"); },
  gull(g, s, c) { line(g, -s, 0, -s * .1, -s * .55, 4, c); line(g, -s * .1, -s * .55, s * .35, 0, 4, c); circ(g, s * .55, -s * .15, s * .34, "#ffffff"); tri(g, s * .8, -s * .15, s * 1.15, -s * .02, s * .8, s * .08, "#ff9f1c"); },
  bird(g, s, c) { circ(g, 0, 0, s * .62, c); circ(g, s * .5, -s * .45, s * .38, c); tri(g, s * .8, -s * .45, s * 1.2, -s * .3, s * .8, -s * .18, "#ff9f1c"); circ(g, s * .58, -s * .52, s * .09, INK); tri(g, -s * .5, 0, -s * 1.05, -s * .45, -s * .95, s * .35, c); },
  buoy(g, s, c) { tri(g, -s * .6, s * .8, s * .6, s * .8, 0, -s * .8, c); rect(g, -s * .42, -s * .05, s * .84, s * .3, "#ffffff"); circ(g, 0, -s * .85, s * .18, "#ffe66d"); },
  house(g, s, c) { rect(g, -s * .75, -s * .1, s * 1.5, s * 1.1, "#fff4e0"); tri(g, -s * .95, -s * .1, s * .95, -s * .1, 0, -s * .95, c); rect(g, -s * .22, s * .35, s * .44, s * .65, c); circ(g, s * .48, s * .3, s * .2, "#ffe66d"); },
  cabin(g, s, c) { rect(g, -s * .8, -s * .05, s * 1.6, s * 1.05, "#a9744f"); tri(g, -s, -s * .05, s, -s * .05, 0, -s * .9, c); rect(g, s * .35, -s * .95, s * .3, s * .55, "#7a4a2b"); circ(g, -s * .4, s * .4, s * .22, "#ffe66d"); },
  flag(g, s, c) { line(g, -s * .6, -s, -s * .6, s, 4); tri(g, -s * .6, -s, s * .9, -s * .62, -s * .6, -s * .22, c); circ(g, -s * .6, -s, s * .14, "#ffe66d"); },
  lantern(g, s, c) { line(g, 0, -s, 0, -s * .65); g.beginPath(); g.ellipse(0, 0, s * .72, s * .85, 0, 0, Math.PI * 2); g.fillStyle = c; g.fill(); g.lineWidth = 2.4; g.strokeStyle = INK; g.stroke(); line(g, -s * .35, -s * .72, -s * .35, s * .72, 2); line(g, s * .35, -s * .72, s * .35, s * .72, 2); line(g, 0, s * .85, 0, s * 1.1, 3, "#ffe66d"); },
  stall(g, s, c) { rect(g, -s * .8, s * .05, s * 1.6, s * .95, "#fff4e0"); tri(g, -s, s * .05, s, s * .05, s * .7, -s * .7, c); tri(g, -s, s * .05, -s * .7, -s * .7, 0, -s * .7, "#ffffff"); tri(g, 0, s * .05, 0, -s * .7, s * .7, -s * .7, "#ffffff"); circ(g, -s * .4, s * .5, s * .2, c); circ(g, s * .25, s * .5, s * .2, "#2a9d8f"); },
  star(g, s, c) { g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? s * .45 : s; const a = -Math.PI / 2 + i * Math.PI / 5; const x = Math.cos(a) * r, y = Math.sin(a) * r; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath(); g.fillStyle = c; g.fill(); g.lineWidth = 2.4; g.strokeStyle = INK; g.stroke(); },
  cat(g, s, c) { circ(g, 0, s * .25, s * .62, c); circ(g, 0, -s * .45, s * .48, c); tri(g, -s * .45, -s * .7, -s * .15, -s * .75, -s * .4, -s * 1.1, c); tri(g, s * .45, -s * .7, s * .15, -s * .75, s * .4, -s * 1.1, c); circ(g, -s * .18, -s * .48, s * .08, INK); circ(g, s * .18, -s * .48, s * .08, INK); line(g, s * .55, s * .6, s * 1.05, s * .05, 4.5, c); },
  kite(g, s, c) { tri(g, 0, -s, s * .7, 0, 0, s, c); tri(g, 0, -s, -s * .7, 0, 0, s, "#ffffff"); line(g, 0, s, -s * .35, s * 1.35, 2.4); circ(g, -s * .2, s * 1.18, s * .13, c); },
  lamp(g, s, c) { line(g, 0, -s * .4, 0, s, 4.5); circ(g, 0, -s * .62, s * .42, "#ffe66d"); tri(g, -s * .55, -s * .85, s * .55, -s * .85, 0, -s * 1.2, c); rect(g, -s * .4, s * .92, s * .8, s * .16, INK); },
  pine(g, s, c) { tri(g, -s * .8, s * .35, s * .8, s * .35, 0, -s * .55, c); tri(g, -s * .62, -s * .15, s * .62, -s * .15, 0, -s * 1.05, c); rect(g, -s * .14, s * .35, s * .28, s * .6, "#7a4a2b"); },
  tree(g, s, c) { rect(g, -s * .14, s * .1, s * .28, s * .9, "#7a4a2b"); circ(g, 0, -s * .35, s * .72, c); circ(g, -s * .55, s * .05, s * .45, c); circ(g, s * .55, s * .05, s * .45, c); circ(g, -s * .3, -s * .5, s * .13, "#e63946"); circ(g, s * .35, -s * .2, s * .13, "#e63946"); },
  snowman(g, s, c) { circ(g, 0, s * .45, s * .62, "#ffffff"); circ(g, 0, -s * .45, s * .45, "#ffffff"); rect(g, -s * .5, -s * .95, s, s * .16, INK); rect(g, -s * .32, -s * 1.3, s * .64, s * .4, c); tri(g, 0, -s * .45, s * .55, -s * .35, 0, -s * .3, "#ff9f1c"); circ(g, -s * .16, -s * .58, s * .07, INK); circ(g, s * .16, -s * .58, s * .07, INK); },
  sled(g, s, c) { rect(g, -s * .85, s * .25, s * 1.7, s * .3, c); line(g, -s * .9, s * .85, s * .9, s * .85, 4); line(g, -s * .6, s * .55, -s * .6, s * .85, 3.4); line(g, s * .6, s * .55, s * .6, s * .85, 3.4); circ(g, 0, -s * .25, s * .42, "#ffffff"); },
  palm(g, s, c) { line(g, 0, s, s * .25, -s * .35, 6, "#a9744f"); for (const a of [-2.6, -1.9, -1.2, -0.5, 0.1]) line(g, s * .25, -s * .35, s * .25 + Math.cos(a) * s * .95, -s * .35 + Math.sin(a) * s * .6, 4.5, c); circ(g, s * .12, -s * .22, s * .16, "#7a4a2b"); circ(g, s * .42, -s * .2, s * .16, "#7a4a2b"); },
  camel(g, s, c) { g.beginPath(); g.ellipse(0, 0, s * .85, s * .5, 0, 0, Math.PI * 2); g.fillStyle = c; g.fill(); g.lineWidth = 2.4; g.strokeStyle = INK; g.stroke(); circ(g, -s * .25, -s * .5, s * .34, c); circ(g, s * .3, -s * .5, s * .34, c); line(g, s * .75, -s * .2, s * 1.0, -s * .85, 6, c); circ(g, s * 1.05, -s * .9, s * .24, c); line(g, -s * .55, s * .4, -s * .55, s * 1.0, 4.5, c); line(g, s * .55, s * .4, s * .55, s * 1.0, 4.5, c); },
  tent(g, s, c) { tri(g, -s, s * .9, s, s * .9, 0, -s * .85, c); tri(g, -s * .32, s * .9, s * .32, s * .9, 0, -s * .1, INK); tri(g, 0, -s * .85, s * .55, -s * .62, 0, -s * .4, "#ffe66d"); },
  cactus(g, s, c) { rect(g, -s * .28, -s, s * .56, s * 2, c); rect(g, -s * .85, -s * .45, s * .34, s * .75, c); rect(g, s * .51, -s * .7, s * .34, s * .8, c); circ(g, 0, -s * 1.05, s * .2, "#f15bb5"); },
  sunFace(g, s, c) { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; line(g, Math.cos(a) * s * .72, Math.sin(a) * s * .72, Math.cos(a) * s * 1.05, Math.sin(a) * s * 1.05, 4, c); } circ(g, 0, 0, s * .68, "#ffe66d"); circ(g, -s * .24, -s * .12, s * .09, INK); circ(g, s * .24, -s * .12, s * .09, INK); g.beginPath(); g.arc(0, s * .12, s * .32, 0.15 * Math.PI, 0.85 * Math.PI); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); },
  jar(g, s, c) { g.beginPath(); g.ellipse(0, s * .2, s * .62, s * .78, 0, 0, Math.PI * 2); g.fillStyle = c; g.fill(); g.lineWidth = 2.4; g.strokeStyle = INK; g.stroke(); rect(g, -s * .38, -s * .85, s * .76, s * .3, "#7a4a2b"); line(g, -s * .55, s * .2, s * .55, s * .2, 3, "#ffffff"); },
  fish(g, s, c) { g.beginPath(); g.ellipse(-s * .1, 0, s * .8, s * .48, 0, 0, Math.PI * 2); g.fillStyle = c; g.fill(); g.lineWidth = 2.4; g.strokeStyle = INK; g.stroke(); tri(g, s * .55, 0, s * 1.1, -s * .55, s * 1.1, s * .55, c); circ(g, -s * .5, -s * .12, s * .11, "#ffffff"); circ(g, -s * .5, -s * .12, s * .055, INK); line(g, -s * .15, -s * .42, -s * .15, s * .42, 3, "#ffffff"); },
  coral(g, s, c) { line(g, 0, s, 0, -s * .4, 7, c); line(g, 0, s * .2, -s * .65, -s * .55, 6, c); line(g, 0, -s * .1, s * .65, -s * .85, 6, c); circ(g, 0, -s * .5, s * .18, c); circ(g, -s * .7, -s * .62, s * .16, c); circ(g, s * .7, -s * .92, s * .16, c); },
  shell(g, s, c) { g.beginPath(); g.arc(0, s * .55, s * .85, Math.PI, 0); g.closePath(); g.fillStyle = c; g.fill(); g.lineWidth = 2.4; g.strokeStyle = INK; g.stroke(); for (const a of [-0.9, -0.45, 0, 0.45, 0.9]) line(g, 0, s * .55, Math.sin(a) * s * .8, s * .55 - Math.cos(a) * s * .8, 2.2); },
  turtle(g, s, c) { g.beginPath(); g.ellipse(0, s * .1, s * .85, s * .58, 0, 0, Math.PI * 2); g.fillStyle = c; g.fill(); g.lineWidth = 2.4; g.strokeStyle = INK; g.stroke(); circ(g, s * .95, -s * .1, s * .3, "#8fd07a"); circ(g, 0, s * .05, s * .34, "#ffffff"); line(g, -s * .6, s * .6, -s * .85, s * .95, 5, "#8fd07a"); line(g, s * .55, s * .6, s * .8, s * .95, 5, "#8fd07a"); },
  bubble(g, s, c) { circ(g, 0, 0, s * .8, "rgba(200,240,255,0.55)"); circ(g, -s * .3, -s * .3, s * .2, "#ffffff"); circ(g, s * .75, s * .55, s * .34, "rgba(200,240,255,0.55)"); },
  starfish(g, s, c) { PAINTERS.star(g, s, c); circ(g, 0, 0, s * .16, "#ffffff"); circ(g, 0, -s * .55, s * .1, "#ffffff"); circ(g, -s * .5, s * .35, s * .1, "#ffffff"); circ(g, s * .5, s * .35, s * .1, "#ffffff"); },
  bench(g, s, c) { rect(g, -s * .9, -s * .35, s * 1.8, s * .22, c); rect(g, -s * .9, s * .05, s * 1.8, s * .22, c); line(g, -s * .7, s * .27, -s * .7, s * .9, 4.5); line(g, s * .7, s * .27, s * .7, s * .9, 4.5); },
  squirrel(g, s, c) { circ(g, -s * .1, s * .3, s * .55, c); circ(g, s * .35, -s * .35, s * .38, c); g.beginPath(); g.arc(-s * .75, -s * .25, s * .5, Math.PI * .6, Math.PI * 1.9); g.lineWidth = s * .34; g.strokeStyle = c; g.stroke(); circ(g, s * .45, -s * .42, s * .08, INK); circ(g, s * .55, s * .45, s * .2, "#7a4a2b"); },
  mushroom(g, s, c) { rect(g, -s * .3, -s * .05, s * .6, s * .95, "#fff4e0"); g.beginPath(); g.arc(0, -s * .05, s * .9, Math.PI, 0); g.closePath(); g.fillStyle = c; g.fill(); g.lineWidth = 2.4; g.strokeStyle = INK; g.stroke(); circ(g, -s * .4, -s * .45, s * .15, "#ffffff"); circ(g, s * .35, -s * .6, s * .13, "#ffffff"); },
  rocket(g, s, c) { g.beginPath(); g.ellipse(0, -s * .15, s * .48, s * .95, 0, 0, Math.PI * 2); g.fillStyle = "#ffffff"; g.fill(); g.lineWidth = 2.4; g.strokeStyle = INK; g.stroke(); tri(g, -s * .45, s * .35, -s * .95, s * .95, -s * .3, s * .8, c); tri(g, s * .45, s * .35, s * .95, s * .95, s * .3, s * .8, c); circ(g, 0, -s * .35, s * .24, "#8fd0ff"); tri(g, -s * .25, s * .8, s * .25, s * .8, 0, s * 1.25, "#ff9f1c"); },
  planet(g, s, c) { circ(g, 0, 0, s * .68, c); g.beginPath(); g.ellipse(0, s * .15, s * 1.15, s * .3, -0.35, 0, Math.PI * 2); g.lineWidth = s * .18; g.strokeStyle = "#ffe66d"; g.stroke(); circ(g, -s * .25, -s * .2, s * .16, "rgba(255,255,255,0.65)"); },
  satellite(g, s, c) { rect(g, -s * .35, -s * .35, s * .7, s * .7, "#cfd8e3"); rect(g, -s * 1.15, -s * .28, s * .75, s * .56, c); rect(g, s * .4, -s * .28, s * .75, s * .56, c); line(g, 0, s * .35, 0, s * .8, 3.4); circ(g, 0, s * .9, s * .14, "#e63946"); },
  alien(g, s, c) { g.beginPath(); g.ellipse(0, -s * .3, s * .62, s * .75, 0, 0, Math.PI * 2); g.fillStyle = c; g.fill(); g.lineWidth = 2.4; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.ellipse(-s * .28, -s * .35, s * .17, s * .26, 0.5, 0, Math.PI * 2); g.fillStyle = INK; g.fill(); g.beginPath(); g.ellipse(s * .28, -s * .35, s * .17, s * .26, -0.5, 0, Math.PI * 2); g.fillStyle = INK; g.fill(); rect(g, -s * .45, s * .45, s * .9, s * .55, "#4361ee"); },
  barn(g, s, c) { rect(g, -s * .85, -s * .25, s * 1.7, s * 1.2, c); tri(g, -s, -s * .25, s, -s * .25, 0, -s * .95, "#7a4a2b"); rect(g, -s * .35, s * .2, s * .7, s * .75, "#ffffff"); line(g, -s * .35, s * .2, s * .35, s * .95, 3); line(g, s * .35, s * .2, -s * .35, s * .95, 3); },
  cow(g, s, c) { g.beginPath(); g.ellipse(0, 0, s * .85, s * .55, 0, 0, Math.PI * 2); g.fillStyle = "#ffffff"; g.fill(); g.lineWidth = 2.4; g.strokeStyle = INK; g.stroke(); circ(g, -s * .3, -s * .15, s * .3, c); circ(g, s * .35, s * .2, s * .26, c); circ(g, s * .95, -s * .3, s * .36, "#ffffff"); circ(g, s * 1.02, -s * .18, s * .2, "#f7a8d8"); line(g, -s * .55, s * .5, -s * .55, s * 1.0, 4.5); line(g, s * .55, s * .5, s * .55, s * 1.0, 4.5); },
  sunflower(g, s, c) { line(g, 0, s, 0, -s * .25, 5, "#2f7d43"); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; circ(g, Math.cos(a) * s * .5, -s * .55 + Math.sin(a) * s * .5, s * .26, c); } circ(g, 0, -s * .55, s * .4, "#7a4a2b"); },
  tractor(g, s, c) { rect(g, -s * .95, -s * .15, s * 1.1, s * .55, c); rect(g, s * .05, -s * .85, s * .75, s * .8, c); rect(g, s * .16, -s * .74, s * .53, s * .45, "#bfe8ff"); circ(g, -s * .55, s * .55, s * .42, INK); circ(g, -s * .55, s * .55, s * .18, "#cfd8e3"); circ(g, s * .6, s * .68, s * .3, INK); circ(g, s * .6, s * .68, s * .13, "#cfd8e3"); },
  hen(g, s, c) { circ(g, -s * .1, s * .15, s * .62, "#ffffff"); circ(g, s * .5, -s * .4, s * .36, "#ffffff"); circ(g, s * .42, -s * .78, s * .16, c); circ(g, s * .62, -s * .78, s * .16, c); tri(g, s * .82, -s * .4, s * 1.15, -s * .28, s * .82, -s * .16, "#ff9f1c"); tri(g, -s * .65, 0, -s * 1.05, -s * .55, -s * .95, s * .3, c); },
  temple(g, s, c) { rect(g, -s * .9, s * .55, s * 1.8, s * .4, "#b8a888"); for (const dx of [-0.65, -0.22, 0.22, 0.65]) rect(g, s * dx - s * .11, -s * .35, s * .22, s * .9, "#e8dcc0"); tri(g, -s, -s * .35, s, -s * .35, 0, -s * 1.0, c); circ(g, 0, -s * .55, s * .16, "#ffe66d"); },
  parrot(g, s, c) { g.beginPath(); g.ellipse(0, 0, s * .5, s * .8, 0.25, 0, Math.PI * 2); g.fillStyle = c; g.fill(); g.lineWidth = 2.4; g.strokeStyle = INK; g.stroke(); circ(g, s * .32, -s * .72, s * .36, c); tri(g, s * .6, -s * .72, s * 1.0, -s * .5, s * .58, -s * .38, "#ff9f1c"); line(g, -s * .3, s * .7, -s * .65, s * 1.25, 6, "#4361ee"); circ(g, s * .4, -s * .8, s * .08, INK); },
  banana(g, s, c) { g.beginPath(); g.arc(0, -s * .35, s * .85, Math.PI * .15, Math.PI * .95); g.lineWidth = s * .42; g.strokeStyle = c; g.stroke(); g.beginPath(); g.arc(0, -s * .35, s * .85, Math.PI * .15, Math.PI * .95); g.lineWidth = 2.2; g.strokeStyle = INK; g.stroke(); },
  frog(g, s, c) { circ(g, 0, s * .25, s * .68, c); circ(g, -s * .42, -s * .42, s * .26, c); circ(g, s * .42, -s * .42, s * .26, c); circ(g, -s * .42, -s * .42, s * .12, "#ffffff"); circ(g, s * .42, -s * .42, s * .12, "#ffffff"); circ(g, -s * .42, -s * .42, s * .06, INK); circ(g, s * .42, -s * .42, s * .06, INK); g.beginPath(); g.arc(0, s * .25, s * .4, 0.2 * Math.PI, 0.8 * Math.PI); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); },
  flower(g, s, c) { line(g, 0, s, 0, -s * .1, 5, "#2f7d43"); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; circ(g, Math.cos(a) * s * .48, -s * .45 + Math.sin(a) * s * .48, s * .34, c); } circ(g, 0, -s * .45, s * .3, "#ffe66d"); },
  butterfly(g, s, c) { g.beginPath(); g.ellipse(-s * .55, -s * .3, s * .55, s * .38, -0.6, 0, Math.PI * 2); g.fillStyle = c; g.fill(); g.lineWidth = 2.2; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.ellipse(s * .55, -s * .3, s * .55, s * .38, 0.6, 0, Math.PI * 2); g.fillStyle = c; g.fill(); g.stroke(); g.beginPath(); g.ellipse(-s * .45, s * .4, s * .42, s * .3, 0.6, 0, Math.PI * 2); g.fillStyle = "#ffe66d"; g.fill(); g.stroke(); g.beginPath(); g.ellipse(s * .45, s * .4, s * .42, s * .3, -0.6, 0, Math.PI * 2); g.fillStyle = "#ffe66d"; g.fill(); g.stroke(); line(g, 0, -s * .7, 0, s * .75, 6, INK); },
  rock(g, s, c) { g.beginPath(); g.moveTo(-s * .9, s * .7); g.lineTo(-s * .55, -s * .35); g.lineTo(s * .1, -s * .8); g.lineTo(s * .8, -s * .2); g.lineTo(s * .95, s * .7); g.closePath(); g.fillStyle = c; g.fill(); g.lineWidth = 2.4; g.strokeStyle = INK; g.stroke(); line(g, -s * .55, -s * .35, s * .1, s * .7, 2.4, "rgba(255,255,255,0.6)"); },
  lollipop(g, s, c) { line(g, 0, s, 0, -s * .1, 5, "#ffffff"); circ(g, 0, -s * .5, s * .62, c); g.beginPath(); g.arc(0, -s * .5, s * .4, 0, Math.PI * 1.5); g.lineWidth = s * .16; g.strokeStyle = "#ffffff"; g.stroke(); g.beginPath(); g.arc(0, -s * .5, s * .18, Math.PI, Math.PI * 2.5); g.lineWidth = s * .13; g.strokeStyle = "#ffffff"; g.stroke(); },
  cupcake(g, s, c) { tri(g, -s * .7, -s * .05, s * .7, -s * .05, s * .45, s * .95, "#f4a261"); tri(g, -s * .7, -s * .05, -s * .45, s * .95, s * .45, s * .95, "#e07a3f"); circ(g, -s * .42, -s * .3, s * .42, c); circ(g, s * .42, -s * .3, s * .42, c); circ(g, 0, -s * .62, s * .46, c); circ(g, 0, -s * 1.02, s * .2, "#e63946"); },
  balloon(g, s, c) { g.beginPath(); g.ellipse(0, -s * .25, s * .72, s * .85, 0, 0, Math.PI * 2); g.fillStyle = c; g.fill(); g.lineWidth = 2.4; g.strokeStyle = INK; g.stroke(); tri(g, -s * .16, s * .55, s * .16, s * .55, 0, s * .8, c); line(g, 0, s * .8, -s * .25, s * 1.25, 2.4); circ(g, -s * .28, -s * .55, s * .16, "rgba(255,255,255,0.7)"); },
  building(g, s, c) { rect(g, -s * .62, -s, s * 1.24, s * 2, c); for (let r = 0; r < 3; r++) for (let col = 0; col < 2; col++) rect(g, -s * .42 + col * s * .55, -s * .78 + r * s * .58, s * .32, s * .36, "#ffe66d"); },
  umbrella(g, s, c) { g.beginPath(); g.arc(0, s * .1, s * .95, Math.PI, 0); g.closePath(); g.fillStyle = c; g.fill(); g.lineWidth = 2.4; g.strokeStyle = INK; g.stroke(); line(g, 0, -s * .85, 0, s * .85, 4); g.beginPath(); g.arc(s * .22, s * .85, s * .22, 0, Math.PI); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); },
  taxi(g, s, c) { rect(g, -s * .95, -s * .05, s * 1.9, s * .6, c); tri(g, -s * .55, -s * .05, s * .55, -s * .05, s * .3, -s * .62, c); rect(g, -s * .32, -s * .55, s * .64, s * .42, "#bfe8ff"); circ(g, -s * .55, s * .58, s * .3, INK); circ(g, s * .55, s * .58, s * .3, INK); rect(g, -s * .22, -s * .92, s * .44, s * .26, "#ffffff"); },
  sign(g, s, c) { line(g, 0, -s * .3, 0, s, 5, "#7a4a2b"); rect(g, -s * .9, -s * .95, s * 1.8, s * .68, c); circ(g, -s * .55, -s * .61, s * .13, "#ffffff"); line(g, -s * .25, -s * .61, s * .6, -s * .61, 4, "#ffffff"); },
  volcano(g, s, c) { tri(g, -s, s * .95, s, s * .95, s * .3, -s * .7, c); tri(g, -s, s * .95, -s * .3, -s * .7, s * .3, -s * .7, "#6b4a4a"); rect(g, -s * .34, -s * .88, s * .68, s * .24, "#ff5a3c"); line(g, 0, -s * .65, -s * .18, s * .3, 6, "#ff9f1c"); circ(g, s * .35, -s * 1.05, s * .22, "rgba(240,240,240,0.85)"); circ(g, s * .65, -s * 1.25, s * .3, "rgba(240,240,240,0.7)"); },
  crab(g, s, c) { g.beginPath(); g.ellipse(0, s * .15, s * .72, s * .5, 0, 0, Math.PI * 2); g.fillStyle = c; g.fill(); g.lineWidth = 2.4; g.strokeStyle = INK; g.stroke(); circ(g, -s * .95, -s * .45, s * .34, c); circ(g, s * .95, -s * .45, s * .34, c); circ(g, -s * .25, -s * .45, s * .13, "#ffffff"); circ(g, s * .25, -s * .45, s * .13, "#ffffff"); line(g, -s * .7, s * .5, -s * 1.05, s * .85, 4, c); line(g, s * .7, s * .5, s * 1.05, s * .85, 4, c); },
  moon(g, s, c) { circ(g, 0, 0, s * .8, c); circ(g, s * .42, -s * .28, s * .66, "rgba(20,16,51,0.92)"); circ(g, -s * .35, s * .3, s * .12, "rgba(0,0,0,0.18)"); },
  owl(g, s, c) { g.beginPath(); g.ellipse(0, 0, s * .62, s * .85, 0, 0, Math.PI * 2); g.fillStyle = c; g.fill(); g.lineWidth = 2.4; g.strokeStyle = INK; g.stroke(); circ(g, -s * .28, -s * .35, s * .26, "#ffffff"); circ(g, s * .28, -s * .35, s * .26, "#ffffff"); circ(g, -s * .28, -s * .35, s * .11, INK); circ(g, s * .28, -s * .35, s * .11, INK); tri(g, -s * .14, -s * .08, s * .14, -s * .08, 0, s * .14, "#ff9f1c"); g.beginPath(); g.ellipse(0, s * .45, s * .36, s * .4, 0, 0, Math.PI * 2); g.fillStyle = "rgba(255,255,255,0.55)"; g.fill(); },
  ghost() { /* a vanished object: the empty spot IS the difference */ },
};

export function drawObject(g, obj) {
  const paint = PAINTERS[obj.kind] || PAINTERS.star;
  g.save();
  g.translate(obj.x, obj.y);
  g.scale(obj.flip || 1, 1);
  paint(g, obj.size / 2 + 8, obj.color);
  g.restore();
  if (obj.ring) {
    g.beginPath(); g.arc(obj.x, obj.y, obj.size * 0.95, 0, Math.PI * 2);
    g.lineWidth = 5; g.strokeStyle = "#ffe66d"; g.stroke();
    g.beginPath(); g.arc(obj.x, obj.y, obj.size * 0.95, 0, Math.PI * 2);
    g.lineWidth = 1.8; g.strokeStyle = INK; g.stroke();
  }
}

// Painted backdrop: sky gradient, sun/moon disc, far silhouette band, ground,
// and seeded specks (stars, petals, bubbles) so panels feel like places.
export function drawBackdrop(g, scene) {
  const t = scene.theme;
  const grad = g.createLinearGradient(0, 0, 0, PANEL_H);
  grad.addColorStop(0, t.sky[0]); grad.addColorStop(1, t.sky[1]);
  g.fillStyle = grad; g.fillRect(0, 0, PANEL_W, PANEL_H);
  const rand = rng(scene.backdropSeed);
  circ(g, 392, 56, 30, t.sun);
  g.fillStyle = t.far;
  g.beginPath(); g.moveTo(0, 408);
  for (let x = 0; x <= PANEL_W; x += 46) g.lineTo(x, 372 + rand() * 52);
  g.lineTo(PANEL_W, PANEL_H); g.lineTo(0, PANEL_H); g.closePath(); g.fill();
  g.fillStyle = t.ground; g.fillRect(0, 464, PANEL_W, PANEL_H - 464);
  g.fillStyle = "rgba(255,255,255,0.75)";
  for (let i = 0; i < 42; i++) {
    const x = rand() * PANEL_W, y = rand() * 380, r = 1.4 + rand() * 2.2;
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }
  g.strokeStyle = "rgba(255,255,255,0.35)"; g.lineWidth = 3;
  g.beginPath(); g.moveTo(0, 486);
  for (let x = 0; x <= PANEL_W; x += 58) g.lineTo(x, 480 + rand() * 12);
  g.stroke();
}

// Draw one picture. side "right" swaps in the mutated objects.
export function drawPanel(g, scene, side, foundIds, hintId, pulse) {
  drawBackdrop(g, scene);
  const mutated = new Map(scene.differences.map((d) => [d.id, d.mutated]));
  for (const obj of scene.objects) {
    drawObject(g, side === "right" && mutated.has(obj.id) ? mutated.get(obj.id) : obj);
  }
  for (const d of scene.differences) {
    if (foundIds.has(d.id)) {
      g.beginPath(); g.arc(d.x, d.y, 34, 0, Math.PI * 2);
      g.lineWidth = 5; g.strokeStyle = "#2ee66b"; g.stroke();
      g.beginPath(); g.arc(d.x, d.y, 34, 0, Math.PI * 2);
      g.lineWidth = 1.6; g.strokeStyle = INK; g.stroke();
      circ(g, d.x + 26, d.y - 26, 11, "#2ee66b");
      line(g, d.x + 20, d.y - 26, d.x + 24, d.y - 21, 3, "#ffffff");
      line(g, d.x + 24, d.y - 21, d.x + 33, d.y - 32, 3, "#ffffff");
    } else if (d.id === hintId) {
      const r = 30 + Math.sin(pulse * 6) * 7;
      g.beginPath(); g.arc(d.x, d.y, r, 0, Math.PI * 2);
      g.lineWidth = 4; g.setLineDash([8, 6]); g.strokeStyle = "#ff2e88"; g.stroke(); g.setLineDash([]);
    }
  }
}
