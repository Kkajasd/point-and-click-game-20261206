// The Clockmaker's Attic — hotspots.
// Each hotspot is a named, clickable region of the painted scene with a
// label the player sees on hover. Elara's hotspot follows her as she walks.
// The painter draws a soft glow around the hotspot under the mouse, and the
// cursor changes to a pointer with a verb, so every hotspot looks usable.

import { state } from './state.js';

// Hotspot geometry in canvas coordinates (the canvas is 1280 x 800).
// x, y, w, h are the clickable box; footX is where Elara walks to.
export const HOTSPOTS = [
  {
    id: 'drawer',
    label: 'Workbench drawer',
    verb: 'Open',
    x: 70, y: 490, w: 132, h: 76,
    footX: 180,
    visible: () => true,
  },
  {
    id: 'clock',
    label: 'Cuckoo clock',
    verb: 'Wind',
    x: 414, y: 100, w: 144, h: 224,
    footX: 486,
    visible: () => true,
  },
  {
    id: 'gear',
    label: 'Brass gear',
    verb: 'Take',
    x: 172, y: 428, w: 52, h: 52,
    footX: 196,
    visible: () => state.step === 2,
  },
  {
    id: 'birdcage',
    label: "Songbird's cage",
    verb: 'Wind up',
    x: 862, y: 140, w: 136, h: 210,
    footX: 930,
    visible: () => true,
  },
  {
    id: 'elara',
    label: 'Elara the clockmaker',
    verb: 'Talk',
    x: 0, y: 0, w: 0, h: 0, // follows Elara; see hotspotBox
    footX: 0,
    visible: () => true,
    followsElara: true,
  },
  {
    id: 'cat',
    label: 'Miso the cat',
    verb: 'Pet',
    x: 736, y: 580, w: 140, h: 70,
    footX: 800,
    visible: () => true,
  },
  {
    id: 'window',
    label: 'Round window',
    verb: 'Look',
    x: 990, y: 88, w: 190, h: 196,
    footX: 1085,
    visible: () => true,
  },
];

export function hotspotBox(hotspot) {
  if (hotspot.followsElara) {
    const x = state.elara.x;
    return { x: x - 48, y: 440, w: 96, h: 166 };
  }
  return { x: hotspot.x, y: hotspot.y, w: hotspot.w, h: hotspot.h };
}

export function visibleHotspots() {
  return HOTSPOTS.filter((hotspot) => hotspot.visible());
}

export function hotspotAt(px, py) {
  for (const hotspot of visibleHotspots()) {
    const box = hotspotBox(hotspot);
    if (px >= box.x && px <= box.x + box.w && py >= box.y && py <= box.y + box.h) {
      return hotspot;
    }
  }
  return null;
}

// The verb the cursor shows for a hotspot, given what the player holds.
export function verbFor(hotspot) {
  if (hotspot.id === 'clock' && state.inventory.some((item) => item.id === 'key' && !item.used)) {
    return 'Use key';
  }
  if (hotspot.id === 'birdcage' && state.inventory.some((item) => item.id === 'gear' && !item.used)) {
    return 'Fit gear';
  }
  if (hotspot.id === 'drawer' && state.step >= 1) return 'Look';
  return hotspot.verb;
}

export function drawHotspotGlow(ctx, time) {
  const hovered = state.hover;
  if (!hovered) return;
  const box = hotspotBox(hovered);
  const pulse = 0.5 + 0.22 * Math.sin(time / 280);
  ctx.save();
  ctx.strokeStyle = `rgba(255, 214, 120, ${pulse})`;
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 7]);
  ctx.lineDashOffset = -time / 40;
  ctx.beginPath();
  ctx.roundRect(box.x - 6, box.y - 6, box.w + 12, box.h + 12, 12);
  ctx.stroke();
  ctx.restore();
}

// A small label above the hotspot under the mouse: "Wind · Cuckoo clock".
export function drawHotspotLabel(ctx) {
  const hovered = state.hover;
  if (!hovered) return;
  const box = hotspotBox(hovered);
  const text = `${verbFor(hovered)} · ${hovered.label}`;
  ctx.save();
  ctx.font = '600 17px Georgia, serif';
  const width = ctx.measureText(text).width + 24;
  let x = box.x + box.w / 2 - width / 2;
  x = Math.max(8, Math.min(1280 - width - 8, x));
  const y = Math.max(48, box.y - 40);
  ctx.fillStyle = 'rgba(30, 18, 8, 0.88)';
  ctx.beginPath();
  ctx.roundRect(x, y, width, 30, 15);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 214, 120, 0.8)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + width / 2, y + 16);
  ctx.restore();
}
