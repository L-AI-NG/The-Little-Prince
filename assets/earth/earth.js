const scenes = Array.from(document.querySelectorAll(".landscape"));
const previous = document.querySelector(".journey-side--previous");
const next = document.querySelector(".journey-side--next");
const stage = document.querySelector(".earth-journey");
const foxEncounter = createEarthFox(stage);
let activeScene = 0;

function hasNeighbor(direction) {
  const destination = activeScene + direction;
  return destination >= 0 && destination < scenes.length;
}

function crossEdge(direction) {
  scenes[activeScene].hidden = true;
  activeScene += direction;
  scenes[activeScene].hidden = false;
  foxEncounter.enter(scenes[activeScene].dataset.fox);
  petalPoem.enter(scenes[activeScene]);
}

const walker = createGroundWalker({
  actor: document.querySelector(".walker"),
  stage,
  hasNeighbor,
  crossEdge,
  onDraw: foxEncounter.track,
});

const heldDirections = new Map();

function updateWalk() {
  // When both directions are held, the most recent one takes precedence.
  const direction = Array.from(heldDirections.values()).at(-1);
  if (direction === undefined) walker.stop();
  else walker.walk(direction);
}

function release(input) {
  if (heldDirections.delete(input)) updateWalk();
}

function bindSide(button, direction) {
  button.addEventListener("pointerdown", (event) => {
    if (!event.isPrimary || event.button !== 0 || petalPoem.collecting()) return;
    event.preventDefault();
    button.setPointerCapture(event.pointerId);
    heldDirections.set(event.pointerId, direction);
    updateWalk();
  });

  for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
    button.addEventListener(type, (event) => release(event.pointerId));
  }

  button.addEventListener("contextmenu", (event) => event.preventDefault());
}

bindSide(previous, -1);
bindSide(next, 1);

function directionForKey(event) {
  if (event.key === "ArrowLeft") return -1;
  if (event.key === "ArrowRight") return 1;

  if (event.key === " " || event.key === "Enter") {
    if (event.target === previous) return -1;
    if (event.target === next) return 1;
  }
  return null;
}

document.addEventListener("keydown", (event) => {
  if (event.defaultPrevented || petalPoem.collecting() || document.querySelector("dialog[open]")) return;
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (event.target instanceof Element && event.target.closest("a, input, select, textarea, [contenteditable]")) return;

  const direction = directionForKey(event);
  if (direction === null) return;
  event.preventDefault();
  if (event.repeat) return;

  heldDirections.set(event.code || event.key, direction);
  updateWalk();
});

document.addEventListener("keyup", (event) => release(event.code || event.key));

function stopWalking() {
  heldDirections.clear();
  walker.stop();
}

window.addEventListener("blur", () => {
  if (!petalPoem.collecting()) stopWalking();
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden && !petalPoem.collecting()) stopWalking();
});

const petalPoem = createRosePoem(stage, walker, stopWalking);
