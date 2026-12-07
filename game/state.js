// Game state: where Wren is, what she carries, and what the harbour
// remembers about her. Old Tam's memory lives here, in tamMood.

export function createGameState() {
  return {
    scene: "pier",
    started: false,
    paused: false,
    muted: false,
    finished: false,
    wren: { x: 640, y: 572, targetX: 640, targetY: 572, facing: 1, walking: false, walkPhase: 0, pendingAction: null },
    inventory: [],
    selectedItem: null,
    flags: {
      metTam: false,
      tamMood: "unmet", // unmet | warmed | stung | forgiven
      promisedTea: false,
      tookKey: false,
      cottageOpen: false,
      tookOil: false,
      tookCloth: false,
      brewedTea: false,
      gaveTea: false,
      hasCrank: false,
      lensClean: false,
      lampFilled: false,
      crankFitted: false,
      lampLit: false,
      gullNamed: false,
      catConsulted: false,
    },
  };
}

export function giveItem(state, itemId) {
  if (!state.inventory.includes(itemId)) state.inventory.push(itemId);
}

export function takeItemAway(state, itemId) {
  state.inventory = state.inventory.filter((held) => held !== itemId);
  if (state.selectedItem === itemId) state.selectedItem = null;
}

export function holdsItem(state, itemId) {
  return state.inventory.includes(itemId);
}

// The lamp can only be lit when the story's three jobs are all done.
export function lampReadyToLight(state) {
  const f = state.flags;
  return f.lensClean && f.lampFilled && f.crankFitted && !f.lampLit;
}

export function objectiveIndex(state) {
  const f = state.flags;
  if (f.lampLit) return 3;
  if (lampReadyToLight(state)) return 2;
  if (f.metTam) return 1;
  return 0;
}
