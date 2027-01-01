"use strict";
const $ = (id) => document.getElementById(id),
  pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const icon = (id) => '<svg aria-hidden="true"><use href="#' + id + '"/></svg>';
const specials = {
  sweep: { key: "S", label: "Reverse sweep", duration: 0.67, reach: 242, height: 48, damage: 13 },
  roundhouse: { key: "R", label: "Roundhouse kick", duration: 0.73, reach: 265, height: 300, damage: 18 },
  fireball: { key: "F", label: "Fireball", duration: 0.74, height: 209, damage: 12 },
  flip: { key: "J", label: "Forward flip", duration: 0.98 },
  roll: { key: "B", label: "Triple barrel roll", duration: 1.26, reach: 171, height: 125, damage: 7 },
  flames: { key: "M", label: "Flame breath", duration: 1.12, reach: 470, height: 290, damage: 6 },
  lasers: { key: "L", label: "Eye lasers", duration: 0.88, reach: 1280, height: 310, damage: 14 },
};
const specialKeys = new Map(Object.entries(specials).map(([kind, move]) => ["Key" + move.key, kind]));
const doubleTapMs = 300;
const keys = [
  ["← →", "Move"],
  ["↑", "Jump"],
  ["↓", "Crouch"],
  ["Space", "Punch / weapon"],
  ["Shift Space", "Kick"],
  ["Shift Shift", "Block"],
  ["Esc", "Pause"],
  ...Object.values(specials).map(({ key, label }) => [key + " " + key, label, "special"]),
];
const caps = (k) =>
  k
    .split(" ")
    .map((t) => "<kbd>" + t + "</kbd>")
    .join(" ");
const keyGroups = [keys.filter((key) => !key[2]), keys.filter((key) => key[2])];
$("keys").innerHTML = keyGroups.map((group) =>
  "<div>" + group.map(([k, label, type = ""]) => `<span class="${type}">${caps(k)} ${label}</span>`).join("") + "</div>"
).join("");
let side = 0,
  chosen = [fighters[0], fighters[1]],
  armed = false,
  preferred = null,
  level = 1,
  active = false,
  paused = false,
  muted = false,
  sound;
