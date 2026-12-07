// The Last Lantern of Brinewick: engine and story. Wren walks where you
// click, hotspots answer with their names, and Old Tam remembers exactly
// how you treated him when the lamp went out.

import { ITEMS, HOTSPOTS, WALK_BOUNDS, OBJECTIVES } from "./world-data.js";
import { createGameState, giveItem, takeItemAway, holdsItem, lampReadyToLight, objectiveIndex } from "./state.js";
import { renderScene } from "./render-scene.js";
import { speak, advanceDialogue, chooseDialogueOption, dialogueIsOpen, pinDialogueLine, currentDialogueLine } from "./dialogue.js";
import * as sound from "./audio.js";

const canvas = document.getElementById("scene-canvas");
const ctx = canvas.getContext("2d");
const stage = document.getElementById("stage");
const cursorTag = document.getElementById("cursor-tag");
const labelsLayer = document.getElementById("hotspot-labels");

let state = createGameState();
let hoveredSpot = null;
let lastFrameTime = performance.now();
let stepSoundTimer = 0;
const shotMode = new URLSearchParams(location.search).get("shot");

// ---------- inventory strip ----------

function refreshInventoryStrip() {
  const slots = document.getElementById("inventory-slots");
  slots.innerHTML = "";
  for (let i = 0; i < 5; i++) {
    const itemId = state.inventory[i];
    const slot = document.createElement("div");
    slot.className = "inventory-slot" + (itemId ? " filled" : "") + (itemId === state.selectedItem ? " selected" : "");
    if (itemId) {
      slot.innerHTML = ITEMS[itemId].icon;
      const name = document.createElement("span");
      name.className = "slot-name";
      name.textContent = ITEMS[itemId].name;
      slot.appendChild(name);
      slot.title = ITEMS[itemId].blurb;
      slot.addEventListener("click", () => selectInventoryItem(itemId));
    }
    slots.appendChild(slot);
  }
  const note = document.getElementById("selected-item-note");
  note.textContent = state.selectedItem
    ? `Holding the ${ITEMS[state.selectedItem].name.toLowerCase()}. Click where it belongs.`
    : "Click a thing in the scene. Hovering names what will answer.";
  document.getElementById("objective").textContent = OBJECTIVES[objectiveIndex(state)];
}

function selectInventoryItem(itemId) {
  sound.wakeAudio();
  sound.playClick();
  state.selectedItem = state.selectedItem === itemId ? null : itemId;
  if (state.selectedItem && !dialogueIsOpen()) {
    speak([{ who: "Wren", text: ITEMS[itemId].blurb }]);
  }
  refreshInventoryStrip();
}

function collectItem(itemId, line) {
  giveItem(state, itemId);
  sound.playPickup();
  refreshInventoryStrip();
  if (line) speak([line]);
}

// ---------- walking ----------

function sendWrenTo(x, y, action) {
  const [minX, maxX, minY, maxY] = WALK_BOUNDS[state.scene];
  state.wren.targetX = Math.max(minX, Math.min(maxX, x));
  state.wren.targetY = Math.max(minY, Math.min(maxY, y));
  state.wren.pendingAction = action || null;
  state.wren.walking = true;
  state.wren.facing = state.wren.targetX >= state.wren.x ? 1 : -1;
}

function updateWren(deltaSeconds) {
  const wren = state.wren;
  if (!wren.walking) return;
  const dx = wren.targetX - wren.x;
  const dy = wren.targetY - wren.y;
  const distance = Math.hypot(dx, dy);
  const speed = 360;
  if (distance < 6) {
    wren.x = wren.targetX;
    wren.y = wren.targetY;
    wren.walking = false;
    const action = wren.pendingAction;
    wren.pendingAction = null;
    if (action) runHotspotAction(action);
    return;
  }
  const step = Math.min(distance, speed * deltaSeconds);
  wren.x += (dx / distance) * step;
  wren.y += (dy / distance) * step;
  wren.walkPhase += deltaSeconds * 11;
  wren.facing = dx >= 0 ? 1 : -1;
  stepSoundTimer -= deltaSeconds;
  if (stepSoundTimer <= 0) {
    sound.playStep();
    stepSoundTimer = 0.27;
  }
}

