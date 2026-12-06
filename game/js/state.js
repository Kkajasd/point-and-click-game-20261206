// The Clockmaker's Attic — central game state.
// One plain object holds everything the other modules read and change:
// the story step, the flags the NPC remembers, the inventory, the
// dialogue line on screen, and Elara's walk target. No module keeps a
// second copy of a fact that lives here.

export const STEPS = {
  INTRO: 0, // Elara has asked for help; nothing found yet
  KEY_HELD: 1, // the brass key is in the inventory
  CLOCK_WOUND: 2, // the cuckoo clock is wound; its gear lies on the bench
  GEAR_HELD: 3, // the brass gear is in the inventory
  BIRD_SINGS: 4, // the songbird is fixed; the ending plays
};

export const state = {
  // Which screen the player sees: 'title' | 'play' | 'ending'.
  screen: 'title',
  // Story progress, one of STEPS.
  step: STEPS.INTRO,
  // Things Elara and Miso the cat remember, so they answer differently.
  flags: {
    metElara: false,
    pettedCat: false,
    lookedWindow: false,
    triedClockEarly: false,
    triedBirdEarly: false,
  },
  // Inventory slots, in strip order. An entry is { id, name, used }.
  // The strip always shows two slots; empty slots read "—".
  inventory: [],
  // The inventory item the player picked up to use, or null.
  selected: null,
  // The dialogue line shown in the dialogue bar, and who says it.
  dialogue: { speaker: 'Elara', text: 'Welcome to the attic.', at: 0 },
  // When Miso was last petted, so her tail keeps wagging a little while.
  catPurredAt: 0,
  // The current objective line shown under the title bar.
  objective: 'Help Elara the clockmaker wake her brass songbird.',
  // Elara's walk: her floor position and where she is walking to.
  elara: { x: 620, targetX: 620, walking: false, facing: 1, bob: 0 },
  // The hotspot Elara is walking toward, so the action fires on arrival.
  pendingAction: null,
  // Small counters for the ending screen.
  stats: { clicks: 0, startedAt: 0, solvedAt: 0 },
  // Hover state, kept here so the painter and the cursor agree.
  hover: null,
  // A short-lived toast ("Taken: Brass Key") drawn over the scene.
  toast: '',
  toastUntil: 0,
};

export function resetGame() {
  state.screen = 'play';
  state.step = STEPS.INTRO;
  state.flags = {
    metElara: false,
    pettedCat: false,
    lookedWindow: false,
    triedClockEarly: false,
    triedBirdEarly: false,
  };
  state.inventory = [];
  state.selected = null;
  state.pendingAction = null;
  state.stats = { clicks: 0, startedAt: performance.now(), solvedAt: 0 };
  state.hover = null;
  state.toast = '';
  state.toastUntil = 0;
  state.objective = 'Help Elara the clockmaker wake her brass songbird.';
}

export function addItem(item) {
  if (!state.inventory.some((entry) => entry.id === item.id)) {
    state.inventory.push({ ...item, used: false });
  }
}

export function hasItem(id) {
  return state.inventory.some((entry) => entry.id === id);
}

export function markUsed(id) {
  const entry = state.inventory.find((entry) => entry.id === id);
  if (entry) entry.used = true;
}

export function setDialogue(speaker, text) {
  state.dialogue = { speaker, text, at: performance.now() };
}

export function showToast(text, ms = 1800) {
  state.toast = text;
  state.toastUntil = performance.now() + ms;
}
