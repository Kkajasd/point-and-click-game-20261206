// The Clockmaker's Attic — the game loop and input.
// Boots the canvas, paints the room and its people every frame, and turns
// mouse and keyboard input into Elara walking over and doing things: click
// a hotspot and she walks to it, then the puzzle answers at once. Keyboard
// players can Tab through the hotspots and press Enter, or press 1 and 2
// to pick up inventory objects.

import { state, STEPS, resetGame, setDialogue } from './state.js';
import { drawScene } from './scene.js';
import { drawCharacters, stepWalk } from './characters.js';
import { hotspotAt, visibleHotspots, drawHotspotGlow, drawHotspotLabel, hotspotBox } from './hotspots.js';
import { runAction } from './puzzles.js';
import { renderInventory } from './inventory.js';
import { unlockAudio, sounds, toggleMute } from './audio.js';
import { ELARA_LINES, sayElara } from './dialogue.js';

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

let typedText = '';
let typedTarget = '';
let lastDialogueAt = 0;
let focusIndex = -1;

function toCanvasCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * 1280,
    y: ((event.clientY - rect.top) / rect.height) * 800,
  };
}

function walkToAndAct(hotspot) {
  state.elara.targetX = Math.max(90, Math.min(1190, hotspot.footX || 640));
  state.pendingAction = hotspot.id;
}

function activateHotspot(hotspot) {
  state.stats.clicks += 1;
  sounds.click();
  unlockAudio();
  if (state.elara.walking) return;
  walkToAndAct(hotspot);
}

canvas.addEventListener('mousemove', (event) => {
  if (state.screen !== 'play') return;
  const { x, y } = toCanvasCoords(event);
  const hotspot = hotspotAt(x, y);
  state.hover = hotspot;
  focusIndex = hotspot ? visibleHotspots().indexOf(hotspot) : focusIndex;
  canvas.style.cursor = hotspot ? 'pointer' : 'default';
});

canvas.addEventListener('mouseleave', () => {
  state.hover = null;
  canvas.style.cursor = 'default';
});

canvas.addEventListener('click', (event) => {
  if (state.screen !== 'play') return;
  const { x, y } = toCanvasCoords(event);
  const hotspot = hotspotAt(x, y);
  if (hotspot) {
    activateHotspot(hotspot);
    return;
  }
  // Clicking empty floor just walks Elara over to look around.
  state.elara.targetX = Math.max(90, Math.min(1190, x));
  state.pendingAction = null;
  state.stats.clicks += 1;
});

document.addEventListener('keydown', (event) => {
  if (state.screen !== 'play') {
    if ((event.key === 'Enter' || event.key === ' ') && state.screen === 'title') beginGame();
    return;
  }
  const hotspots = visibleHotspots();
  if (event.key === 'Tab') {
    event.preventDefault();
    focusIndex = (focusIndex + 1) % hotspots.length;
    state.hover = hotspots[focusIndex];
    return;
  }
  if (event.key === 'Enter' || event.key === ' ') {
    if (focusIndex >= 0 && hotspots[focusIndex]) {
      event.preventDefault();
      activateHotspot(hotspots[focusIndex]);
    }
    return;
  }
  if (event.key === '1' || event.key === '2') {
    const ids = ['key', 'gear'];
    const id = ids[Number(event.key) - 1];
    if (state.inventory.some((item) => item.id === id && !item.used)) {
      state.selected = state.selected === id ? null : id;
      renderInventory();
    }
    return;
  }
  if (event.key === 'Escape') {
    state.selected = null;
    state.hover = null;
    focusIndex = -1;
    renderInventory();
    return;
  }
  if (event.key.toLowerCase() === 'm') {
    const muted = toggleMute();
    setDialogue('', muted ? 'Sound off. Press M again to hear the attic.' : 'Sound on — the attic hums again.');
  }
});

function beginGame() {
  unlockAudio();
  resetGame();
  document.getElementById('title-screen').classList.add('hidden');
  document.getElementById('ending-screen').classList.add('hidden');
  renderInventory();
  sayElara(ELARA_LINES.intro);
  document.getElementById('objective-line').textContent = state.objective;
}

document.getElementById('begin-button').addEventListener('click', beginGame);
document.getElementById('again-button').addEventListener('click', () => {
  document.getElementById('ending-screen').classList.add('hidden');
  beginGame();
});

// The dialogue bar types each new line out, letter by letter.
function renderDialogueBar(time) {
  const bar = document.getElementById('dialogue-text');
  const speaker = document.getElementById('dialogue-speaker');
  if (!bar || !speaker) return;
  if (state.dialogue.at !== lastDialogueAt) {
    lastDialogueAt = state.dialogue.at;
    typedTarget = state.dialogue.text;
    typedText = '';
  }
  if (typedText.length < typedTarget.length) {
    const step = time - (renderDialogueBar.lastTick || 0);
    if (step > 18) {
      typedText = typedTarget.slice(0, typedText.length + 2);
      renderDialogueBar.lastTick = time;
    }
  }
  bar.textContent = typedText;
  speaker.textContent = state.dialogue.speaker || '—';
  speaker.style.visibility = state.dialogue.speaker ? 'visible' : 'hidden';
}

function drawToast(ctx, time) {
  if (!state.toast || time > state.toastUntil) return;
  ctx.save();
  ctx.font = '600 20px Georgia, serif';
  const width = ctx.measureText(state.toast).width + 32;
  const x = 640 - width / 2;
  ctx.fillStyle = 'rgba(30, 18, 8, 0.85)';
  ctx.beginPath();
  ctx.roundRect(x, 56, width, 38, 19);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 214, 120, 0.8)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(state.toast, 640, 76);
  ctx.restore();
}

let lastFrame = performance.now();

function frame(time) {
  const dt = Math.min(0.05, (time - lastFrame) / 1000);
  lastFrame = time;
  ctx.clearRect(0, 0, 1280, 800);

  if (state.screen === 'title') {
    // The room waits behind the title, Elara standing by her bench.
    drawScene(ctx, time, state);
    drawCharacters(ctx, time, state);
  } else {
    drawScene(ctx, time, state);
    drawCharacters(ctx, time, state);
    // Elara walks first; the action fires the moment she arrives.
    const stillWalking = stepWalk(state, dt);
    if (!stillWalking && state.pendingAction) {
      const action = state.pendingAction;
      state.pendingAction = null;
      runAction(action);
    }
    drawHotspotGlow(ctx, time);
    drawHotspotLabel(ctx);
    drawToast(ctx, time);
  }
  renderDialogueBar(time);
  requestAnimationFrame(frame);
}

// A small read-only handle for the maker's own play-tests: the game state.
window.__clockmaker = { state, STEPS };

renderInventory();
requestAnimationFrame(frame);