function changeScene(scene, arrivalX) {
  state.scene = scene;
  state.wren.x = arrivalX;
  state.wren.targetX = arrivalX;
  state.wren.y = 572;
  state.wren.targetY = 572;
  state.wren.walking = false;
  state.wren.pendingAction = null;
  hoveredSpot = null;
  cursorTag.style.display = "none";
  sound.playClick();
}

// ---------- the story: one function per hotspot action ----------

function say(who, text) {
  speak([{ who, text }]);
}

const ACTIONS = {
  talkTam() {
    const f = state.flags;
    if (!f.metTam) {
      f.metTam = true;
      speak([
        { who: "Old Tam", text: "Wren. Storm took the lamp an hour past, and the mail boat threads those rocks at dark. Your da's knee chose a fine night." },
        { who: "Wren", text: "Then I light it. What does it need?" },
        { who: "Old Tam", text: "Oil from the cottage, a lens wiped clean of soot, and the crank handle. Which is in my pocket, mended. My hands are that cold, though..." },
        {
          who: "Wren", text: "How do you answer him?",
          choices: [
            {
              text: "\"Sit tight, Tam. I'll brew you a tea first.\"",
              effect: () => { f.tamMood = "warmed"; f.promisedTea = true; },
              reply: [{ who: "Old Tam", text: "Tea. Aye. Your ma raised you right. Cottage key's on the fish crates, where the sun left it. Mind Biscuit, she's supervising." }],
            },
            {
              text: "\"Just hand over the crank, old man.\"",
              effect: () => { f.tamMood = "stung"; },
              reply: [
                { who: "Old Tam", text: "Old man. Forty years I rowed this harbour, and tonight I'm furniture." },
                { who: "Old Tam", text: "Crank stays with me till my hands thaw. Cottage key's on the fish crates. Go on, then." },
              ],
            },
          ],
        },
      ], refreshInventoryStrip);
      return;
    }
    if (holdsItem(state, "mugTea")) return giveTeaToTam();
    if (f.gaveTea) {
      const lines = {
        warmed: "Best tea on the coast. Crank's yours, lamp's yours, harbour's yours, near enough.",
        forgiven: "We are square, you and I. Now go and be the light, Wren.",
        stung: "Hm.",
      };
      say("Old Tam", lines[f.tamMood] || lines.warmed);
      return;
    }
    if (f.tamMood === "stung") {
      speak([
        { who: "Old Tam", text: "Still cold. Still furniture, apparently." },
        {
          who: "Wren", text: "He remembers. Of course he remembers.",
          choices: [
            {
              text: "\"Sorry, Tam. That came out wrong. Tea?\"",
              effect: () => { f.tamMood = "forgiven"; f.promisedTea = true; },
              reply: [{ who: "Old Tam", text: "...Aye. Sorry is a warm word. Kettle's on the stove, same as ever." }],
            },
            {
              text: "\"The boat won't wait for your feelings.\"",
              reply: [{ who: "Old Tam", text: "Nor for yours, Wren. Tea, or no crank. That is the harbour talking." }],
            },
          ],
        },
      ]);
      return;
    }
    say("Old Tam", f.promisedTea
      ? "Tea first, then the crank. My hands are singing with the cold."
      : "Oil, clean lens, crank. And maybe a tea, if the kettle's feeling generous.");
  },

  takeKey() {
    state.flags.tookKey = true;
    collectItem("brassKey", { who: "Wren", text: "The cottage key, still warm. Da leaves it here every single day and swears he doesn't." });
  },

  lookCrates() {
    say("Wren", state.flags.tookKey
      ? "Mackerel, mostly. The gull has opinions about the rest."
      : "Fish crates, rope, and something brass glinting on top.");
  },

  lookBoat() {
    say("Wren", "Tam's boat, the Prudence. He talks to her more than to people. She never once called him furniture.");
  },

  lookGull() {
    sound.playGull();
    if (!state.flags.gullNamed) {
      state.flags.gullNamed = true;
      speak([
        { who: "Wren", text: "Evening, Captain. Seen any lamp oil?" },
        { who: "Captain", text: "Kree. Kree kree." },
        { who: "Wren", text: "Cottage. Right. You always know." },
      ]);
    } else {
      say("Captain", "Kree.");
    }
  },

  enterCottage() {
    const f = state.flags;
    if (f.cottageOpen) return changeScene("cottage", 1080);
    if (holdsItem(state, "brassKey")) {
      f.cottageOpen = true;
      sound.playUnlock();
      speak([{ who: "Wren", text: "Key turns like it missed me. In we go, Biscuit." }], () => changeScene("cottage", 1080));
    } else {
      sound.playRefusal();
      say("Wren", "Locked. The key lives somewhere on this pier, probably sunbathing on a crate.");
    }
  },

  enterLighthouse() {
    changeScene("lamp", 1080);
    if (!state.flags.lampLit) {
      setTimeout(() => {
        if (state.scene === "lamp" && !dialogueIsOpen()) {
          say("Wren", "Soot, empty tank, no crank. Three jobs. Fine. One at a time.");
        }
      }, 350);
    }
  },

  takeOil() {
    if (state.flags.tookOil) return say("Wren", "Jars of pickles older than me. The oil was the prize.");
    state.flags.tookOil = true;
    collectItem("oilCan", { who: "Wren", text: "Lamp oil, full to the brim. Heavy as a secret." });
  },

  takeCloth() {
    if (state.flags.tookCloth) return say("Wren", "Letters, string, one heroic button. No more cloth.");
    state.flags.tookCloth = true;
    collectItem("lensCloth", { who: "Wren", text: "The lens cloth. Soft as a moth, guarded like a flag. Sorry, Da, tonight it works." });
  },

  brewTea() {
    const f = state.flags;
    if (f.brewedTea && !holdsItem(state, "mugTea") && !f.gaveTea) {
      collectItem("mugTea", { who: "Wren", text: "Another mug, just as strong. Tam could fuel the boat with this." });
      return;
    }
    if (f.brewedTea) return say("Wren", "The stove ticks and sighs. Warmest spot in Brinewick.");
    f.brewedTea = true;
    sound.playKettle();
    collectItem("mugTea", { who: "Wren", text: "Kettle sings, tea steeps dark as harbour water. Tam will thaw from the inside out." });
  },

  talkCat() {
    sound.playCat();
    if (!state.flags.catConsulted) {
      state.flags.catConsulted = true;
      speak([
        { who: "Wren", text: "Biscuit. Lamp's out, boat's coming, Tam's hands are frozen. Advice?" },
        { who: "Biscuit", text: "Mrrp." },
        { who: "Wren", text: "Tea for Tam, oil for the lamp, cloth for the lens. You make it sound easy." },
      ]);
    } else {
      say("Biscuit", "Mrrp. (Supervising.)");
    }
  },

  lookWindow() {
    say("Wren", "The rocks, the dark, and somewhere out there a mail boat full of letters that would like to arrive.");
  },

  exitCottage() { changeScene("pier", 560); },
  exitLamp() { changeScene("pier", 1010); },

  cleanLens() {
    const f = state.flags;
    if (f.lensClean) return say("Wren", "Clear as spring water. The whole sea is in there, upside down.");
    if (!holdsItem(state, "lensCloth")) {
      sound.playRefusal();
      return say("Wren", "Soot thick as felt. Bare hands would only smear it. The lens cloth lives in the cottage dresser.");
    }
    f.lensClean = true;
    takeItemAway(state, "lensCloth");
    sound.playSuccess();
    refreshInventoryStrip();
    say("Wren", "Round and round... there. The lens breathes again.");
  },

  fillLamp() {
    const f = state.flags;
    if (f.lampFilled) return say("Wren", "Full and ready. It smells of pennies and winter.");
    if (!holdsItem(state, "oilCan")) {
      sound.playRefusal();
      return say("Wren", "Bone dry. The oil can sits on the cottage shelf, next to the pickles.");
    }
    f.lampFilled = true;
    takeItemAway(state, "oilCan");
    sound.playSuccess();
    refreshInventoryStrip();
    say("Wren", "Glug, glug, glug. A full tank and not a drop spilled. Da would faint.");
  },

  fitCrank() {
    const f = state.flags;
    if (f.crankFitted) return turnTheCrank();
    if (!holdsItem(state, "crankHandle")) {
      sound.playRefusal();
      return say("Wren", "An empty socket, waiting for its handle. Tam mended it, and Tam's hands are cold. Tea might thaw more than hands.");
    }
    f.crankFitted = true;
    takeItemAway(state, "crankHandle");
    sound.playUnlock();
    refreshInventoryStrip();
    if (lampReadyToLight(state)) {
      say("Wren", "The crank seats with a click like a held breath. Everything is ready. Turn it.");
    } else {
      say("Wren", "Crank fitted. Now the lamp wants its oil and a clean lens before it sings.");
    }
  },

  lookSea() {
    say("Wren", state.flags.lampLit
      ? "There she is, turning for the harbour mouth, right on the beam."
      : "A small light out there, feeling for the rocks. Hurry, Wren.");
  },
};

