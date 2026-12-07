// World data for Brinewick: the things Wren can carry, and every hotspot
// in the three scenes, with the label the cursor shows for each one.

export const ITEMS = {
  brassKey: {
    name: "Brass key",
    blurb: "The cottage key, warm from the crate where the sun left it.",
    icon: '<svg viewBox="0 0 48 48"><circle cx="15" cy="15" r="8" fill="none" stroke="#ffd75e" stroke-width="5"/><path d="M21 21 L40 40 M33 33 L40 27 M27 27 L33 21" stroke="#ffd75e" stroke-width="5" stroke-linecap="round"/></svg>',
  },
  oilCan: {
    name: "Oil can",
    blurb: "Full, heavy, and smelling of pennies and winter.",
    icon: '<svg viewBox="0 0 48 48"><path d="M14 18 L30 18 L34 42 L10 42 Z" fill="#c8553d"/><path d="M30 20 L42 8 L45 12 L33 26" fill="#e8bd6a"/><rect x="17" y="10" width="11" height="9" rx="2" fill="#7a4b16"/><path d="M15 30 Q22 25 29 30" stroke="#ffe9a8" stroke-width="3" fill="none"/></svg>',
  },
  lensCloth: {
    name: "Lens cloth",
    blurb: "Soft as a moth. The keeper guards it like a flag.",
    icon: '<svg viewBox="0 0 48 48"><path d="M8 14 Q18 7 26 14 Q36 7 42 15 L39 38 Q30 44 22 38 Q13 44 7 37 Z" fill="#7fd4c1"/><path d="M12 20 Q22 15 30 20 M13 29 Q23 24 34 29" stroke="#eafff8" stroke-width="3" fill="none" stroke-linecap="round"/></svg>',
  },
  mugTea: {
    name: "Mug of tea",
    blurb: "Strong enough to stand a spoon in. Tam's favourite.",
    icon: '<svg viewBox="0 0 48 48"><path d="M9 16 L35 16 L32 42 L12 42 Z" fill="#4a7fb5"/><path d="M35 20 Q45 22 42 30 Q40 36 33 35" fill="none" stroke="#4a7fb5" stroke-width="5"/><ellipse cx="22" cy="16" rx="13" ry="3.5" fill="#8a4b1f"/><path d="M17 10 Q20 6 17 2 M27 10 Q30 6 27 2" stroke="#ffffff" stroke-width="3" fill="none" stroke-linecap="round"/></svg>',
  },
  crankHandle: {
    name: "Crank handle",
    blurb: "Iron, polished by forty years of keeper's hands.",
    icon: '<svg viewBox="0 0 48 48"><circle cx="13" cy="35" r="7" fill="none" stroke="#cfd6e4" stroke-width="5"/><path d="M17 30 L30 17 L30 8" stroke="#cfd6e4" stroke-width="5" fill="none" stroke-linecap="round"/><rect x="24" y="3" width="13" height="9" rx="4" fill="#a9713a"/></svg>',
  },
};

// A hotspot: where it is, what the cursor calls it, where Wren stands to
// use it, and the action main.js runs when she arrives.
export const HOTSPOTS = {
  pier: [
    { id: "tam", action: "talkTam", rect: [838, 318, 130, 245], stand: [812, 566],
      label: (s) => (s.flags.metTam ? "Talk to Old Tam" : "Talk to the ferryman") },
    { id: "key", action: "takeKey", rect: [196, 452, 120, 70], stand: [300, 570],
      visible: (s) => !s.flags.tookKey, label: () => "Take the brass key" },
    { id: "crates", action: "lookCrates", rect: [120, 408, 220, 130], stand: [330, 572],
      label: () => "Look at the fish crates" },
    { id: "cottageDoor", action: "enterCottage", rect: [452, 330, 104, 205], stand: [505, 568],
      label: (s) => (s.flags.cottageOpen ? "Enter the cottage" : "Unlock the cottage door") },
    { id: "lighthouseDoor", action: "enterLighthouse", rect: [1062, 300, 110, 240], stand: [1052, 570],
      label: () => "Climb to the lamp room" },
    { id: "boat", action: "lookBoat", rect: [600, 448, 210, 95], stand: [690, 575],
      label: () => "Look at Tam's boat" },
    { id: "gull", action: "lookGull", rect: [352, 300, 90, 80], stand: [405, 565],
      label: () => "Talk to the gull" },
  ],
  cottage: [
    { id: "shelf", action: "takeOil", rect: [128, 190, 300, 150], stand: [285, 565],
      label: (s) => (s.flags.tookOil ? "Look at the shelf" : "Take the oil can") },
    { id: "drawer", action: "takeCloth", rect: [470, 380, 190, 130], stand: [560, 570],
      label: (s) => (s.flags.tookCloth ? "Look in the drawer" : "Open the drawer") },
    { id: "stove", action: "brewTea", rect: [760, 320, 210, 220], stand: [800, 572],
      label: (s) => (s.flags.brewedTea ? "Warm your hands at the stove" : "Brew tea on the stove") },
    { id: "cat", action: "talkCat", rect: [1020, 452, 150, 90], stand: [1005, 572],
      label: () => "Talk to Biscuit the cat" },
    { id: "window", action: "lookWindow", rect: [520, 120, 220, 190], stand: [625, 560],
      label: () => "Look out at the rocks" },
    { id: "cottageExit", action: "exitCottage", rect: [1120, 300, 110, 240], stand: [1115, 570],
      label: () => "Back to the pier" },
  ],
  lamp: [
    { id: "lens", action: "cleanLens", rect: [470, 130, 340, 300], stand: [560, 575],
      label: (s) => (s.flags.lensClean ? "Look through the clean lens" : "Wipe the sooty lens") },
    { id: "lampTank", action: "fillLamp", rect: [180, 360, 210, 180], stand: [330, 575],
      label: (s) => (s.flags.lampFilled ? "Check the oil tank" : "Fill the lamp with oil") },
    { id: "crankSocket", action: "fitCrank", rect: [880, 380, 200, 170], stand: [900, 575],
      label: (s) => (s.flags.crankFitted ? "Turn the crank" : "Fit the crank handle") },
    { id: "lampWindow", action: "lookSea", rect: [60, 110, 260, 240], stand: [260, 560],
      label: () => "Look for the mail boat" },
    { id: "lampExit", action: "exitLamp", rect: [1140, 320, 105, 220], stand: [1130, 570],
      label: () => "Down to the pier" },
  ],
};

export const SCENE_NAMES = {
  pier: "Brinewick pier, dusk",
  cottage: "The keeper's cottage",
  lamp: "The lamp room",
};

// Where Wren may walk in each scene: [minX, maxX, minY, maxY].
export const WALK_BOUNDS = {
  pier: [70, 1210, 520, 600],
  cottage: [80, 1200, 520, 600],
  lamp: [90, 1190, 520, 600],
};

export const OBJECTIVES = [
  "Light the harbour lamp before the mail boat arrives.",
  "Find lamp oil, a clean lens, and a way to turn the light.",
  "The lamp is ready. Turn the crank, Wren.",
  "The light is back over Brinewick.",
];