const levels = ["Easy", "Normal", "Hard"];
// Short synthesized hits and swishes, entirely local.
function fx(type) {
  if (muted || !window.AudioContext) return;
  sound ??= new AudioContext();
  if (sound.state === "suspended") sound.resume();
  const now = sound.currentTime;
  function voice(from, to, seconds, gain, wave = "sine") {
    const v = sound.createOscillator(),
      g = sound.createGain();
    v.type = wave;
    v.frequency.setValueAtTime(from, now);
    v.frequency.exponentialRampToValueAtTime(to, now + seconds);
    g.gain.setValueAtTime(gain, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
    v.connect(g).connect(sound.destination);
    v.start(now);
    v.stop(now + seconds);
  }
  if (type === "tap") voice(540, 210, 0.08, 0.065, "triangle");
  if (type === "gong") {
    voice(191, 168, 1, 0.23);
    voice(375, 350, 0.75, 0.07);
    voice(554, 535, 0.5, 0.042);
  }
  if (type === "block") {
    voice(710, 382, 0.24, 0.085, "triangle");
    voice(240, 90, 0.16, 0.22);
  }
  if (type === "hit" || type === "ko") {
    voice(182, 43, 0.24, 0.46);
    voice(325, 23, 0.15, 0.12, "triangle");
  }
  if (type === "ko") voice(82, 24, 0.78, 0.43);
  if (type === "jump") voice(105, 268, 0.23, 0.065, "triangle");
  if (type === "lasers") {
    voice(1850, 240, 0.36, 0.09, "triangle");
    voice(920, 95, 0.39, 0.08);
  }
  if (type === "flames") {
    voice(118, 42, 0.68, 0.15, "triangle");
    const noise = sound.createBuffer(1, Math.ceil(sound.sampleRate * 0.68), sound.sampleRate);
    const samples = noise.getChannelData(0);
    for (let i = 0; i < samples.length; i++) {
      samples[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / samples.length) * 0.23;
    }
    const source = sound.createBufferSource(), filter = sound.createBiquadFilter();
    source.buffer = noise;
    filter.frequency.setValueAtTime(1600, now);
    filter.frequency.exponentialRampToValueAtTime(360, now + 0.68);
    source.connect(filter).connect(sound.destination);
    source.start(now);
  }
  if (type === "hit" || type === "swing" || type === "ko") {
    const n = sound.createBuffer(1, Math.ceil(sound.sampleRate * 0.2), sound.sampleRate),
      data = n.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 3;
    const src = sound.createBufferSource(),
      g = sound.createGain(),
      filter = sound.createBiquadFilter();
    g.gain.value = type === "swing" ? 0.11 : 0.34;
    filter.type = "lowpass";
    filter.frequency.value = type === "swing" ? 960 : 2100;
    src.buffer = n;
    src.connect(filter).connect(g).connect(sound.destination);
    src.start();
  }
}
// Ink circle and dry paint strokes behind the portraits.
function paint() {
  let seed = 1365;
  function random() {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const ring = $("ring").getContext("2d");
  ring.clearRect(0, 0, 500, 500);
  for (let i = 0; i < 235; i++) {
    const r = 137 + random() * 72;
    ring.beginPath();
    ring.strokeStyle = i % 3 ? "#ea3217a6" : "#aa1c16cc";
    ring.lineWidth = 1 + random() * 6;
    ring.arc(250, 254, r, -1.05 + random() * 0.24 - (r - 137) * 0.009, 5.15 - random() ** 3 * 3);
    ring.stroke();
  }
  for (let i = 0; i < 175; i++) {
    const t = random() * 6.28,
      r = 198 + random() * 51;
    ring.fillStyle = "#ed3921";
    ring.beginPath();
    ring.arc(250 + Math.sin(t) * r, 250 + Math.cos(t) * r, random() ** 3 * 6, 0, 6.29);
    ring.fill();
  }
  const el = $("ink"),
    r = el.getBoundingClientRect();
  if (!r.width) return;
  el.width = r.width * 1.5;
  el.height = r.height * 1.5;
  const c = el.getContext("2d");
  c.scale(el.width / 1500, el.height / 530);
  for (const dir of [1, -1]) {
    c.save();
    if (dir < 0) {
      c.translate(1500, 0);
      c.scale(-1, 1);
    }
    const rgb = dir > 0 ? "255,46,17" : "27,121,255";
    const glow = c.createRadialGradient(290, 285, 10, 290, 285, 360);
    glow.addColorStop(0, "rgba(" + rgb + ",.62)");
    glow.addColorStop(1, "rgba(" + rgb + ",0)");
    c.fillStyle = glow;
    c.fillRect(0, 0, 750, 530);
    for (let j = 0; j < 190; j++) {
      const x = random() * 450 - 100,
        y = 400 + random() * 220,
        dx = 160 + random() * 135,
        dy = 245 + random() * 260;
      c.fillStyle = "rgba(" + rgb + "," + random() * 0.32 + ")";
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + dx, y - dy);
      c.lineTo(x + dx * 0.65 + random() * 18, y - dy * 0.65);
      c.lineTo(x + random() * 30, y);
      c.fill();
    }
    for (let j = 0; j < 480; j++) {
      const x = random() * 620,
        y = random() * 530,
        s = random() ** 4 * 5;
      c.fillStyle = random() < 0.18 ? "#ffe8aeac" : "rgba(" + rgb + "," + random() + ")";
      c.beginPath();
      c.ellipse(x, y, s, s * 0.38, -0.92, 0, 6.29);
      c.fill();
    }
    c.restore();
  }
}
new ResizeObserver(paint).observe($("versus"));
function changeSide(n) {
  side = n;
  $("cpuTab").setAttribute("aria-pressed", n === 1);
  $("playerTab").setAttribute("aria-pressed", n === 0);
  $("choose").textContent = n ? "Select opponent" : "Select fighter";
}
function selectFighter(person) {
  if (chosen[side] !== person) {
    chosen[side] = person;
    if (preferred && !playerWeapons().includes(preferred)) {
      preferred = null;
      updateGear();
    }
    showFighters();
  }
}
function showFighters() {
  for (let i = 0; i < 2; i++) {
    const a = chosen[i],
      el = $(i ? "right" : "left"),
      name = $("hero" + i);
    if (el.dataset.name !== a.name) {
      el.dataset.name = a.name;
      el.innerHTML = '<img alt="" src="' + a.art.src + '">';
      el.style.animation = "none";
      void el.offsetWidth;
      el.style.animation = "";
      name.querySelector("strong").textContent = a.name;
      name.classList.toggle("long", a.name.length > 7);
    }
  }
  for (const [n, b] of Array.from($("roster").children).entries()) {
    const hero = fighters[n];
    b.querySelectorAll(".badge").forEach((t) => t.remove());
    b.classList.toggle("p1", chosen[0] === hero);
    b.classList.toggle("cpu", chosen[1] === hero);
    if (chosen[0] === hero) b.insertAdjacentHTML("beforeend", '<span class="badge p1">P1</span>');
    if (chosen[1] === hero) b.insertAdjacentHTML("beforeend", '<span class="badge cpu">CPU</span>');
    b.setAttribute(
      "aria-label",
      hero.name + (chosen[0] === hero ? ", player" : "") + (chosen[1] === hero ? ", opponent" : ""),
    );
  }
}
fighters.forEach((a) => {
  const tile = document.createElement("button");
  tile.className = "tile";
  tile.title = a.name;
  tile.style.setProperty("--pos", -a.x / 10.24 + "%");
  tile.style.setProperty("--zoom", (a.name === "Peter" ? 238 : a.name === "Frisby" ? 264 : 292) + "%");
  tile.innerHTML =
    '<span class="crop"><img src="' + a.art.src + '" alt=""></span><span class="label">' + a.name + "</span>";
  tile.onclick = () => selectFighter(a);
  $("roster").append(tile);
});
for (const id of ["playerTab", "hero0"]) $(id).onclick = () => changeSide(0);
for (const id of ["cpuTab", "hero1"]) $(id).onclick = () => changeSide(1);
$("randomCPU").onclick = () => {
  chosen[1] = pick(fighters.filter((f) => !chosen.includes(f)));
  showFighters();
};
showFighters();
function playerWeapons() {
  const name = chosen[0].name;
  if (name === "Montgomery" || name === "Bullock") return officerGear;
  return name === "Armstrong" ? armstrongGear : gear;
}
function updateGear() {
  $("weapons").setAttribute("aria-checked", armed);
  $("weaponChoice").hidden = !armed;
  $("weaponChoice").innerHTML = (preferred?.name || "Random") + icon("chev");
}
$("weapons").onclick = () => {
  armed = !armed;
  updateGear();
  if (armed) weaponMenu();
};
$("weaponChoice").onclick = weaponMenu;
function difficulty(n) {
  level = (level + n + 3) % 3;
  $("difficulty").textContent = levels[level];
}
$("easier").onclick = () => difficulty(-1);
$("harder").onclick = () => difficulty(1);
document.addEventListener("click", (e) => {
  if (e.target.closest("button") && !e.target.closest("#audio")) fx("tap");
});
$("audio").onclick = () => {
  muted = !muted;
  $("audio").innerHTML = icon(muted ? "muted" : "vol");
  $("audio").title = muted ? "Enable sound" : "Mute sound";
  $("audio").setAttribute("aria-label", $("audio").title);
  if (!muted) fx("tap");
};
if (!document.fullscreenEnabled) $("full").hidden = true;
$("full").onclick = async () => {
  if (document.fullscreenElement) await document.exitFullscreen();
  else await document.documentElement.requestFullscreen();
};
const modal = $("popup");
function dialog(title, html, kind = "", close = true) {
  modal.className = kind;
  $("dismiss").hidden = !close;
  $("dialogContent").innerHTML = '<h2 id="dialogTitle">' + title + "</h2>" + html;
  if (!modal.open) modal.showModal();
}
function weaponMenu() {
  const choices = playerWeapons();
  dialog(
    "Select weapon",
    '<p>Your opponent draws a random weapon. Choose yours below.</p><div class="grid">' +
      choices
        .map(
          (w) =>
            '<button class="choice ' +
            (gear.includes(w) ? "" : "exclusive ") +
            (preferred === w ? "on" : "") +
            '" data-index="' +
            w.id +
            '"><img alt="" src="' +
            w.art.src +
            '">' +
            w.name +
            "</button>",
        )
        .join("") +
      '</div><button class="secondary" id="shuffleGear">' +
      icon("shuffle") +
      "Random weapon</button>",
    "gear",
  );
  function choose(w) {
    preferred = w;
    updateGear();
    closeModal();
  }
  modal.querySelectorAll(".choice").forEach((b, i) => (b.onclick = () => choose(choices[i])));
  $("shuffleGear").onclick = () => choose(null);
}
function closeModal() {
  if (modal.className === "result") return;
  modal.close();
  resetInput();
  if (active) {
    paused = false;
    last = performance.now();
  }
}
$("dismiss").onclick = closeModal;
modal.oncancel = (e) => {
  e.preventDefault();
  closeModal();
};
modal.onclick = (e) => {
  if (e.target === modal && !modal.matches(":hover")) closeModal();
};
$("guide").onclick = () => {
  paused = active;
  resetInput();
  dialog(
    "Controls",
    '<div class="controlGroups">' + keyGroups.map((group) => "<div>" + group
      .map(([k, label, type = ""]) => `<div class="keyrow ${type}"><span>${label}</span><div>${caps(k)}</div></div>`)
      .join("") + "</div>").join("") + "</div>" +
      '<p>Double-tap a letter on the ground for a special move. Double-tap Shift to block and hold the second tap to keep guarding.</p><p>Win two rounds by knockout or by having more health when time runs out.</p><button class="primary" id="ok">' +
      (active ? "Resume" : "Got it") +
      "</button>",
    "controls",
  );
  $("ok").onclick = closeModal;
};
function pause() {
  if (!active || modal.open) return;
  paused = true;
  resetInput();
  dialog(
    "Paused",
    '<button class="primary" id="continue">Resume</button><button class="secondary" id="restart">Restart match</button><button class="secondary" id="exit">Fighter select</button>',
  );
  $("continue").onclick = closeModal;
  $("restart").onclick = begin;
  $("exit").onclick = menu;
}
$("pause").onclick = pause;
function menu() {
  active = false;
  paused = false;
  modal.close();
  $("play").hidden = true;
  $("select").hidden = false;
  $("pause").hidden = true;
  resetInput();
  changeSide(0);
  document.activeElement.blur();
}
const canvas = $("game"),
  ctx = canvas.getContext("2d");
// Composite a hit flash once for the whole fighter instead of filtering each path.
const flashLayer = document.createElement("canvas");
flashLayer.width = canvas.width;
flashLayer.height = canvas.height;
const flashCtx = flashLayer.getContext("2d");
let pair = [],
  round = 1,
  timer = 60,
  phase = "menu",
  phaseTime = 0,
  last = 0,
  freeze = 0,
  shake = 0,
  particles = [],
  fireballs = [],
  winner = -1,
  raf,
  job = 0;
const held = new Set();
let previousShift = -Infinity,
  lastTap = null,
  blockUntil = 0,
  guardKey = null,
  queued = null;
function resetInput() {
  held.clear();
  previousShift = -Infinity;
  lastTap = null;
  guardKey = null;
  blockUntil = 0;
  queued = null;
}
function startRound() {
  timer = 60;
  phase = "intro";
  phaseTime = 1.65;
  freeze = shake = 0;
  particles = [];
  fireballs = [];
  winner = -1;
  resetInput();
  $("callout").hidden = false;
  pair.forEach((f, i) => {
    Object.assign(f, {
      x: i ? 925 : 355,
      y: 0,
      vy: 0,
      face: i ? -1 : 1,
      health: 100,
      guard: false,
      duck: 0,
      action: "",
      progress: 0,
      stun: 0,
      flash: 0,
      vx: 0,
      down: 0,
      time: 0,
      step: 0,
      moving: false,
      think: 0.25,
      cool: 0.35,
      plan: 0,
      move: 0,
      defend: 0,
      dodge: 0,
      combo: 0,
      gap: 0,
    });
    const m = $("meter" + i);
    m.querySelector("strong").textContent = f.person.name;
    m.querySelector(".score").innerHTML = [0, 1]
      .map((i) => '<i class="' + (f.wins > i ? "won" : "") + '"></i>')
      .join("");
    m.querySelector(".loadout").textContent = f.weapon?.name || "";
  });
  paintHUD();
  announce("Round " + round);
  fx("gong");
}
async function begin() {
  const id = ++job;
  modal.close();
  paused = false;
  cancelAnimationFrame(raf);
  resetInput();
  const w = armed ? [preferred || pick(playerWeapons()), pick(gear)] : [null, null];
  pair = chosen.map((person, i) => ({ person, weapon: w[i], wins: 0 }));
  phase = "loading";
  $("fight").firstChild.textContent = "Loading ";
  try {
    await Promise.all(
      [hall, ...chosen.map((a) => a.art), ...w.filter(Boolean).map((a) => a.art)].map((a) => a.decode()),
    );
  } catch {
    dialog(
      "Missing artwork",
      "<p>Keep index.html alongside the characters, backgrounds and weapons folders.</p>",
    );
    active = false;
    return;
  } finally {
    $("fight").firstChild.textContent = "Fight ";
  }
  if (id !== job) return;
  active = true;
  modal.close();
  $("select").hidden = true;
  $("play").hidden = false;
  $("pause").hidden = false;
  document.activeElement.blur();
  round = 1;
  startRound();
  last = performance.now();
  raf = requestAnimationFrame(frame);
}
$("fight").onclick = begin;
function announce(t) {
  const a = $("callout");
  a.hidden = !t;
  if (t) {
    a.textContent = t;
    a.style.animation = "none";
    void a.offsetWidth;
    a.style.animation = "";
  }
}
function paintHUD() {
  pair.forEach((f, i) => {
    const meter = $("meter" + i);
    if (meter.dataset.health === String(f.health)) return;
    meter.dataset.health = f.health;
    for (const el of meter.querySelectorAll(".track>*"))
      el.style.transform = "scaleX(" + f.health / 100 + ")";
  });
  const clock = $("timer"),
    sec = Math.ceil(timer);
  if (clock.firstElementChild.textContent !== String(sec)) clock.firstElementChild.textContent = sec;
  clock.classList.toggle("urgent", timer <= 10);
  if (clock.lastElementChild.textContent !== "Round " + round)
    clock.lastElementChild.textContent = "Round " + round;
}
function finish() {
  fireballs = [];
  phase = "end";
  phaseTime = 1.75;
  resetInput();
  winner = pair[0].health === pair[1].health ? -1 : pair[0].health > pair[1].health ? 0 : 1;
  if (winner !== -1) {
    const f = pair[winner];
    f.wins++;
    f.face = f.x < pair[1 - winner].x ? 1 : -1;
    pair[1 - winner].face = -f.face;
    $("meter" + winner)
      .querySelectorAll(".score i")
      [f.wins - 1].classList.add("won");
  }
  announce(winner < 0 ? "Draw" : timer === 0 ? "Time up" : "K.O.");
  fx("ko");
}
function result() {
  phase = "result";
  paused = true;
  announce("");
  dialog(
    winner === 0 ? "Victory" : "Defeat",
    "<p>" +
      pair[winner].person.name +
      " wins the match &nbsp; · &nbsp; " +
      pair[winner].wins +
      " – " +
      pair[1 - winner].wins +
      '</p><button class="primary" id="again">Rematch</button><button class="secondary" id="exit">Fighter select</button>',
    "result",
    false,
  );
  $("again").onclick = begin;
  $("exit").onclick = menu;
  $("again").focus();
}
function jump(f) {
  if (!f.y && !f.action && !f.stun && !f.guard) {
    f.vy = 910;
    fx("jump");
  }
}
function attack(f, kind) {
  if (f.action || f.stun || f.guard) return;
  const special = specials[kind];
  if (special && (f.y || f.vy > 0)) return;
  f.action = kind;
  f.progress = 0;
  f.connected = false;
  f.duration = special?.duration ?? (kind === "kick" ? 0.59 : f.weapon ? 0.54 : 0.395);
  if (kind === "flip") f.vy = 1005;
  fx(kind === "flip" ? "jump" : "swing");
}
function playerMove(kind) {
  const f = pair[0];
  if (f.action || f.stun) queued = { kind, remaining: 0.15 };
  else attack(f, kind);
}
const shift = (k) => k === "ShiftLeft" || k === "ShiftRight";
document.addEventListener("keydown", (e) => {
  if (modal.open) return;
  const key = e.code;
  if (!active) {
    if (key === "Enter" && (e.target === document.body || e.target.closest(".tile")) && !e.repeat) {
      e.preventDefault();
      begin();
    }
    return;
  }
  if (key === "Escape") {
    e.preventDefault();
    if (!e.repeat) pause();
    return;
  }
  const special = specialKeys.get(key);
  if (special && (e.metaKey || e.ctrlKey || e.altKey)) return;
  if (!special && !["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Space"].includes(key) && !shift(key)) return;
  e.preventDefault();
  if (phase === "intro" && key.startsWith("Arrow") && key !== "ArrowUp") held.add(key);
  if (phase !== "fight" || e.repeat) return;
  if (special) {
    const now = performance.now();
    if (lastTap?.key === key && now - lastTap.time < doubleTapMs) {
      lastTap = null;
      playerMove(special);
    } else lastTap = { key, time: now };
    return;
  }
  lastTap = null;
  held.add(key);
  const f = pair[0];
  if (key === "ArrowUp") jump(f);
  if (shift(key)) {
    const now = performance.now();
    if (now - previousShift < doubleTapMs) {
      guardKey = key;
      blockUntil = now + 410;
      previousShift = -Infinity;
    } else previousShift = now;
  }
  if (key === "Space") {
    const kick = e.shiftKey || held.has("ShiftLeft") || held.has("ShiftRight");
    if (kick) {
      previousShift = -Infinity;
      guardKey = null;
      blockUntil = 0;
      f.guard = false;
    }
    playerMove(kick ? "kick" : "punch");
  }
});
document.addEventListener("keyup", (e) => {
  held.delete(e.code);
  if (guardKey === e.code) guardKey = null;
});
window.addEventListener("blur", () => {
  resetInput();
  if (active && phase !== "result") pause();
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden && active) pause();
});
function reach(f, kind) {
  if (specials[kind]) return specials[kind].reach ?? 0;
  return kind === "kick" ? 244 : f.weapon ? 248 + f.weapon.reach : 219;
}
function ai(f, other, dt) {
  const dist = Math.abs(other.x - f.x);
  f.think -= dt;
  f.cool -= dt;
  f.defend -= dt;
  f.dodge -= dt;
  if (f.think <= 0) {
    const random = Math.random;
    f.think = [0.25, 0.155, 0.094][level] * (0.8 + random() * 0.55);
    const incoming = fireballs.some((ball) => {
      const gap = (f.x - ball.x) * ball.face;
      return gap > 0 && gap < 210;
    });
    const danger = incoming || (other.action && dist < reach(other, other.action) + 38);
    const range = other.duck > 0.35 ? reach(f, "kick") : reach(f, "punch");
    f.move = dist > range - 26 ? 1 : dist < 144 ? -0.8 : 0;
    if (!f.stun && !f.action) {
      if (danger && random() < [0.16, 0.38, 0.6][level]) {
        if (!incoming && ["punch", "roundhouse", "flames", "lasers"].includes(other.action) && random() < 0.4) f.dodge = 0.29;
        else f.defend = 0.3;
      } else if (f.cool <= 0 && f.defend <= 0 && dist < Math.max(238, range - 9)) {
        const canKick = dist < reach(f, "kick");
        attack(
          f,
          canKick && (other.duck > 0.35 || dist > range || random() < (armed ? 0.21 : 0.38))
            ? "kick"
            : "punch",
        );
        if (f.action) f.cool = f.duration + [0.64, 0.32, 0.06][level] + random() * [0.65, 0.42, 0.26][level];
      } else if (dist < 170 && random() < 0.37) {
        f.move = -1;
      } else if (dist > 265 && dist < 425 && random() < 0.055 && level > 0) jump(f);
    }
  }
  return [f.move * f.face, f.dodge > 0, f.defend > 0];
}
function moveFighter(f, motion, dt) {
  let [dir, lower, block] = motion;
  f.stun = Math.max(0, f.stun - dt);
  f.flash = Math.max(0, f.flash - dt);
  f.gap -= dt;
  f.guard = Boolean(block && !f.stun && !f.action && !f.y);
  const ducking = f.action === "sweep" || (lower && !f.y && !f.action && !f.stun && !f.guard);
  f.duck = clamp(f.duck + (ducking ? 1 : -1) * dt * 9, 0, 1);
  if (f.action) {
    const previous = f.progress;
    f.progress += dt / f.duration;
    if (f.action === "flames") {
      if (previous < 0.17 && f.progress >= 0.17) fx("flames");
      if ((previous < 0.43 && f.progress >= 0.43) || (previous < 0.64 && f.progress >= 0.64)) {
        f.connected = false;
      }
    }
    if (f.action === "lasers" && previous < 0.3 && f.progress >= 0.3) fx("lasers");
    if (f.action === "roll") {
      // Distance, hit resets and the drawn rotation all use the same clock.
      const from = rollTurns(previous), to = rollTurns(f.progress);
      f.x += f.face * 210 * (to - from);
      if (Math.floor(to) !== Math.floor(from) && to < 3) {
        f.connected = false;
        fx("swing");
      }
    }
    if (f.action === "fireball" && !f.connected && f.progress >= 0.4) {
      f.connected = true;
      fireballs.push({ x: f.x + f.face * 135, face: f.face, age: 0 });
      fx("swing");
    }
    if (f.progress >= 1) {
      f.action = "";
      f.progress = 0;
    }
  }
  if (f.stun || f.action || ducking || f.guard) dir = 0;
  f.moving = Boolean(dir && !f.y);
  f.step += dt * 10;
  f.time += dt;
  const speed = f === pair[0] ? 308 : [170, 216, 268][level];
  const flipSpeed = f.action === "flip" ? f.face * 390 : 0;
  f.x += dt * (dir * speed + f.vx + flipSpeed);
  f.vx *= Math.exp(-9 * dt);
  f.vy -= 2030 * dt;
  f.y += f.vy * dt;
  if (f.y <= 0) {
    f.y = 0;
    f.vy = 0;
  }
  f.x = clamp(f.x, 124, 1156);
}
// The drawn stream and its damage share the same tip, including the wind-up and fade.
function streamReach(f) {
  const p = f.progress;
  if (f.action === "flames") return specials.flames.reach * ease(0.17, 0.34, p) * (1 - ease(0.75, 0.87, p));
  if (f.action === "lasers" && p >= 0.3 && p < 0.64) return specials.lasers.reach;
  return 0;
}
function resolveHit(f, g) {
  if (!f.action || f.connected || g.health <= 0 || f.health <= 0) return;
  if (f.action === "fireball" || f.action === "flip") return;
  let range = reach(f, f.action);
  if (f.action === "flames" || f.action === "lasers") {
    range = streamReach(f);
    if (!range) return;
  } else if (f.action === "roll") {
    const turn = rollTurns(f.progress) % 1;
    if (turn < 0.12 || turn > 0.85) return;
  } else if (flexibleStrike(f)) {
    // Only the forward pass can connect. The whip takes longer to uncoil.
    const contact = f.weapon.id === 3 ? 0.39 : 0.43;
    if (f.progress < contact || f.progress > contact + 0.08) return;
  } else if (f.progress < 0.37 || f.progress > 0.56) return;
  const dist = (g.x - f.x) * f.face;
  const height = f.y + (specials[f.action]?.height ?? (f.action === "punch" ? 275 : 205));
  if (dist < 0 || dist > range || !atHeight(g, height)) return;
  f.connected = true;
  impact(f, g, f.action, height, f.face);
}
function atHeight(f, height) {
  if (f.action === "roll") {
    const turns = rollTurns(f.progress);
    if (turns > 0 && turns < 3) return height >= 36 && height <= 260;
  }
  return height <= f.y + 350 - f.duck * 110 && height >= f.y + 36;
}
function moveFireballs(dt, player, opponent) {
  fireballs = fireballs.filter((ball) => {
    ball.age += dt;
    ball.x += ball.face * 740 * dt;
    const height = specials.fireball.height;
    if (opponent.health > 0 && Math.abs(opponent.x - ball.x) < 58 && atHeight(opponent, height)) {
      impact(player, opponent, "fireball", height, ball.face);
      return false;
    }
    return ball.x > -70 && ball.x < 1350;
  });
}
function impact(f, g, kind, height, face) {
  const punch = kind === "punch", weapon = punch && f.weapon;
  const guard = g.guard;
  const amount = specials[kind]?.damage ?? (weapon ? 15 : punch ? 11 : 14);
  if (!guard) g.health = Math.max(0, g.health - amount);
  g.vx = face * (guard ? 140 : kind === "flames" ? 125 : weapon ? 455 : punch ? 304 : 407);
  if (kind !== "fireball" && kind !== "flames" && kind !== "lasers") f.vx = -face * (guard ? 127 : 51);
  if (!guard) {
    g.stun = punch && !weapon ? 0.2 : 0.25;
    g.flash = 0.115;
    g.action = "";
    g.progress = 0;
    f.combo = f.gap > 0 ? f.combo + 1 : 1;
    f.gap = 0.89;
    g.combo = 0;
  }
  const px = g.x - face * (guard ? 90 : 32),
    py = 613 - height;
  for (let j = 0; j < 17; j++) {
    const angle = Math.random() * PI * 2,
      speed = 130 + Math.random() * 470;
    particles.push({
      x: px,
      y: py,
      dx: Math.cos(angle) * speed,
      dy: Math.sin(angle) * speed,
      t: 0.13 + Math.random() * 0.18,
      color: guard ? "#8ce9ff" : j % 2 ? "#ffe170" : "#fffce0",
    });
  }
  if (guard || f.combo > 1)
    particles.push({
      x: px,
      y: py - 48,
      t: 0.48,
      dx: 0,
      dy: -145,
      text: guard ? "BLOCK" : f.combo + " HITS",
      color: guard ? "#8ce9ff" : "#ffdc73",
    });
  freeze = guard ? 0.032 : 0.059;
  shake = guard ? 2 : 6;
  fx(guard ? "block" : "hit");
}
function update(dt) {
  if (freeze > 0) {
    freeze -= dt;
    return;
  }
  shake = Math.max(0, shake - 46 * dt);
  for (const p of particles) {
    p.t -= dt;
    p.x += dt * p.dx;
    p.y += dt * p.dy;
  }
  particles = particles.filter((p) => p.t > 0);
  const [me, cpu] = pair;
  if (phase === "intro") {
    phaseTime -= dt;
    if (phaseTime < 0.62 && $("callout").textContent !== "Fight!") {
      announce("Fight!");
      fx("swing");
    }
    if (phaseTime <= 0) {
      phase = "fight";
      announce("");
    }
    return;
  }
  if (phase === "end") {
    phaseTime -= dt;
    for (const f of pair) {
      f.y = Math.max(0, f.y - 550 * dt);
      f.guard = false;
      f.action = "";
      f.stun = 0;
      f.flash = 0;
      f.moving = false;
      if (!f.health) {
        f.down = clamp(f.down + dt * 2.5, 0, 1);
        f.x = f.face === 1 ? Math.max(f.x, 395 * f.down) : Math.min(f.x, 1280 - 395 * f.down);
      }
    }
    if (winner >= 0 && !pair[1 - winner].health) {
      const loser = pair[1 - winner],
        victor = pair[winner];
      const limit = loser.x + loser.face * 220;
      victor.x = loser.face > 0 ? Math.max(victor.x, limit) : Math.min(victor.x, limit);
    }
    if (phaseTime <= 0) {
      if (pair.some((f) => f.wins === 2)) result();
      else {
        round++;
        startRound();
      }
    }
    return;
  }
  if (phase !== "fight") return;
  timer = Math.max(0, timer - dt);
  const right = held.has("ArrowRight"),
    left = held.has("ArrowLeft");
  moveFighter(
    me,
    [
      Number(right) - Number(left),
      held.has("ArrowDown"),
      guardKey !== null || performance.now() < blockUntil,
    ],
    dt,
  );
  if (queued) {
    queued.remaining -= dt;
    if (!me.action && !me.stun) {
      attack(me, queued.kind);
      queued = null;
    } else if (queued.remaining <= 0) queued = null;
  }
  moveFighter(cpu, ai(cpu, me, dt), dt);
  const dir = me.x <= cpu.x ? 1 : -1;
  const overlap = 132 - Math.abs(me.x - cpu.x);
  if (overlap > 0 && Math.abs(me.y - cpu.y) < 142) {
    me.x = clamp(me.x - (dir * overlap) / 2, 124, 1156);
    cpu.x = clamp(cpu.x + (dir * overlap) / 2, 124, 1156);
    if (Math.abs(me.x - cpu.x) < 132) {
      if (me.x === 124 || me.x === 1156) cpu.x = me.x + dir * 132;
      else me.x = cpu.x - dir * 132;
    }
  }
  if (!me.action) me.face = dir;
  if (!cpu.action) cpu.face = -dir;
  moveFireballs(dt, me, cpu);
  resolveHit(me, cpu);
  resolveHit(cpu, me);
  if (timer <= 0 || !me.health || !cpu.health) finish();
  paintHUD();
}
function drawFireball(c, x, face, age, size = 1) {
  c.save();
  c.translate(x, 613 - specials.fireball.height);
  c.scale(face * size, size);
  const glow = c.createRadialGradient(0, 0, 7, 0, 0, 68);
  glow.addColorStop(0, "#fffab8");
  glow.addColorStop(0.43, "#ff651abf");
  glow.addColorStop(1, "#ff330000");
  c.fillStyle = glow;
  c.fillRect(-68, -68, 136, 136);
  for (let i = 0; i < 9; i++) {
    const t = (age * 4 + i / 9) % 1;
    c.fillStyle = i % 2 ? "#ffe483" : "#ff6a0b";
    c.fillRect(-115 * t, Math.sin(17 * i) * (22 + 18 * t), 10 * (1 - t), 3);
  }
  for (const color of ["#e72b0c", "#ff970a", "#fff47d", "#fffef2"]) {
    const flicker = Math.sin(age * 41) * 9;
    c.fillStyle = color;
    c.beginPath();
    c.arc(0, 0, 28, -PI / 2, PI / 2);
    c.quadraticCurveTo(-23, 26, -63, 9 + flicker);
    c.lineTo(-37, 9);
    c.lineTo(-104 + flicker, -8);
    c.quadraticCurveTo(-47, -2, -29, -12);
    c.lineTo(-61, -26 + flicker);
    c.lineTo(0, -28);
    c.fill();
    c.translate(5, 0);
    c.scale(0.68, 0.77);
  }
  c.restore();
}
function draw() {
  const c = ctx;
  c.setTransform(canvas.width / 1280, 0, 0, canvas.height / 720, 0, 0);
  c.save();
  c.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
  c.drawImage(hall, -4, -4, 1288, 728);
  c.fillStyle = "#10091732";
  c.fillRect(-4, -4, 1288, 728);
  for (const f of [pair[1], pair[0]]) {
    let tip = streamReach(f);
    if (tip) {
      const target = pair[1], distance = (target.x - f.x) * f.face;
      if (distance > 0 && distance <= tip && atHeight(target, specials[f.action].height)) {
        // Follow the head and shoulders as they move back on contact.
        tip = distance + (target.guard ? -65 : 62 * recoil(target) - 10);
      }
    }
    if (f.flash > 0) {
      flashCtx.setTransform(canvas.width / 1280, 0, 0, canvas.height / 720, 0, 0);
      flashCtx.clearRect(0, 0, 1280, 720);
      drawFighter(flashCtx, f, tip);
      c.save();
      c.filter = "brightness(1.65)";
      c.drawImage(flashLayer, 0, 0, 1280, 720);
      c.restore();
    } else drawFighter(c, f, tip);
  }
  const player = pair[0];
  if (player.action === "fireball" && !player.connected) {
    const charge = ease(0, 0.4, player.progress);
    drawFireball(c, player.x + player.face * (60 + 75 * charge ** 3), player.face, player.time, charge);
  }
  for (const ball of fireballs) drawFireball(c, ball.x, ball.face, ball.age);
  for (const p of particles) {
    c.globalAlpha = clamp(p.t * 7, 0, 1);
    if (p.text) {
      c.lineWidth = 5;
      c.font = "italic 32px ImpactHead";
      c.textAlign = "center";
      c.strokeStyle = "#140e16";
      c.strokeText(p.text, p.x, p.y);
      c.fillStyle = p.color;
      c.fillText(p.text, p.x, p.y);
    } else {
      c.lineWidth = 4;
      c.strokeStyle = p.color;
      c.beginPath();
      c.moveTo(p.x, p.y);
      c.lineTo(p.x - p.dx * 0.06, p.y - p.dy * 0.06);
      c.stroke();
    }
  }
  c.restore();
}
function frame(now) {
  if (!active) return;
  if (!paused) {
    let delta = clamp((now - last) / 1000, 0, 0.08);
    while (delta > 0) {
      const dt = Math.min(delta, 1 / 90);
      update(dt);
      delta -= dt;
    }
    draw();
  }
  last = now;
  raf = requestAnimationFrame(frame);
}