function giveTeaToTam() {
  const f = state.flags;
  takeItemAway(state, "mugTea");
  f.gaveTea = true;
  sound.playSuccess();
  const opening = {
    warmed: "You remembered. Course you did. Come here, give us that mug.",
    forgiven: "Tea and a sorry. Both warm. Both count.",
    stung: "...Tea. After the furniture remark. Hm. Maybe the harbour raised you after all.",
    unmet: "Tea? For me? Well. Well now.",
  }[f.tamMood];
  if (f.tamMood === "stung") f.tamMood = "forgiven";
  giveItem(state, "crankHandle");
  f.hasCrank = true;
  refreshInventoryStrip();
  speak([
    { who: "Old Tam", text: opening },
    { who: "Old Tam", text: "And here is your crank handle, mended true. Oil, clean lens, then turn her slow and steady." },
    { who: "Wren", text: "Slow and steady. Got it, Tam." },
  ]);
}

function turnTheCrank() {
  const f = state.flags;
  if (f.lampLit) return say("Wren", "She turns herself now, round and round, keeping the road home lit.");
  if (!f.lensClean || !f.lampFilled) {
    sound.playRefusal();
    const missing = [!f.lampFilled && "oil in the tank", !f.lensClean && "a wiped lens"].filter(Boolean).join(" and ");
    return say("Wren", `Not yet. The lamp still wants ${missing}. Turning now would only polish the dark.`);
  }
  sound.playCrank();
  f.lampLit = true;
  state.finished = true;
  refreshInventoryStrip();
  setTimeout(() => {
    sound.playSuccess();
    const tamLine = {
      warmed: "Old Tam raises his empty mug to the beam: \"That's our Wren.\"",
      forgiven: "Old Tam raises his empty mug to the beam: \"Square, and shining. That's our Wren.\"",
      stung: "Old Tam raises his mug to the beam, and says nothing, which for Tam is a speech.",
      unmet: "Old Tam raises his mug to the beam.",
    }[f.tamMood];
    document.getElementById("ending-text").textContent =
      `The beam sweeps the rocks, the mail boat turns for home, and every letter aboard will arrive by breakfast. ${tamLine}`;
    document.getElementById("ending-card").hidden = false;
  }, 1400);
  say("Wren", "Slow... steady... light!");
}

