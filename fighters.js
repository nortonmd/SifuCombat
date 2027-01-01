"use strict";
// Left eye, right eye and mouth relative to the portrait center at a head height of 200.
const facePoints = {
  Sifu: [12, 2, 55, -3, 33, 52],
  Norton: [10, 4, 50, 2, 30, 51],
  Simu: [27, 15, 66, 12, 46, 59],
  Banks: [40, 4, 66, 5, 55, 54],
  Montgomery: [12, 6, 60, 2, 36, 59],
  Clarke: [11, 5, 59, 2, 35, 58],
  Armstrong: [4, 4, 48, 3, 27, 51],
  Bullock: [6, 15, 59, 7, 39, 71],
  Chong: [18, 13, 62, 9, 46, 73],
  Guzman: [9, 10, 55, 6, 36, 65],
  Lincoln: [16, 6, 59, 3, 38, 64],
  Frisby: [42, -4, 72, -2, 60, 51],
  Peter: [34, 13, 76, 5, 57, 59],
  Best: [37, 21, 72, 19, 49, 77],
};
// Portrait center and head height in the 1024 x 1536 roster art.
// The last columns describe the costume, skin palette, and optional hair outline.
const fighters = [
  ["Sifu", 374, 274, "master", 0],
  ["Norton", 395, 305, "red", 1],
  ["Simu", 385, 286, "long", 1, [202, 334, 323, 410, 365, 281, 427, 281, 543, 320, 562, 285]],
  ["Banks", 350, 288, "master", 0],
  ["Montgomery", 371, 268, "red", 3],
  ["Clarke", 373, 262, "sleeves", 3, [213, 249, 319, 302, 389, 252, 440, 261, 505, 218]],
  ["Armstrong", 479, 257, "silver", 0],
  ["Bullock", 363, 253, "white", 3],
  ["Chong", 326, 265, "red", 2],
  ["Guzman", 330, 264, "red", 2],
  ["Lincoln", 361, 270, "sleeves", 0],
  ["Frisby", 353, 278, "black", 1, [176, 270, 267, 293, 315, 404, 390, 441, 457, 400, 495, 274]],
  ["Peter", 459, 330, "grey", 2, [280, 213, 374, 261, 402, 305, 493, 337, 560, 309, 626, 239]],
  ["Best", 367, 260, "plain", 1, [208, 246, 290, 292, 335, 258, 420, 264, 485, 302, 510, 245]],
].map(([name, x, h, suit, tone, contour]) => {
  const art = new Image();
  art.src = "characters/" + name + ".png";
  return { name, x, h, suit, tone, contour, art };
});
const gear = [
  // Name, file, combat reach bonus, front grip, visual length, optional shaft slope
  ["Nan Dao", "NanDao", 43, 0.18, 0.8, 196],
  ["Tai Chi Straight Sword", "TaiChiStraightSword", 47, 0.17, 0.72, 204],
  ["Spear", "Spear", 72, 700 / 1254, 612 / 1254, 347, -0.97],
  ["3 Section Staff", "ThreeSectionStaff", 33, 0.27, 0.205, 141],
  ["Bo Staff", "BoStaff", 63, 692 / 1254, 574 / 1254, 325, -1],
  ["Kwan Dao", "KwanDao", 66, 708 / 1254, 697 / 1254, 321, -0.84],
  ["Deer Antler Knives", "DeerAntlerKnives", 16, 0.205, 0.354, 102],
  ["Butterfly Swords", "ButterflySwords", 22, 0.115, 0.69, 137],
  ["Northern Broadsword", "NorthernBroadsword", 44, 0.15, 0.74, 194],
  ["Double Northern Broadsword", "DoubleNorthernBroadsword", 40, 0.13, 0.694, 169],
  ["9 Section Steel Whip", "NineSectionSteelWhip", 55, 0.73, 0.5, 123],
  ["Double Hook Swords", "DoubleHookSwords", 41, 0.2, 0.7, 182],
].map(([name, file, reach, u, v, size, slope], id) =>
  weapon(id, name, file + ".png", reach, u, v, size, slope),
);
function weapon(id, name, file, reach, u, v, size, slope) {
  const art = new Image();
  art.src = "weapons/" + file;
  const shaft = slope === undefined ? null : Math.atan(slope);
  return { id, name, reach, u, v, size, art, shaft };
}
const drumsticks = weapon(12, "Drumsticks", "Drumsticks.svg", 18, 282 / 1254, 796 / 1254, 150);
const guitar = weapon(13, "Electric Guitar", "ElectricGuitar.svg", 40, 606 / 1254, 648 / 1254, 249, -1);
const nightstick = weapon(14, "Police Nightstick", "PoliceNightstick.svg", 24, 268 / 1254, 986 / 1254, 160);
const armstrongGear = [drumsticks, guitar, ...gear];
const officerGear = [nightstick, ...gear];
// Split paired artwork along the transparent space between the two blades.
// The second grip and the clip paths are in the source image's pixel coordinates.
function splitPair(item, x, y, boundary) {
  const edge = "M" + boundary;
  item.pair = {
    x,
    y,
    front: new Path2D(edge + " L1254 0 H0 V1254Z"),
    back: new Path2D(edge + " L1254 0 V1254 H0Z"),
  };
}
splitPair(gear[6], 748, 903, "0 900 L330 839 527 816 635 800 655 761 570 532 590 489 597 461 875 321 1254 313");
splitPair(gear[7], 403, 1052, "0 1254 L273 1082 321 1010 439 803 740 500 1110 0");
splitPair(gear[9], 179, 1080, "0 1080 L294 890 330 842 392 836 720 656 1020 400 1254 83");
splitPair(gear[11], 401, 989, "26 1254 L300 1025 410 895 500 780 1254 26");
splitPair(drumsticks, 460, 974, "0 1254 L1254 0");
const hall = new Image();
hall.src = "backgrounds/TrainingHall.png";
const PI = Math.PI,
  clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  mix = (a, b, t) => a + (b - a) * t;
