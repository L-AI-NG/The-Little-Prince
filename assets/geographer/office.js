const officeScene = document.querySelector(".office-scene");
const officeHotspots = Array.from(document.querySelectorAll(".office-hotspot"));
const officeObjects = {
  globe: { dialog: document.querySelector("#office-globe"), width: .125, height: .25 },
  atlas: { dialog: document.querySelector("#office-atlas"), width: .48, height: .21 },
};
officeObjects.globe.viewer = createOfficeGlobe(officeObjects.globe.dialog);
officeObjects.atlas.viewer = createOfficeAtlas(officeObjects.atlas.dialog);

function bindMapControl(button, action) {
  button.addEventListener("click", action);
  button.addEventListener("touchend", (event) => {
    if (button.disabled || event.changedTouches.length !== 1) return;
    const { clientX, clientY } = event.changedTouches[0];
    if (!button.contains(document.elementFromPoint(clientX, clientY))) return;
    event.preventDefault();
    action();
  }, { passive: false });
}

function positionOfficeObjects() {
  const { clientWidth, clientHeight, naturalWidth, naturalHeight } = officeScene;
  if (!clientWidth || !clientHeight || !naturalWidth || !naturalHeight) return;
  const style = getComputedStyle(officeScene);
  const toFit = style.objectFit === "contain" ? Math.min : Math.max;
  const scale = toFit(clientWidth / naturalWidth, clientHeight / naturalHeight);
  const width = naturalWidth * scale;
  const height = naturalHeight * scale;
  const [horizontal, vertical] = style.objectPosition.split(" ").map((part) => parseFloat(part) / 100);
  const left = (clientWidth - width) * horizontal;
  const top = (clientHeight - height) * vertical;

  for (const button of officeHotspots) {
    const object = officeObjects[button.dataset.object];
    button.style.setProperty("--hotspot-x", left + width * Number(button.dataset.x) + "px");
    button.style.setProperty("--hotspot-y", top + height * Number(button.dataset.y) + "px");
    button.style.setProperty("--hotspot-width", width * object.width + "px");
    button.style.setProperty("--hotspot-height", height * object.height + "px");
    button.hidden = false;
  }
}

officeScene.addEventListener("load", positionOfficeObjects);
new ResizeObserver(positionOfficeObjects).observe(officeScene);
positionOfficeObjects();

for (const button of officeHotspots) {
  const { dialog, viewer } = officeObjects[button.dataset.object];
  bindMapControl(button, () => {
    dialog.showModal();
    viewer.open();
  });
  bindMapControl(dialog.querySelector(".map-close"), () => dialog.close());
}
