// The Clockmaker's Attic — dialogue.
// Elara and the narrator remember what the player has done, so the same
// hotspot answers differently as the story moves on. Lines are shown in the
// dialogue bar with a typewriter effect (see main.js for the typing).

import { state, setDialogue, STEPS } from './state.js';

export const ELARA_LINES = {
  intro: "Oh — a visitor! My brass songbird hasn't sung in weeks. The clock lost its winding key, and the bird lost its gear. Will you help an old clockmaker?",
  afterKey: "A key! The cuckoo clock on the wall takes that very key — wind her up and see what she hides.",
  afterClock: "The clock lives again — and look, she spat out the bird's gear! Take it, dear, it belongs to the songbird.",
  afterGear: "The gear fits the little bird's chest. Wind her up — she loves moonlight, and the moon is full tonight.",
  afterBird: "She sings! Oh, listen — the whole attic is humming again. Thank you, friend. Stay for tea?",
  talkAgain: "You have kind hands and a patient heart. The attic likes you, I can tell.",
};

export const NARRATOR_LINES = {
  drawerEmpty: 'The drawer is empty now, save for dust and old screws.',
  clockNeedsKey: "The clock's keyhole is empty. It needs its winding key — Elara keeps everything in the workbench drawer.",
  birdNeedsGear: "The bird's little chest panel hangs open. A gear is missing — the cuckoo clock may know where it went.",
  windowMoon: 'The moon is full tonight, fat as a pocket watch. The songbird always sang best under a full moon.',
  catHint: 'Miso stretches and pads over to the workbench, then back. She seems to be pointing at the drawer.',
  gearTaken: 'Taken: a brass gear, still warm from the clock.',
  keyTaken: 'Taken: a small brass key, shaped like a songbird.',
};

export function sayElara(line) {
  setDialogue('Elara', line);
}

export function sayNarrator(text) {
  setDialogue('', text);
}

// What Elara says when talked to, depending on how far the story has gone.
export function elaraTalkLine() {
  if (state.step >= STEPS.BIRD_SINGS) return ELARA_LINES.afterBird;
  if (state.step >= STEPS.GEAR_HELD) return ELARA_LINES.afterGear;
  if (state.step >= STEPS.CLOCK_WOUND) return ELARA_LINES.afterClock;
  if (state.step >= STEPS.KEY_HELD) return ELARA_LINES.afterKey;
  if (state.flags.metElara) return ELARA_LINES.talkAgain;
  state.flags.metElara = true;
  return ELARA_LINES.intro;
}
