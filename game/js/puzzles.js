// The Clockmaker's Attic — the puzzle.
// One small story in four steps, solved from what Elara tells you rather
// than by trying everything on everything: the key opens the clock, the
// clock gives up the gear, the gear wakes the bird. Every hotspot answers
// from the story, and Elara remembers each step.

import { state, STEPS, addItem, hasItem, markUsed, setDialogue, showToast } from './state.js';
import { sounds } from './audio.js';
import { ELARA_LINES, NARRATOR_LINES, sayElara, sayNarrator, elaraTalkLine } from './dialogue.js';
import { renderInventory } from './inventory.js';

function setObjective(text) {
  state.objective = text;
  const bar = document.getElementById('objective-line');
  if (bar) bar.textContent = text;
}

function finishGame() {
  state.step = STEPS.BIRD_SINGS;
  state.stats.solvedAt = performance.now();
  sounds.birdsong();
  sounds.success();
  setObjective('The attic sings again — the songbird is awake.');
  setTimeout(() => {
    state.screen = 'ending';
    const overlay = document.getElementById('ending-screen');
    if (overlay) overlay.classList.remove('hidden');
    const seconds = Math.round((state.stats.solvedAt - state.stats.startedAt) / 1000);
    const stats = document.getElementById('ending-stats');
    if (stats) stats.textContent = `Solved in ${seconds} seconds · ${state.stats.clicks} clicks · Miso ${state.flags.pettedCat ? 'was petted' : 'is still waiting for a pat'}.`;
  }, 2600);
}

// The one action each hotspot runs when Elara reaches it.
export const ACTIONS = {
  drawer() {
    if (state.step >= STEPS.KEY_HELD) {
      sayNarrator(NARRATOR_LINES.drawerEmpty);
      sounds.nope();
      return;
    }
    addItem({ id: 'key', name: 'Brass Key' });
    state.step = STEPS.KEY_HELD;
    sounds.take();
    showToast('Taken: Brass Key');
    sayElara(ELARA_LINES.afterKey);
    setObjective('Wind the cuckoo clock with the brass key.');
    renderInventory();
  },

  clock() {
    if (state.step >= STEPS.CLOCK_WOUND) {
      sayNarrator('The clock ticks happily now, its pendulum swinging. The little door above the face stands open.');
      sounds.cuckoo();
      return;
    }
    if (!hasItem('key')) {
      state.flags.triedClockEarly = true;
      sayNarrator(NARRATOR_LINES.clockNeedsKey);
      sounds.nope();
      return;
    }
    markUsed('key');
    state.step = STEPS.CLOCK_WOUND;
    state.selected = null;
    sounds.wind();
    setTimeout(() => sounds.cuckoo(), 900);
    showToast('The clock is wound!');
    sayElara(ELARA_LINES.afterClock);
    setObjective('Take the brass gear the clock spat out.');
    renderInventory();
  },

  gear() {
    if (state.step !== STEPS.CLOCK_WOUND) return;
    addItem({ id: 'gear', name: 'Brass Gear' });
    state.step = STEPS.GEAR_HELD;
    sounds.take();
    showToast('Taken: Brass Gear');
    sayElara(ELARA_LINES.afterGear);
    setObjective("Fit the gear into the songbird's cage.");
    renderInventory();
  },

  birdcage() {
    if (state.step >= STEPS.BIRD_SINGS) {
      sayNarrator('The little brass bird sings on, her notes drifting up to the moon.');
      sounds.birdsong();
      return;
    }
    if (!hasItem('gear')) {
      state.flags.triedBirdEarly = true;
      sayNarrator(NARRATOR_LINES.birdNeedsGear);
      sounds.nope();
      return;
    }
    markUsed('gear');
    state.selected = null;
    sayElara('Oh — oh! Listen…');
    renderInventory();
    finishGame();
  },

  elara() {
    sayElara(elaraTalkLine());
    sounds.click();
  },

  cat() {
    state.flags.pettedCat = true;
    state.catPurredAt = performance.now();
    sounds.purr();
    if (state.step === STEPS.INTRO && !hasItem('key')) {
      sayNarrator(NARRATOR_LINES.catHint);
    } else if (state.step >= STEPS.BIRD_SINGS) {
      sayNarrator('Miso sits up tall, ears forward, listening to the songbird like it is the finest concert in the world.');
    } else {
      sayNarrator('Miso purrs, a low warm rumble, and bumps her head against your hand.');
    }
  },

  window() {
    state.flags.lookedWindow = true;
    sayNarrator(NARRATOR_LINES.windowMoon);
    sounds.click();
  },
};

export function runAction(hotspotId) {
  const action = ACTIONS[hotspotId];
  if (action) action();
}