function ease(start, end, p) {
  const t = clamp((p - start) / (end - start), 0, 1);
  return t * t * (3 - 2 * t);
}

// Reserve the start and end of the move for tucking and standing back up.
function rollTurns(p) {
  return 3 * clamp((p - 0.08) / 0.84, 0, 1);
}

function flexibleStrike(f) {
  return f.action === "punch" && (f.weapon?.id === 3 || f.weapon?.id === 10);
}

// Both grips follow one rigid shaft. Draw the spear back for a thrust
// and raise the staff and Kwan Dao for an overhead swing.
function polePose(weapon, guard, punch, ext, load, sway, hit) {
  const thrust = weapon.id === 2;
  let angle = -0.56, x = 100 + sway - hit * 20, y = -130 + sway + hit * 28;
  if (guard) {
    angle = -1.32;
    x = 92;
    y = -169;
  } else if (punch) {
    angle = mix(angle, -0.13, ext) + load * (thrust ? 0.36 : -0.65);
    x += ext * 12 - load * (thrust ? 36 : 19);
    y += -ext * 10 + load * (thrust ? 40 : -54);
  } else {
    angle += ext * 0.26;
    x -= ext * 6;
    y -= ext * 8;
  }
  const rear = [x - 103 * Math.cos(angle), y - 103 * Math.sin(angle)];
  return { lead: [x, y], rear, angle };
}

// The hand lifts, pulls through the strike and continues down as the links swing past it.
function swingPose(staff, p, sway) {
  const wind = ease(0, 0.21, p) * (1 - ease(0.21, 0.42, p));
  const sweep = ease(0.17, 0.42, p) * (1 - ease(0.48, 0.74, p));
  const follow = ease(0.45, 0.68, p) * (1 - ease(0.68, 1, p));
  return {
    hand: [
      mix(111 + sway, staff ? 85 : 60, sweep) - 46 * wind + 22 * follow,
      mix(-122 + sway, -139, sweep) - (staff ? 90 : 68) * wind + 43 * follow,
    ],
    grip: -1.02 - 1.12 * wind + 1.19 * sweep + 1.95 * follow,
  };
}

function linkAngle(staff, i, time, p, pose) {
  if (i === 0) return pose ? pose.grip : -1.02;
  const idle = staff ? (i === 1 ? 1.33 : 1.81) : 1.4 + Math.sin(i * 0.56 + time * 3) * 0.32;
  if (!pose) return idle;

  // Start below the hand and turn through the back and overhead. Each
  // successive joint lags until the chain pulls taut at the front.
  const lag = staff ? (i - 1) * 0.065 : (i - 1) * 0.018;
  const turn = ease(lag, 0.39 + lag * 0.65, p);
  const drop = ease(0.43 + lag, 0.66 + lag, p);
  const settle = ease(0.69 + lag, 1, p);
  const angle = mix(idle - 2 * PI, -0.18 - lag, turn);
  return mix(mix(angle, 2.24, drop), idle, settle);
}
const skin = [
  ["#efa56c", "#b45d37", "#ffcc8e"],
  ["#ffb67e", "#bf6546", "#ffdbab"],
  ["#e6985d", "#a24b2c", "#ffc38c"],
  ["#a9552e", "#612d20", "#e39553"],
];
const black = ["#1c2230", "#09090f", "#414c62"],
  white = ["#fbf6ee", "#b9b8c2", "#ffffff"];

