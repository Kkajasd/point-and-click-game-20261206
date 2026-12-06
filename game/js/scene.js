// The Clockmaker's Attic — the painted room.
// Every wall, beam, clock and floorboard is drawn with canvas shapes and
// gradients, so the game ships no image files at all. drawScene paints the
// static room plus the small living details: the swinging pendulum, the
// drifting dust, the lamp's warm glow and the moon in the round window.

import { STEPS } from './state.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function plankFloor(ctx) {
  // Wooden floorboards, darker toward the front of the room.
  const floor = ctx.createLinearGradient(0, 560, 0, 800);
  floor.addColorStop(0, '#6b4a2f');
  floor.addColorStop(1, '#4a2f1c');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 560, 1280, 240);
  ctx.strokeStyle = 'rgba(30, 16, 8, 0.45)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 7; i++) {
    const y = 566 + i * 34;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1280, y);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(30, 16, 8, 0.25)';
  for (let i = 0; i < 12; i++) {
    const x = 90 + i * 110 + (i % 3) * 30;
    ctx.beginPath();
    ctx.moveTo(x, 560);
    ctx.lineTo(x - 24, 800);
    ctx.stroke();
  }
  // The oval rug in the middle of the floor.
  ctx.save();
  ctx.translate(700, 648);
  ctx.scale(1, 0.32);
  const rug = ctx.createRadialGradient(0, 0, 10, 0, 0, 230);
  rug.addColorStop(0, '#a33327');
  rug.addColorStop(0.7, '#7e2a20');
  rug.addColorStop(1, '#5c1d16');
  ctx.fillStyle = rug;
  ctx.beginPath();
  ctx.arc(0, 0, 230, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(0, 0, 185, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(217, 164, 65, 0.6)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 120, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function roundWindow(ctx, time) {
  // The round window, high on the right wall: a full moon and stars.
  const cx = 1085;
  const cy = 185;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, 92, 0, Math.PI * 2);
  ctx.clip();
  const sky = ctx.createLinearGradient(cx, cy - 92, cx, cy + 92);
  sky.addColorStop(0, '#1c2a52');
  sky.addColorStop(1, '#3c4a7a');
  ctx.fillStyle = sky;
  ctx.fillRect(cx - 92, cy - 92, 184, 184);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  const stars = [[1020, 130], [1050, 110], [1120, 120], [1150, 160], [1035, 200], [1140, 210], [1080, 105]];
  stars.forEach(([sx, sy], i) => {
    const twinkle = 0.5 + 0.5 * Math.sin(time / 600 + i * 1.7);
    ctx.globalAlpha = 0.4 + 0.6 * twinkle;
    ctx.beginPath();
    ctx.arc(sx, sy, 2.2, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;
  const moon = ctx.createRadialGradient(cx + 18, cy - 22, 6, cx + 18, cy - 22, 34);
  moon.addColorStop(0, '#fffbe8');
  moon.addColorStop(1, '#e8d9a0');
  ctx.fillStyle = moon;
  ctx.beginPath();
  ctx.arc(cx + 18, cy - 22, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(180, 160, 110, 0.5)';
  ctx.beginPath();
  ctx.arc(cx + 8, cy - 30, 6, 0, Math.PI * 2);
  ctx.arc(cx + 28, cy - 12, 4, 0, Math.PI * 2);
  ctx.fill();
  // Distant rooftops under the moon.
  ctx.fillStyle = '#141c38';
  ctx.beginPath();
  ctx.moveTo(cx - 92, cy + 92);
  ctx.lineTo(cx - 40, cy + 40);
  ctx.lineTo(cx + 10, cy + 92);
  ctx.lineTo(cx + 55, cy + 55);
  ctx.lineTo(cx + 92, cy + 92);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  // Wooden frame and crossbars.
  ctx.strokeStyle = '#5a3a22';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(cx, cy, 92, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx - 92, cy);
  ctx.lineTo(cx + 92, cy);
  ctx.moveTo(cx, cy - 92);
  ctx.lineTo(cx, cy + 92);
  ctx.stroke();
  // A soft shaft of moonlight falling on the floor.
  ctx.save();
  ctx.globalAlpha = 0.1;
  ctx.fillStyle = '#bcd0ff';
  ctx.beginPath();
  ctx.moveTo(cx - 60, cy + 80);
  ctx.lineTo(cx + 60, cy + 80);
  ctx.lineTo(cx + 150, 640);
  ctx.lineTo(cx - 150, 640);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function shelves(ctx) {
  // Shelves of small clocks on the upper-left wall.
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(56, 176, 300, 12);
  ctx.fillRect(56, 286, 300, 12);
  const clocks = [
    { x: 90, y: 150, r: 22, hue: '#e8d9a0' },
    { x: 170, y: 152, r: 18, hue: '#c98f4e' },
    { x: 245, y: 148, r: 24, hue: '#d9a441' },
    { x: 320, y: 152, r: 17, hue: '#e8d9a0' },
    { x: 120, y: 262, r: 20, hue: '#c98f4e' },
    { x: 210, y: 258, r: 23, hue: '#e8d9a0' },
    { x: 300, y: 262, r: 19, hue: '#d9a441' },
  ];
  clocks.forEach(({ x, y, r, hue }) => {
    ctx.fillStyle = '#3d2716';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = hue;
    ctx.beginPath();
    ctx.arc(x, y, r - 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2a1a0e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y - r + 9);
    ctx.moveTo(x, y);
    ctx.lineTo(x + r - 11, y + 4);
    ctx.stroke();
  });
}

function cuckooClock(ctx, time, wound) {
  // The big cuckoo clock on the wall, the puzzle's middle step.
  const x = 420;
  const y = 108;
  ctx.fillStyle = '#4a2f1c';
  roundRect(ctx, x, y, 132, 210, 10);
  ctx.fill();
  ctx.fillStyle = '#6b4a2f';
  ctx.beginPath();
  ctx.moveTo(x + 8, y);
  ctx.lineTo(x + 66, y - 34);
  ctx.lineTo(x + 124, y);
  ctx.closePath();
  ctx.fill();
  // Round face.
  ctx.fillStyle = '#f4ead2';
  ctx.beginPath();
  ctx.arc(x + 66, y + 78, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2a1a0e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x + 66, y + 78, 46, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(x + 66 + Math.sin(a) * 40, y + 78 - Math.cos(a) * 40);
    ctx.lineTo(x + 66 + Math.sin(a) * 44, y + 78 - Math.cos(a) * 44);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(x + 66, y + 78);
  ctx.lineTo(x + 66, y + 78 - 30);
  ctx.moveTo(x + 66, y + 78);
  ctx.lineTo(x + 66 + 22, y + 78 + 8);
  ctx.stroke();
  // Little door above the face; it stands open once the clock is wound.
  ctx.fillStyle = '#3d2716';
  ctx.fillRect(x + 46, y + 12, 40, 26);
  if (wound) {
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.arc(x + 66, y + 25, 9, 0, Math.PI * 2);
    ctx.fill();
  }
  // The pendulum, swinging only once the clock is wound.
  const swing = wound ? Math.sin(time / 450) * 0.35 : 0;
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + 66, y + 132);
  ctx.lineTo(x + 66 + Math.sin(swing) * 52, y + 132 + Math.cos(swing) * 52);
  ctx.stroke();
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.arc(x + 66 + Math.sin(swing) * 52, y + 132 + Math.cos(swing) * 52, 12, 0, Math.PI * 2);
  ctx.fill();
  // Pine-cone weights.
  ctx.fillStyle = '#2a1a0e';
  ctx.beginPath();
  ctx.ellipse(x + 34, y + 200, 8, 16, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 98, y + 200, 8, 16, 0, 0, Math.PI * 2);
  ctx.fill();
}

function workbench(ctx, gearOut) {
  // The workbench on the left: tools, the drawer with the brass key, and
  // (once the clock is wound) the gear the clock spat out.
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(52, 470, 300, 16);
  ctx.fillStyle = '#4a2f1c';
  ctx.fillRect(62, 486, 14, 110);
  ctx.fillRect(328, 486, 14, 110);
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(52, 430, 300, 40);
  // The drawer front and its brass knob.
  ctx.fillStyle = '#7a5230';
  roundRect(ctx, 76, 496, 120, 62, 6);
  ctx.fill();
  ctx.strokeStyle = '#3d2716';
  ctx.lineWidth = 2;
  roundRect(ctx, 76, 496, 120, 62, 6);
  ctx.stroke();
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.arc(136, 527, 9, 0, Math.PI * 2);
  ctx.fill();
  // Scattered tools: a screwdriver, a hammer, a tiny oil can.
  ctx.save();
  ctx.translate(230, 452);
  ctx.rotate(0.25);
  ctx.fillStyle = '#c0392b';
  ctx.fillRect(-4, -26, 8, 34);
  ctx.fillStyle = '#cfd4d8';
  ctx.fillRect(-3, -44, 6, 20);
  ctx.restore();
  ctx.save();
  ctx.translate(300, 458);
  ctx.rotate(-0.4);
  ctx.fillStyle = '#8a5a2e';
  ctx.fillRect(-4, -20, 8, 34);
  ctx.fillStyle = '#5d6d7e';
  ctx.fillRect(-16, -30, 32, 12);
  ctx.restore();
  ctx.fillStyle = '#2e86c1';
  roundRect(ctx, 268, 428, 26, 34, 6);
  ctx.fill();
  // The gear the clock spat out, lying on the bench when it is out.
  if (gearOut) {
    ctx.save();
    ctx.translate(196, 452);
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.moveTo(Math.cos(a) * 12, Math.sin(a) * 12);
      ctx.lineTo(Math.cos(a + 0.2) * 20, Math.sin(a + 0.2) * 20);
      ctx.lineTo(Math.cos(a + 0.5) * 20, Math.sin(a + 0.5) * 20);
      ctx.lineTo(Math.cos(a + 0.7) * 12, Math.sin(a + 0.7) * 12);
    }
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, 0, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6b4a2f';
    ctx.beginPath();
    ctx.arc(0, 0, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function birdcage(ctx, time, singing) {
  // The brass songbird's cage, hanging from a beam on the right.
  const cx = 930;
  const top = 150;
  ctx.strokeStyle = '#2a1a0e';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx, 96);
  ctx.lineTo(cx, top);
  ctx.stroke();
  if (singing) {
    const glow = ctx.createRadialGradient(cx, top + 90, 10, cx, top + 90, 130);
    glow.addColorStop(0, 'rgba(255, 214, 120, 0.5)');
    glow.addColorStop(1, 'rgba(255, 214, 120, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(cx - 130, top - 40, 260, 260);
  }
  ctx.fillStyle = '#8a6d2f';
  ctx.beginPath();
  ctx.arc(cx, top + 6, 26, Math.PI, 0);
  ctx.fill();
  ctx.strokeStyle = '#b08d3e';
  ctx.lineWidth = 3;
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath();
    ctx.moveTo(cx + i * 14, top + 6);
    ctx.quadraticCurveTo(cx + i * 18, top + 90, cx + i * 14, top + 168);
    ctx.stroke();
  }
  ctx.strokeStyle = '#8a6d2f';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(cx, top + 92, 58, 12, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(cx, top + 168, 52, 10, 0, 0, Math.PI * 2);
  ctx.stroke();
  // The little brass bird on its perch.
  const bob = singing ? Math.sin(time / 90) * 3 : 0;
  const by = top + 128 + bob;
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.ellipse(cx, by, 16, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx + 12, by - 10, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a6d2f';
  ctx.beginPath();
  ctx.moveTo(cx + 19, by - 11);
  ctx.lineTo(cx + 27, by - 8);
  ctx.lineTo(cx + 19, by - 7);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2a1a0e';
  ctx.beginPath();
  ctx.arc(cx + 14, by - 12, 1.8, 0, Math.PI * 2);
  ctx.fill();
  // A tiny wing, raised when she sings.
  ctx.strokeStyle = '#a8842f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx - 4, by - 4);
  ctx.quadraticCurveTo(cx - 16, by - 12 - (singing ? 8 : 0), cx - 12, by + 6);
  ctx.stroke();
  // Music notes drifting up when she sings.
  if (singing) {
    ctx.fillStyle = 'rgba(60, 40, 10, 0.85)';
    ctx.font = 'bold 26px Georgia, serif';
    const notes = ['♪', '♫', '♪'];
    notes.forEach((note, i) => {
      const phase = ((time / 1400 + i / 3) % 1);
      ctx.globalAlpha = 1 - phase;
      ctx.fillText(note, cx + 40 + i * 22, top + 60 - phase * 90);
    });
    ctx.globalAlpha = 1;
  }
}

function hangingLamp(ctx, time) {
  // The lamp over the middle of the room, with its warm pool of light.
  const cx = 640;
  ctx.strokeStyle = '#2a1a0e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, 0);
  ctx.lineTo(cx, 66);
  ctx.stroke();
  const flicker = 0.9 + 0.1 * Math.sin(time / 300);
  const glow = ctx.createRadialGradient(cx, 92, 8, cx, 92, 260);
  glow.addColorStop(0, `rgba(255, 205, 110, ${0.34 * flicker})`);
  glow.addColorStop(1, 'rgba(255, 205, 110, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(cx - 260, 0, 520, 420);
  ctx.fillStyle = '#2e7d32';
  ctx.beginPath();
  ctx.moveTo(cx - 46, 92);
  ctx.lineTo(cx + 46, 92);
  ctx.lineTo(cx + 26, 62);
  ctx.lineTo(cx - 26, 62);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.arc(cx, 96, 10, 0, Math.PI * 2);
  ctx.fill();
}

function dustMotes(ctx, time) {
  ctx.fillStyle = 'rgba(255, 230, 170, 0.5)';
  for (let i = 0; i < 26; i++) {
    const x = (i * 173 + 60) % 1280;
    const y = 120 + ((i * 97 + time / 40) % 460);
    const r = 1 + (i % 3) * 0.6;
    ctx.globalAlpha = 0.25 + 0.25 * Math.sin(time / 700 + i);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function drawScene(ctx, time, gameState) {
  const wound = gameState.step >= STEPS.CLOCK_WOUND;
  const gearOut = gameState.step === STEPS.CLOCK_WOUND;
  const singing = gameState.step >= STEPS.BIRD_SINGS;

  // Plaster wall, warm from the lamp, cool near the window.
  const wall = ctx.createLinearGradient(0, 0, 1280, 0);
  wall.addColorStop(0, '#b98a52');
  wall.addColorStop(0.55, '#c79a5e');
  wall.addColorStop(1, '#8a6a48');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, 1280, 566);
  // Wooden beams.
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(0, 0, 1280, 18);
  ctx.fillRect(0, 300, 1280, 12);
  ctx.fillRect(392, 0, 14, 566);
  ctx.fillRect(1010, 0, 14, 566);

  roundWindow(ctx, time);
  shelves(ctx);
  cuckooClock(ctx, time, wound);
  plankFloor(ctx);
  workbench(ctx, gearOut);
  birdcage(ctx, time, singing);
  hangingLamp(ctx, time);
  dustMotes(ctx, time);

  // A soft vignette so the painted room feels like a storybook page.
  const vignette = ctx.createRadialGradient(640, 330, 260, 640, 330, 820);
  vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vignette.addColorStop(1, 'rgba(20, 10, 4, 0.42)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, 1280, 800);
}