function runHotspotAction(action) {
  if (ACTIONS[action]) ACTIONS[action]();
  refreshInventoryStrip();
}

// Using a held item on a hotspot routes to the same story action; the
// action itself explains, in character, if something else is missing.
const ITEM_USES = {
  brassKey: "enterCottage",
  mugTea: "talkTam",
  oilCan: "fillLamp",
  lensCloth: "cleanLens",
  crankHandle: "fitCrank",
};

// ---------- input ----------

function stagePoint(event) {
  const rect = stage.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * 1280,
    y: ((event.clientY - rect.top) / rect.height) * 720,
  };
}

function hotspotAt(x, y) {
  const spots = HOTSPOTS[state.scene];
  for (let i = spots.length - 1; i >= 0; i--) {
    const spot = spots[i];
    if (spot.visible && !spot.visible(state)) continue;
    const [rx, ry, rw, rh] = spot.rect;
    if (x >= rx && x <= rx + rw && y >= ry && y <= ry + rh) return spot;
  }
  return null;
}

canvas.addEventListener("mousemove", (event) => {
  if (!state.started || state.paused) return;
  const point = stagePoint(event);
  hoveredSpot = dialogueIsOpen() ? null : hotspotAt(point.x, point.y);
  canvas.classList.toggle("hotspot-hover", Boolean(hoveredSpot));
  if (hoveredSpot) {
    const verb = state.selectedItem && ITEM_USES[state.selectedItem] === hoveredSpot.action
      ? `Use the ${ITEMS[state.selectedItem].name.toLowerCase()}`
      : hoveredSpot.label(state);
    cursorTag.textContent = verb;
    cursorTag.style.display = "block";
    cursorTag.style.left = `${(point.x / 1280) * 100}%`;
    cursorTag.style.top = `calc(${(point.y / 720) * 100}% - 44px)`;
    cursorTag.style.transform = "translateX(-50%)";
  } else {
    cursorTag.style.display = "none";
  }
});