function flare(c, x, y, radius, color) {
  if (radius <= 0) return;
  const glow = c.createRadialGradient(x, y, 0, x, y, radius);
  glow.addColorStop(0, "#ffffed");
  glow.addColorStop(0.24, color);
  glow.addColorStop(1, color + "00");
  c.fillStyle = glow;
  c.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

function drawBreath(c, length, p) {
  if (length <= 0) return;
  const width = Math.min(62, 7 + length * 0.19);
  const pulse = Math.sin(52 * p);
  c.save();
  c.shadowColor = "#ff4b06";
  c.shadowBlur = 16;
  // Layer moving tongues of fire around the white-hot center.
  for (const [color, span] of [["#e52a0d", 1], ["#ff8a09", 0.89], ["#ffde37", 0.71], ["#fffdd3", 0.49]]) {
    const w = width * span;
    const l = length * span;
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(0, -4);
    for (let i = 1; i <= 14; i++) {
      const t = i / 14;
      c.lineTo(t * l * 0.75, -4 - w * t * (0.7 + 0.21 * Math.sin(19 * t - p * 58 + span * 4)));
    }
    for (let i = 0; i <= 8; i++) {
      const t = i / 8;
      const tip = i % 2 === 0 ? 1 - 0.28 * Math.abs(2 * t - 1) : 0.53;
      const x = l * (tip + 0.04 * Math.sin(i * 3 + p * 71));
      const y = w * (2 * t - 1 + 0.12 * Math.sin(i + p * 46));
      c.quadraticCurveTo(x - 0.06 * l, y - w * 0.26, x, y);
    }
    c.quadraticCurveTo(l * 0.44, w * (0.4 + pulse * 0.24), 0, 4);
    c.fill();
    c.shadowBlur = 0;
  }
  for (let i = 0; i < 24; i++) {
    const t = (i * 0.618 + p * 3) % 1;
    const x = length * t, y = width * t * (1.24 * Math.sin(17 * i) - t * 0.45);
    c.strokeStyle = i % 3 ? "#ffc945" : "#ff6516";
    c.lineWidth = 3 * (1 - t) + 1;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + 12 * t, y - 6 * t);
    c.stroke();
  }
  flare(c, 2, 0, 13 + pulse * 2, "#ff8115");
  c.restore();
}

function drawEyeBeam(c, x, y, end, side, p) {
  const charge = ease(0.04, 0.3, p) * (1 - ease(0.61, 0.78, p));
  if (charge <= 0) return;
  if (end > x) {
    const offset = side * Math.min(13, (end - x) * 0.18);
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(end, y + offset);
    for (const [color, width] of [["#ff005548", 17], ["#ff003c", 7], ["#fff8ec", 2.6]]) {
      c.strokeStyle = color;
      c.lineWidth = width * (1 + 0.12 * Math.sin(p * 110));
      c.stroke();
    }
    flare(c, end, y + offset, 19, "#ff133f");
  }
  flare(c, x, y, charge * 14, "#ff1239");
}

// Local joint coordinates let both sides share the same choreography.
function recoil(f) {
  return f.stun > 0 ? Math.sin(Math.min(1, f.stun / 0.26) * PI) : 0;
}

