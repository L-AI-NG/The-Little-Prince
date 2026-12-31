function createOfficeAtlas(dialog) {
  const viewport = dialog.querySelector(".atlas-window");
  const image = viewport.querySelector(".atlas-map");
  const status = dialog.querySelector(".atlas-status");
  const drawPoints = createMapPoints(viewport.querySelector(".atlas-pins"), officeMapPoints.atlas);
  const smaller = dialog.querySelector('[data-map-zoom="-1"]');
  const larger = dialog.querySelector('[data-map-zoom="1"]');
  const zoomStops = [1, 1.5, 2, 3, 4.5];
  let level = 0;
  let drag;

  function fit() {
    if (!image.naturalWidth || !dialog.open) return;
    const shape = image.naturalWidth / image.naturalHeight;
    const width = Math.min(viewport.clientWidth, viewport.clientHeight * shape) * zoomStops[level];
    viewport.style.setProperty("--atlas-map-width", width + "px");
    viewport.classList.toggle("is-zoomed", level > 0);
    smaller.disabled = level === 0;
    larger.disabled = level === zoomStops.length - 1;
    drawPoints(({ x, y }) => x >= 0 && x <= 1 && y >= 0 && y <= 1 ? { x, y } : null);
  }

  function zoom(step) {
    const before = image.getBoundingClientRect();
    const bounds = viewport.getBoundingClientRect();
    if (!before.width || !before.height) return;
    const x = (bounds.left + viewport.clientWidth / 2 - before.left) / before.width;
    const y = (bounds.top + viewport.clientHeight / 2 - before.top) / before.height;
    level = Math.max(0, Math.min(zoomStops.length - 1, level + step));
    fit();
    const after = image.getBoundingClientRect();
    viewport.scrollBy(after.left + x * after.width - bounds.left - viewport.clientWidth / 2,
      after.top + y * after.height - bounds.top - viewport.clientHeight / 2);
  }

  image.addEventListener("load", () => {
    status.hidden = true;
    fit();
  });
  image.addEventListener("error", () => {
    status.textContent = "地图原图未能打开。请通过下方链接查看官方原图。";
    status.hidden = false;
  });
  bindMapControl(smaller, () => zoom(-1));
  bindMapControl(larger, () => zoom(1));
  bindMapControl(dialog.querySelector("[data-map-fit]"), () => {
    level = 0;
    fit();
    viewport.scrollTo(0, 0);
  });

  viewport.addEventListener("pointerdown", (event) => {
    if (event.pointerType !== "mouse" || event.button !== 0 || !level) return;
    // Keep native touch scrolling and scrollbar dragging available.
    if (event.target !== image) return;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY };
    viewport.setPointerCapture(event.pointerId);
    viewport.classList.add("is-dragging");
  });
  viewport.addEventListener("pointermove", (event) => {
    if (drag?.id !== event.pointerId) return;
    viewport.scrollBy(drag.x - event.clientX, drag.y - event.clientY);
    drag.x = event.clientX;
    drag.y = event.clientY;
  });
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
    viewport.addEventListener(type, (event) => {
      if (drag?.id !== event.pointerId) return;
      drag = null;
      viewport.classList.remove("is-dragging");
    });
  }

  new ResizeObserver(fit).observe(viewport);

  function open() {
    level = 0;
    viewport.scrollTo(0, 0);
    if (image.naturalWidth) fit();
    else image.src = image.dataset.src;
  }

  return { open };
}