canvas.addEventListener("click", (event) => {
  sound.wakeAudio();
  if (!state.started || state.paused) return;
  if (dialogueIsOpen()) {
    advanceDialogue();
    return;
  }
  const point = stagePoint(event);
  const spot = hotspotAt(point.x, point.y);
  sound.playClick();
  if (spot) {
    sendWrenTo(spot.stand[0], spot.stand[1], spot.action);
  } else {
    state.selectedItem = null;
    refreshInventoryStrip();
    sendWrenTo(point.x, point.y, null);
  }
});

document.getElementById("dialogue-panel").addEventListener("click", () => {
  sound.wakeAudio();
  advanceDialogue();
});

function restartGame() {
  const muted = state.muted;
  state = createGameState();
  state.started = true;
  state.muted = muted;
  document.getElementById("ending-card").hidden = true;
  document.getElementById("title-card").hidden = true;
  document.getElementById("pause-card").hidden = true;
  labelsLayer.innerHTML = "";
  refreshInventoryStrip();
  say("Wren", "Dusk, a dead lamp, and a boat coming through the rocks. Right. Talk to Tam first.");
}

function setPaused(paused) {
  state.paused = paused;
  document.getElementById("pause-card").hidden = !paused;
  document.getElementById("pause-button").textContent = paused ? "Resume" : "Pause";
}

document.getElementById("start-button").addEventListener("click", () => {
  sound.wakeAudio();
  sound.playClick();
  state.started = true;
  document.getElementById("title-card").hidden = true;
  say("Wren", "Dusk, a dead lamp, and a boat coming through the rocks. Right. Talk to Tam first.");
});
document.getElementById("help-button").addEventListener("click", () => {
  document.getElementById("help-card").hidden = false;
});
document.getElementById("help-close-button").addEventListener("click", () => {
  document.getElementById("help-card").hidden = true;
});
document.getElementById("pause-button").addEventListener("click", () => setPaused(!state.paused));
document.getElementById("resume-button").addEventListener("click", () => setPaused(false));
document.getElementById("mute-button").addEventListener("click", (event) => {
  state.muted = !state.muted;
  sound.setMuted(state.muted);
  event.currentTarget.textContent = state.muted ? "Sound off" : "Sound on";
});
document.getElementById("restart-button").addEventListener("click", restartGame);
document.getElementById("play-again-button").addEventListener("click", restartGame);

window.addEventListener("keydown", (event) => {
  if (event.key === " " || event.key === "Enter") {
    if (dialogueIsOpen()) { advanceDialogue(); event.preventDefault(); }
  } else if (["1", "2", "3"].includes(event.key)) {
    chooseDialogueOption(Number(event.key) - 1);
  } else if (event.key.toLowerCase() === "h") {
    const card = document.getElementById("help-card");
    card.hidden = !card.hidden;
  } else if (event.key.toLowerCase() === "p" || event.key === "Escape") {
    if (state.started) setPaused(!state.paused);
  } else if (event.key.toLowerCase() === "m") {
    document.getElementById("mute-button").click();
  } else if (event.key.startsWith("Arrow") && state.started && !state.paused && !dialogueIsOpen()) {
    const stride = 130;
    const dx = event.key === "ArrowLeft" ? -stride : event.key === "ArrowRight" ? stride : 0;
    const dy = event.key === "ArrowUp" ? -26 : event.key === "ArrowDown" ? 26 : 0;
    sendWrenTo(state.wren.x + dx, state.wren.y + dy, null);
    event.preventDefault();
  }
});

