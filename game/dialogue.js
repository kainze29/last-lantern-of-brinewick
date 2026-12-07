// Dialogue: a queue of spoken lines with optional choices. The panel
// shows one line at a time; clicking, Space or a choice moves it on.

const panel = () => document.getElementById("dialogue-panel");
const speakerEl = () => document.getElementById("dialogue-speaker");
const textEl = () => document.getElementById("dialogue-text");
const choicesEl = () => document.getElementById("dialogue-choices");
const hintEl = () => document.getElementById("dialogue-hint");

let queue = [];
let onQueueFinished = null;

export function dialogueIsOpen() {
  return queue.length > 0;
}

export function speak(lines, whenFinished) {
  queue = lines.slice();
  onQueueFinished = whenFinished || null;
  showCurrentLine();
}

function showCurrentLine() {
  const line = queue[0];
  if (!line) {
    panel().hidden = true;
    const done = onQueueFinished;
    onQueueFinished = null;
    if (done) done();
    return;
  }
  panel().hidden = false;
  speakerEl().textContent = line.who;
  textEl().textContent = line.text;
  choicesEl().innerHTML = "";
  hintEl().style.visibility = line.choices ? "hidden" : "visible";
  if (line.choices) {
    line.choices.forEach((choice, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = `${index + 1}. ${choice.text}`;
      button.addEventListener("click", (event) => {
        event.stopPropagation();
        chooseDialogueOption(index);
      });
      choicesEl().appendChild(button);
    });
  }
}

export function advanceDialogue() {
  if (!queue.length || queue[0].choices) return false;
  queue.shift();
  showCurrentLine();
  return true;
}

export function chooseDialogueOption(index) {
  const line = queue[0];
  if (!line || !line.choices || !line.choices[index]) return false;
  const choice = line.choices[index];
  queue.shift();
  if (choice.reply) queue = choice.reply.concat(queue);
  if (choice.effect) choice.effect();
  showCurrentLine();
  return true;
}

export function currentDialogueLine() {
  return queue[0] || null;
}

// Screenshot staging: pin one line on screen without a queue behind it.
export function pinDialogueLine(who, text) {
  queue = [{ who, text }];
  onQueueFinished = null;
  showCurrentLine();
}
