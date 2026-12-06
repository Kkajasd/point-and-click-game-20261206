// The Clockmaker's Attic — the inventory strip.
// Two slots at the bottom of the screen, always visible. Objects the
// player collects appear here as little brass drawings; clicking one picks
// it up to use on a hotspot, clicking again puts it back. A used object
// stays in its slot, faded, so the strip always shows the story so far.

import { state } from './state.js';

export const ITEMS = {
  key: {
    id: 'key',
    name: 'Brass Key',
    hint: 'Wind the cuckoo clock',
    icon: '<svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true">'
      + '<circle cx="14" cy="14" r="8" fill="none" stroke="#e8c25e" stroke-width="4"/>'
      + '<line x1="20" y1="20" x2="38" y2="38" stroke="#e8c25e" stroke-width="4" stroke-linecap="round"/>'
      + '<line x1="32" y1="32" x2="40" y2="26" stroke="#e8c25e" stroke-width="4" stroke-linecap="round"/>'
      + '<line x1="36" y1="36" x2="43" y2="30" stroke="#e8c25e" stroke-width="4" stroke-linecap="round"/>'
      + '</svg>',
  },
  gear: {
    id: 'gear',
    name: 'Brass Gear',
    hint: 'Fit the songbird',
    icon: '<svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true">'
      + '<g fill="#e8c25e"><circle cx="24" cy="24" r="11"/>'
      + '<rect x="21" y="2" width="6" height="9" rx="1"/><rect x="21" y="37" width="6" height="9" rx="1"/>'
      + '<rect x="2" y="21" width="9" height="6" rx="1"/><rect x="37" y="21" width="9" height="6" rx="1"/>'
      + '<rect x="8" y="8" width="6" height="8" rx="1" transform="rotate(-45 11 12)"/>'
      + '<rect x="34" y="8" width="6" height="8" rx="1" transform="rotate(45 37 12)"/>'
      + '<rect x="8" y="32" width="6" height="8" rx="1" transform="rotate(45 11 36)"/>'
      + '<rect x="34" y="32" width="6" height="8" rx="1" transform="rotate(-45 37 36)"/></g>'
      + '<circle cx="24" cy="24" r="4" fill="#2a1a0e"/></svg>',
  },
};

// The strip always has exactly these two slots, in this order.
const SLOT_ORDER = ['key', 'gear'];

export function renderInventory() {
  const strip = document.getElementById('inventory-strip');
  if (!strip) return;
  strip.innerHTML = '';
  SLOT_ORDER.forEach((id) => {
    const item = ITEMS[id];
    const held = state.inventory.find((entry) => entry.id === id);
    const slot = document.createElement('button');
    slot.className = 'inventory-slot';
    slot.type = 'button';
    if (held) {
      slot.classList.add('filled');
      if (held.used) slot.classList.add('used');
      if (state.selected === id) slot.classList.add('selected');
      slot.innerHTML = `${item.icon}<span class="item-name">${item.name}</span>`
        + `<span class="item-hint">${held.used ? 'Used ✓' : item.hint}</span>`;
      slot.setAttribute('aria-label', `${item.name}: ${held.used ? 'used' : item.hint}`);
      slot.addEventListener('click', () => {
        if (held.used) return;
        state.selected = state.selected === id ? null : id;
        renderInventory();
      });
    } else {
      slot.classList.add('empty');
      slot.innerHTML = '<span class="empty-mark">· · ·</span><span class="item-name">Empty pocket</span>';
      slot.setAttribute('aria-label', 'Empty pocket');
      slot.disabled = true;
    }
    strip.appendChild(slot);
  });
}

export function selectedItem() {
  if (!state.selected) return null;
  return ITEMS[state.selected] || null;
}