// ---------- screenshot staging (?shot=cover1 and friends) ----------
// Pins a true game state, with hotspot name tags showing, so screenshots
// are honest renders of the game at its most complete.

function pinHotspotLabels(spotIds) {
  labelsLayer.innerHTML = "";
  for (const spot of HOTSPOTS[state.scene]) {
    if (!spotIds.includes(spot.id)) continue;
    const [x, y, w] = spot.rect;
    const pin = document.createElement("div");
    pin.className = "hotspot-pin";
    pin.textContent = spot.label(state);
    pin.style.left = `${((x + w / 2) / 1280) * 100}%`;
    pin.style.top = `${(y / 720) * 100}%`;
    labelsLayer.appendChild(pin);
  }
}

function stageScreenshot(name) {
  state.started = true;
  document.getElementById("title-card").hidden = true;
  const f = state.flags;
  if (name === "cover1" || name === "pier") {
    state.scene = "pier";
    state.wren.x = 792; state.wren.y = 574; state.wren.facing = 1;
    f.metTam = true; f.tamMood = "warmed"; f.promisedTea = true; f.tookKey = true;
    giveItem(state, "brassKey"); giveItem(state, "mugTea");
    pinDialogueLine("Old Tam", "Tea first, then the crank, Wren. My hands are singing with the cold, and that boat won't wait.");
    pinHotspotLabels(["tam", "cottageDoor", "lighthouseDoor"]);
  } else if (name === "cover2" || name === "cottage") {
    state.scene = "cottage";
    state.wren.x = 762; state.wren.y = 574; state.wren.facing = 1;
    f.metTam = true; f.tamMood = "warmed"; f.cottageOpen = true; f.tookKey = true;
    giveItem(state, "brassKey"); giveItem(state, "oilCan");
    pinDialogueLine("Biscuit", "Mrrp. (Oil for the lamp, cloth for the lens, tea for Tam. Supervising.)");
    pinHotspotLabels(["shelf", "stove", "cat"]);
  } else if (name === "cover3" || name === "lamp") {
    state.scene = "lamp";
    state.wren.x = 830; state.wren.y = 574; state.wren.facing = -1;
    f.metTam = true; f.tamMood = "warmed"; f.gaveTea = true; f.lensClean = true;
    giveItem(state, "oilCan"); giveItem(state, "crankHandle");
    pinDialogueLine("Wren", "Lens wiped clear. Now the oil, then Tam's crank, slow and steady.");
    pinHotspotLabels(["lens", "lampTank", "crankSocket"]);
  } else if (name === "ending") {
    state.scene = "pier";
    state.wren.x = 792; state.wren.y = 574; state.wren.facing = 1;
    f.metTam = true; f.tamMood = "warmed"; f.gaveTea = true;
    f.lensClean = true; f.lampFilled = true; f.crankFitted = true; f.lampLit = true;
    f.tookKey = true; f.cottageOpen = true;
    giveItem(state, "brassKey");
    pinDialogueLine("Old Tam", "That's our Wren. The mail boat sees Brinewick, and every letter arrives by breakfast.");
    pinHotspotLabels(["tam", "boat", "lighthouseDoor"]);
  }
  refreshInventoryStrip();
}

// ---------- main loop ----------

function frame(now) {
  const delta = Math.min(0.05, (now - lastFrameTime) / 1000);
  lastFrameTime = now;
  if (!state.paused) updateWren(delta);
  renderScene(ctx, state, HOTSPOTS[state.scene], hoveredSpot ? hoveredSpot.id : null, now / 1000);
  requestAnimationFrame(frame);
}

refreshInventoryStrip();
if (shotMode) stageScreenshot(shotMode);
requestAnimationFrame(frame);

// A small handle for automated playtesting: drive real actions, read state.
window.Brinewick = {
  get state() { return state; },
  clickHotspot(id) {
    const spot = HOTSPOTS[state.scene].find((s) => s.id === id);
    if (!spot) return false;
    sendWrenTo(spot.stand[0], spot.stand[1], spot.action);
    return true;
  },
  advance: advanceDialogue,
  choose: chooseDialogueOption,
  dialogue: currentDialogueLine,
  restart: restartGame,
};