function drawFighter(c, f, tip = 0) {
  const { person: a, face, x, y, action, progress: p } = f;
  const sweep = action === "sweep", high = action === "roundhouse",
    casting = action === "fireball", flip = action === "flip", roll = action === "roll";
  const breathing = action === "flames", lasers = action === "lasers";
  const w = sweep || high || casting || flip || roll || breathing || lasers ? null : f.weapon;
  const brace = breathing || lasers ? ease(0, 0.2, p) * (1 - ease(0.78, 1, p)) : 0;
  const lean = brace * (breathing ? 0.22 : 0.09);
  const tuck = roll ? ease(0, 0.08, p) * (1 - ease(0.92, 1, p))
    : flip ? ease(0.02, 0.3, p) * (1 - ease(0.68, 0.94, p)) : 0;
  const pivot = sweep || high ? ease(0, 0.28, p) * (1 - ease(0.59, 1, p)) : 0;
  const snap = sweep || high ? ease(0.19, 0.41, p) * (1 - ease(0.53, 0.83, p)) : 0;
  const cast = casting ? ease(0.23, 0.4, p) * (1 - ease(0.55, 1, p)) : 0;
  const [base, shade, light] = skin[a.tone],
    skinColor = skin[a.tone];
  const red = ["red", "sleeves", "long"].includes(a.suit);
  const trim = red ? "#fa2030" : a.suit === "plain" ? "#4475af" : "#101017";
  const coat = a.suit === "white" ? white : black;
  const sleeves = ["long", "grey", "sleeves", "black", "plain"].includes(a.suit);
  const ink = "#09080d";
  const poly = (fill, d, width = 0, edge = ink) => {
    const path = new Path2D(d);
    c.fillStyle = fill;
    c.fill(path);
    if (width) {
      c.strokeStyle = edge;
      c.lineWidth = width;
      c.stroke(path);
    }
  };
  function oval(col, x, y, rx, ry, l = 0) {
    c.fillStyle = col;
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, PI * 2);
    c.fill();
    if (l) {
      c.lineWidth = l;
      c.strokeStyle = ink;
      c.stroke();
    }
  }
  function line(col, width, ...points) {
    c.strokeStyle = col;
    c.lineWidth = width;
    c.beginPath();
    c.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
    c.stroke();
  }
  function segment(a, b, r, t, palette, cloth = false) {
    let len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    c.save();
    c.translate(...a);
    c.rotate(Math.atan2(b[1] - a[1], b[0] - a[0]));
    if (!cloth) {
      c.scale(len / 68, r / 20);
      const wrist = (20 * t) / r;
      poly(
        palette[0],
        `M-16 -4Q-15 -24 5 -21L23 -20Q36 -23 49 -18L68 ${-wrist} Q86 0 68 ${wrist}L53 16Q32 26 18 20Q-16 24 -16 -4Z`,
        3.1,
      );
      poly(
        palette[1],
        "M-14 1Q-11 20 19 15L13 10Q31 21 54 11L68 6L68 12L52 15Q29 25 18 19Q-14 21 -14 1 M8 -17Q28 -16 18 0L25 -10L39 -15L24 -14Z",
      );
      poly(
        palette[2],
        "M-11 -5Q-5 -23 17 -15L8 -11L13 -12L0 -2L1 -8Z M19 7Q29 -23 55 -12L43 -10L54 -8L37 -5Z",
      );
      line(palette[1], 1.6, 49, 6, 59, 2, 65, -4);
      c.restore();
      return;
    }
    poly(
      palette[0],
      `M0 ${-r} Q${len * 0.55} ${-r - 4} ${len} ${-t} Q${len + 1.7 * t} 0 ${len} ${t} Q${len * 0.52} ${r + 3} 0 ${r} Q${-1.7 * r} 0 0 ${-r}`,
      3.5,
    );
    poly(
      palette[1],
      `M${-r * 0.63} ${r * 0.37} Q${len * 0.36} ${r * 0.75} ${len + t * 0.7} 0 L${len} ${t - 1} L0 ${r - 1}Z`,
    );
    poly(
      palette[2],
      `M${-r * 0.5} ${-r * 0.47} L${len * 0.27} ${-r + 1} L${len} ${-t + 2} Q${len * 0.45} ${-t + 6} ${len * 0.28} ${-r * 0.45}Z`,
    );
    if (cloth) poly("#0608118c", `M${len * 0.96} ${-t}l-9 14 3 -9 -37 15z M${len * 0.3} ${r}l-9 -17 32 19z`);
    c.restore();
  }
  function hinge(a, b, length, sign) {
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      d = Math.hypot(dx, dy) || 1;
    const h = sign * Math.sqrt(Math.max(0, length * length - (d * d) / 4));
    return [(a[0] + b[0]) / 2 - (dy / d) * h, (a[1] + b[1]) / 2 + (dx / d) * h];
  }
  const kick = action === "kick",
    punch = action === "punch",
    atk = kick || punch;
  const phase = atk ? clamp(p / 0.39, 0, 1) : 0;
  const ext = atk
    ? p < 0.39
      ? Math.pow(phase, 2)
      : p < 0.54
        ? 1
        : Math.max(0, 1 - (p - 0.54) / 0.46) ** 1.5
    : 0;
  const load = atk ? Math.sin(phase * PI) : 0;
  const crouch = f.duck,
    guard = f.guard,
    hop = clamp(f.y / 80, 0, 1);
  const walk = f.moving ? Math.sin(f.step) : 0;
  const sway = Math.sin(f.time * 3) * 3;
  const swing = flexibleStrike(f) ? swingPose(w.id === 3, p, sway) : null;
  const hit = recoil(f);
  const down = f.down;
  const pole = w?.shaft != null ? polePose(w, guard, punch, ext, load, sway, hit) : null;
  const dx = ext * (kick ? 6 : 21) - load * 9 - 15 * hit + 21 * pivot + 15 * cast;
  const dy = crouch * 88 + hop * 10 + sway + Math.abs(walk) * 4 + load * 9;
  c.save();
  c.lineJoin = "round";
  c.lineCap = "round";
  c.translate(x, 613);
  oval("rgba(26,12,11,.3)", 0, 0, 108 - f.y * 0.16, 12 - f.y * 0.02);
  oval("rgba(26,12,11,.2)", 0, 0, 76 - f.y * 0.16, 7);
  c.scale(face, 1);
  c.translate(0, -y);
  if (down) {
    c.translate(-down * 24, -down * 32);
    c.rotate(-down * 1.49);
  }
  c.translate(0, -150);
  if (roll) {
    // Rotate around the tucked body's center just above the floor.
    const spin = rollTurns(p) * 2 * PI;
    c.translate(0, 14 * tuck);
    c.save();
    c.globalAlpha = tuck;
    poly("#ffd37b99", "M-35 132Q-112 143-210 116Q-121 156 36 134Z");
    poly("#fff3cc", "M-15 133Q-127 129-187 75Q-136 135-15 133Z");
    c.rotate(spin);
    for (const angle of [0, PI]) {
      c.rotate(angle);
      poly("#ffd36cbb", "M-127 33A132 132 0 0 1 86-99Q-97-203-127 33Z");
      poly("#fff8da", "M-128-11Q-112-96-34-123Q-114-102-128-11Z");
    }
    c.restore();
    c.rotate(spin);
    c.translate(-48 * tuck, 74 * tuck);
  } else if (flip) {
    c.translate(0, -36);
    c.rotate(2 * PI * ease(0.06, 0.94, p));
    c.translate(0, 36);
  }
  if (snap) {
    c.save();
    c.globalAlpha = snap;
    if (sweep) {
      poly("#ffd57099", "M-157 118Q18 197 243 90Q95 178-157 118Z");
      poly("#fff7d5", "M17 154Q136 142 239 92Q169 138 17 154Z");
    } else {
      poly("#fff8dc99", "M80 66Q245 11 245-167Q280-8 80 66Z");
      poly("#fffdf4", "M172 15Q241-47 253-150Q250-42 172 15Z");
    }
    c.restore();
  }
  const hip = [dx, dy];
  function leg(front) {
    const s = front ? 1 : -1;
    let foot = [
      s * (83 + walk * 26 - crouch * 5),
      140 - Math.max(0, s * Math.cos(f.step)) * Math.abs(walk) * 23 - hop * (front ? 62 : 31),
    ];
    let knee = hinge([dx + 19 * s, dy], foot, 81, -s);
    if (roll) {
      knee = [mix(knee[0], 95 + s * 19, tuck), mix(knee[1], -51 + s * 12, tuck)];
      foot = [mix(foot[0], 8 + s * 17, tuck), mix(foot[1], 9 + s * 7, tuck)];
    } else if (flip) {
      knee = [mix(knee[0], 50 + s * 26, tuck), mix(knee[1], -61 + s * 12, tuck)];
      foot = [mix(foot[0], -38 + s * 30, tuck), mix(foot[1], 24 + s * 7, tuck)];
    } else if (sweep && !front) {
      // Start with the rear heel behind the body, then circle it past the planted foot.
      foot = [mix(-83 - 70 * pivot, 205, snap), mix(140, 106, pivot)];
      knee = [mix(knee[0], 114, snap), mix(knee[1], 82, snap)];
    } else if (high && front) {
      const chamber = pivot * (1 - snap);
      knee = [mix(knee[0], 111, pivot), mix(knee[1], -79 - 16 * snap, pivot)];
      foot = [mix(83, 216, snap) - 25 * chamber, mix(140, -147, snap) - 114 * chamber];
    } else if (high || sweep) {
      foot[0] = mix(foot[0], sweep ? 7 : -20, pivot);
      knee = hinge([dx + 19 * s, dy], foot, 81, -s);
    } else if (kick && front) {
      const up = Math.sin(PI * Math.min(1, p / 0.86));
      knee = [mix(knee[0], 111, ext * 0.7 + up * 0.3), mix(knee[1], dy - 36, Math.min(1, ext + up * 0.84))];
      foot = [mix(foot[0], 216, ext), mix(foot[1], dy - 54, ext) - up * 55 * (1 - ext)];
    }
    const top = [dx + 15 * s, dy];
    c.save();
    c.translate(...foot);
    if (front && kick) c.translate(13 * ext, -7 * ext);
    if (sweep && !front) c.rotate(PI * snap);
    if (high && front) c.rotate(-0.98 * pivot);
    if (front && kick) c.rotate(-0.78 * ext);
    c.scale(front ? 1 : -1, 1);
    const shoe = a.suit === "red" ? "#ed1625" : a.name === "Simu" || a.name === "Best" ? base : "#30333f";
    poly(shoe, "M-19 4L-17 -16L13 -16Q23 -9 37 -6Q52 1 43 10L-19 10Z", 3.8);
    if (shoe !== base) {
      poly("#12131a", "M-19 5 L22 4 Q32 -9 43 -1 L45 9 L-19 10Z", 2);
      line("#8b929c", 2, -16, 7, 39, 6);
      line(ink, 2.2, 9, -8, 20, -11, 13, -4, 23, -6);
    }
    c.restore();
    segment(top, knee, 31, 26, black, true);
    segment(knee, [foot[0], foot[1] - 23], 25, 19, black, true);
    oval(black[0], ...knee, 24, 22);
    poly(black[2], `M${knee[0] - 18} ${knee[1] + 8}l30 -24 -6 12 11 -5z`);
    if (!["master", "long", "plain"].includes(a.suit)) {
      const col = red ? "#ef2231" : "#d7d9e2";
      for (const off of [14, 20])
        line(
          col,
          3.2,
          top[0] + s * off,
          top[1],
          knee[0] + s * off,
          knee[1],
          foot[0] + s * off * 0.79,
          foot[1] - 24,
        );
    }
    c.save();
    c.translate(foot[0], foot[1] - 18);
    c.rotate(Math.atan2(knee[0] - foot[0], foot[1] - knee[1]));
    poly(black[0], "M-18 -13L-22 -4L-15 5L14 6L20 -6L16 -11", 3);
    poly(black[2], "M-19 -5L-11 -9L12 -4L4 -3L11 1Z");
    c.restore();
  }
  leg(sweep);
  leg(!sweep);
  c.translate(...hip);
  c.rotate((kick ? -0.31 : 0.13) * ext + 0.16 * crouch - 0.28 * hit - 0.07 * guard
    - (sweep ? 0.68 : 0.53) * pivot + (roll ? 0.68 : 0.41) * tuck + 0.14 * cast + lean);
  function fist() {
    poly(
      base,
      "M-12 9L-16 -3Q-18 -11 -12 -15L-7 -15Q-5 -19 1 -17Q5 -20 9 -17Q16 -17 16 -9L17 5Q13 16 3 16L-5 14Z",
      3.2,
    );
    poly(shade, "M-12 6Q3 12 16 0L14 9L4 15L-9 12Z");
    for (let i = 0; i < 3; i++) {
      line(shade, 1.8, 8 - i * 7, -15, 10 - i * 7, -7, 9 - i * 7, -3);
      line(light, 2, 5 - i * 7, -14, 6 - i * 7, -9);
    }
    poly(base, "M-13 10Q-24 -1 -13 -7L0 -1Q2 5 -5 6L-11 4", 2);
    line(light, 2, -13, -5, -5, -2);
    line(shade, 1.6, 5, 5, 12, 3);
  }
  function drawWeapon(front) {
    c.save();
    const strike = front && punch ? ext : 0;
    if (!front) c.scale(-1, 1);
    if (w.id === 3 || w.id === 10) {
      const staff = w.id === 3,
        count = staff ? 3 : 9,
        len = staff ? 58 : 20;
      // Trace the last 50 ms of the tip's arc, even at low frame rates.
      if (swing && p < 0.85) {
        let prev;
        c.save();
        c.translate(-swing.hand[0], -swing.hand[1]);
        for (let j = 0; j <= 10; j++) {
          const t = Math.max(0, p - (10 - j) * 0.005 / f.duration);
          const pose = swingPose(staff, t, sway);
          let [tx, ty] = pose.hand;
          for (let i = 0; i < count; i++) {
            const angle = linkAngle(staff, i, f.time, t, pose);
            const length = i === count - 1 ? len : len + 5;
            tx += length * Math.cos(angle);
            ty += length * Math.sin(angle);
          }
          if (prev) {
            c.globalAlpha = j * 0.07 * (1 - ease(0.65, 0.85, p));
            line(staff ? "#ffe6a3" : "#dbf8ff", j * 0.7, ...prev, tx, ty);
          }
          prev = [tx, ty];
        }
        c.restore();
      }
      for (let i = 0; i < count; i++) {
        const angle = linkAngle(staff, i, f.time, p, swing) - (swing ? 0 : load * 0.34);
        const start = i === 0 ? -15 : 0;
        c.save();
        c.rotate(angle);
        line(ink, staff ? 11 : 7, start, 0, len, 0);
        line(staff ? "#c17532" : "#84919c", staff ? 7 : 4, start, 0, len, 0);
        line(staff ? "#ffdc86" : "#fdfdff", 1.6, start, -1, len, -1);
        line("#333040", staff ? 9 : 5, len - 7, 0, len, 0);
        oval("#fffbe0", len, 0, 3, 3, 1.5);
        if (i < count - 1) line("#c9c6ab", 2.5, len, 0, len + 5, 0);
        c.restore();
        c.translate((len + 5) * Math.cos(angle), (len + 5) * Math.sin(angle));
      }
    } else {
      if (pole) c.rotate(pole.angle - w.shaft);
      else if (!front && w === drumsticks) c.rotate(guard ? -1.08 : -0.22 + ext * 0.46);
      else c.rotate(front ? -0.33 + (punch ? strike * 0.97 - load * 0.52 : 0) - guard * 0.38 : 0.06 + ext * 0.46);
      c.scale(w.size / 1254, w.size / 1254);
      c.translate(front ? -w.u * 1254 : -w.pair.x, front ? -w.v * 1254 : -w.pair.y);
      if (w.pair) c.clip(front ? w.pair.front : w.pair.back);
      c.drawImage(w.art, 0, 0, 1254, 1254);
    }
    c.restore();
  }
  function arm(front) {
    const shoulder = front ? [39, -118] : [-38, -113];
    const low = a.suit === "master" || a.suit === "white";
    let hand = front
      ? [111 + sway, -122 + sway]
      : w?.pair
        ? [-72, -87 + sway]
        : low
          ? [-31, -51 + sway]
          : [-17, -110 + sway];
    if (guard) {
      hand = front ? [64, -171] : [37, -151];
    }
    if (breathing || lasers) {
      hand = [mix(hand[0], front ? 76 : -74, brace), mix(hand[1], front ? -55 : -24, brace)];
    } else if (casting) {
      hand = front ? [49 + cast * 81, -94] : [29 + cast * 59, -42];
    } else if (flip || roll) {
      hand = [mix(hand[0], front ? 53 : 17, tuck), mix(hand[1], -41, tuck)];
    } else if (sweep || high) {
      const target = front ? [88, -135] : sweep ? [-105, 6] : [-115, -63];
      hand = [mix(hand[0], target[0], pivot), mix(hand[1], target[1], pivot)];
    } else if (pole) {
      hand = front ? pole.lead : pole.rear;
    } else if (front && swing) {
      hand = swing.hand;
    } else if (front && punch) {
      const extension = !w ? 179 : w === drumsticks ? 138 : w.id === 6 ? 153 : w.id === 7 ? 126 : 94;
      hand = [mix(hand[0], extension, ext) - load * 32, mix(hand[1], -145, ext) + load * 18];
    }
    if (!pole) {
      if (!front && kick) hand = [hand[0] - ext * 45, hand[1] + ext * 70];
      hand[0] -= hit * 26;
      hand[1] += hit * 30;
    }
    let elbow = hinge(shoulder, hand, 67, front ? 1 : -1);
    if (!front && !casting && !flip && !roll) {
      elbow = pole
        ? [hand[0] * 0.64 - 52, -53 + (hand[1] + 83) * 0.35]
        : [-80 + guard * 70 - ext * 8, -62 - guard * 20];
    }
    if (guard && front) elbow = [75, -86];
    segment(shoulder, elbow, 20, 15, skinColor);
    if (sleeves)
      segment(
        shoulder,
        [mix(shoulder[0], elbow[0], 0.55), mix(shoulder[1], elbow[1], 0.55)],
        23,
        21,
        a.suit === "grey" ? ["#93959b", "#595a60", "#c2c4cc"] : black,
        true,
      );
    if (sleeves && a.suit !== "grey") {
      c.save();
      c.translate(...shoulder);
      c.rotate(Math.atan2(elbow[1] - shoulder[1], elbow[0] - shoulder[0]));
      let len = Math.hypot(elbow[1] - shoulder[1], elbow[0] - shoulder[0]) * 0.55;
      line(trim, 4, len + 5, -20, len + 13, 0, len + 5, 19);
      c.restore();
    }
    segment(elbow, hand, 15, 10, skinColor);
    if (!sleeves && red) {
      c.save();
      c.translate(...shoulder);
      c.rotate(Math.atan2(elbow[1] - shoulder[1], elbow[0] - shoulder[0]));
      poly(trim, "M5 -23Q-17 0 6 23L-4 23Q-23 0 -5 -23Z", 2);
      c.restore();
    }
    if (pole) {
      if (!front) poleGrip(false);
      return;
    }
    c.save();
    c.translate(...hand);
    if (w && (front || w.pair)) drawWeapon(front);
    c.rotate(front && swing ? swing.grip + 1.02 : front && punch ? ext * 1.25 : 0);
    if (
      front &&
      !w &&
      !punch &&
      !guard &&
      (casting || ["Sifu", "Simu", "Clarke", "Lincoln", "Bullock", "Frisby"].includes(a.name))
    ) {
      poly(
        base,
        "M-11 7L-17 -13Q-17 -19 -10 -11L-8 -7L-5 -31Q-1 -37 2 -32Q7 -40 10 -32Q15 -35 16 -26Q21 -28 20 -22L17 -2Q14 15 -4 14Z",
        3,
      );
      line(shade, 2, 0, -14, 2, -31);
      line(shade, 2, 6, -14, 9, -31);
      line(shade, 2, 11, -11, 15, -25);
      line(shade, 2, -5, -4, 8, 4);
    } else fist();
    c.restore();
  }
  function poleGrip(front) {
    c.save();
    c.translate(...(front ? pole.lead : pole.rear));
    if (front) drawWeapon(true);
    c.rotate(pole.angle + 0.75);
    fist();
    c.restore();
  }
  if (!guard || pole) arm(true);
  const heavy = ["Peter", "Frisby", "Bullock"].includes(a.name);
  c.save();
  c.scale(heavy ? 1.18 : 1, 1);
  poly(
    coat[0],
    "M-41 -135L-20 -147H24L49 -132Q58 -101 44 -50L46 -16L58 23Q19 35 3 25L-3 15L-14 31L-62 23L-45 -22L-54 -99Z",
    4,
  );
  poly(
    coat[1],
    "M-49 -109L-24 -78L-40 -85L-17 -41L-4 -22L-44 -39Z M45 -101L19 -51L32 -58L2 -31L43 -44Z M-39 -17L-49 16L-6 -15Z",
  );
  poly(
    coat[2],
    "M-41 -132L-27 -138L-11 -107L-33 -127L-40 -111Z M44 -126L38 -101L31 -89L35 -116Z M-35 -62L-23 -51L-22 -57L6 -36Z",
  );
  poly(shade, "M-19 -154L19 -154L26 -137L8 -105L-22 -138Z", 3);
  line(trim, 5, -21, -141, 8, -105, 23, -138);
  line(trim, 4, 8, -105, 7, 20, 18, 28, 53, 22);
  for (let y = -98; y < -22; y += 21) {
    line(trim, 5, -2, y, 17, y);
    oval(trim, 8, y, 3, 3, 1);
  }
  const mark = red || a.suit === "master" ? "#ed2435" : a.suit === "white" ? "#0c1016" : "#eee";
  for (const s of [-1, 1]) {
    line(mark, 2, 33, -95, 33 + 5 * s, -99, 33 + 9 * s, -95, 33 + 5 * s, -91, 33, -95);
    line(mark, 2, 33, -95, 29, -95 + 5 * s, 33, -95 + 9 * s, 37, -95 + 5 * s, 33, -95);
  }
  const sash = a.suit === "sleeves" ? "#8b193a" : "#13141e";
  line(ink, 17, -42, -18, 10, -14, 43, -21);
  line(sash, 12, -42, -18, 10, -14, 43, -21);
  if (!red) line(a.suit === "master" ? "#a92924" : "#a4a3a8", 3, -42, -18, 10, -14, 43, -21);
  line(sash, 10, 16, -14, 21 - sway, 34, 15 - sway, 54);
  line(sash, 9, 18, -14, 27 - sway, 28, 28 - sway, 42);
  oval(sash, 17, -13, 11, 9, 2);
  if (["Sifu", "Banks", "Norton", "Frisby"].includes(a.name)) {
    for (let i = 0; i <= 30; i++) {
      let t = i / 30;
      oval("#df9b56", -25 + 53 * t, -137 + 77 * Math.sin(t * PI), 3.7, 3.7, 1);
    }
  }
  c.restore();
  // Keep the pole above the coat but the spear tassel behind the face.
  if (pole) poleGrip(true);
  // Cut at the jaw line to retain each painted face and hairstyle.
  c.save();
  c.translate(5, -175);
  c.rotate(hit * -0.15 + crouch * 0.09 - lean);
  c.save();
  const k = 85 / a.h;
  c.scale(k, k);
  c.translate(-a.x, -a.h * 0.5);
  const path = a.contour || [
    a.x - 112,
    a.h * 0.78,
    a.x - 62,
    a.h * 0.94,
    a.x + 19,
    a.h + 5,
    a.x + 79,
    a.h * 0.93,
    a.x + 120,
    a.h * 0.7,
  ];
  c.beginPath();
  c.moveTo(a.x - 185, 0);
  c.lineTo(a.x - 185, a.h * 0.53);
  for (let i = 0; i < path.length; i += 2) c.lineTo(path[i], path[i + 1]);
  c.lineTo(a.x + 166, a.h * 0.52);
  c.lineTo(a.x + 166, 0);
  c.closePath();
  c.clip();
  c.drawImage(a.art, 0, 0);
  c.restore();
  if (breathing || lasers) {
    const [lx, ly, rx, ry, mx, my] = facePoints[a.name];
    const scale = 85 / 200;
    const end = tip - dx - 5 * Math.cos(lean) - 175 * Math.sin(lean);
    if (breathing) {
      c.translate(mx * scale, my * scale);
      drawBreath(c, end - mx * scale, p);
    } else {
      drawEyeBeam(c, lx * scale, ly * scale, end, 1, p);
      drawEyeBeam(c, rx * scale, ry * scale, end, -1, p);
    }
  }
  c.restore();
  arm(false);
  if (guard && !pole) arm(true);
  c.restore();
  if (guard) {
    c.save();
    c.translate(x + face * 72, 613 - y - 245 + dy);
    c.scale(face, 1);
    c.beginPath();
    c.arc(-53, 0, 93, -1.1, 1.1);
    c.shadowColor = "#86edff";
    c.shadowBlur = 14;
    c.lineWidth = 5;
    c.strokeStyle = "#a4edff";
    c.stroke();
    c.restore();
  }
}
