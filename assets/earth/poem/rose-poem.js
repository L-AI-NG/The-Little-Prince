function createRosePoem(gardenStage, walker, stopWalking) {
  const roses = Array.from(gardenStage.querySelectorAll(".poem-rose"));
  const poemsByRose = { ...rosePoems, ...importedRosePoems };
  const prince = gardenStage.querySelector(".walker");
  const dialog = document.querySelector(".poem-dialog");
  const stage = dialog.querySelector(".poem-stage");
  const optics = createPetalLens(stage);
  const ground = createPetalGround(gardenStage, optics.petalSource, collect);
  const holder = stage.querySelector(".poem-optics");
  const hand = holder.querySelector(".poem-hand");
  const pages = stage.querySelector(".poem-pages");
  const count = pages.querySelector(".poem-count");
  const hint = pages.querySelector(".poem-hint");
  const previous = pages.querySelector(".poem-previous");
  const next = pages.querySelector(".poem-next");
  const transcript = stage.querySelector(".poem-transcript");
  const status = stage.querySelector(".poem-status");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let landscape;
  let poem;
  let activeRose;
  let picked;
  let pageIndex = 0;
  let lensVisible = true;
  let handMotion = null;

  function positionRoses() {
    if (!landscape?.hasAttribute("data-poem-garden")) return;
    const image = landscape.querySelector("img");
    const { width, height } = image.getBoundingClientRect();
    if (!width || !height) return;
    const [x, y] = getComputedStyle(image).objectPosition.split(" ").map((value) => parseFloat(value) / 100);
    const imageWidth = image.naturalWidth || Number(image.getAttribute("width"));
    const imageHeight = image.naturalHeight || Number(image.getAttribute("height"));
    const view = coverImage(width, height, imageWidth, imageHeight, x, y);
    for (const rose of roses) {
      const roseX = view.x + view.width * Number(rose.dataset.imageX) / imageWidth;
      const roseY = view.y + view.height * Number(rose.dataset.imageY) / imageHeight;
      rose.style.setProperty("--rose-x", roseX + "px");
      rose.style.setProperty("--rose-y", roseY + "px");
      rose.style.setProperty("--bloom-size", view.width * 37 / imageWidth + "px");
      if (rose === activeRose) ground.place(roseX);
    }
  }

  function enter(scene) {
    ground.clear();
    activeRose = null;
    poem = null;
    landscape = scene;
    for (const rose of roses) rose.hidden = !scene.hasAttribute("data-poem-garden");
    positionRoses();
  }

  function scatterPoem(rose, selected) {
    if (!selected || picked || (activeRose === rose && poem === selected)) return;
    const origin = { x: rose.offsetLeft, y: rose.offsetTop };
    ground.clear();
    if (activeRose) activeRose.hidden = false;
    activeRose = rose;
    poem = selected;
    rose.hidden = true;
    ground.scatter(poem.stanzas.length, origin);
  }

  for (const rose of roses) {
    rose.addEventListener("click", () => scatterPoem(rose, poemsByRose[rose.dataset.poem]));
  }

  function collect(petal) {
    if (picked || dialog.open) return;
    stopWalking();
    picked = petal;
    picked.button.classList.add("is-selected");
    const stageBox = gardenStage.getBoundingClientRect();
    const groundDepth = parseFloat(getComputedStyle(prince).getPropertyValue("--earth-ground")) / 100;
    const shift = petal.y + 5 - stageBox.height * groundDepth;
    prince.classList.add("is-collecting");
    prince.style.setProperty("--pickup-depth", shift + "px");

    walker.approach(petal.x / stageBox.width, () => {
      prince.dataset.pose = "pick";
      setTimeout(() => {
        petal.button.hidden = true;
        openPetal(petal);
      }, reducedMotion.matches ? 60 : 430);
    });
  }

  async function openPetal(petal) {
    status.hidden = true;
    dialog.showModal();
    try {
      await optics.load(poem);
      if (!dialog.open || picked !== petal) return;
      showLens(true);
      showPage(petal.index);
      holder.hidden = false;
      pages.hidden = false;
    } catch {
      if (!dialog.open || picked !== petal) return;
      status.textContent = "花瓣近景未能载入，请收起后再试";
      status.hidden = false;
    }
  }

  function showPage(index) {
    const petal = ground.at(index);
    if (!petal) return;
    pageIndex = index;
    optics.setPage(poem, index, petal.engraving);
    count.textContent = `${index + 1} / ${poem.stanzas.length}`;
    transcript.lang = poem.language;
    transcript.textContent = index === 0
      ? `${poem.title}\n${poem.date}\n\n${poem.stanzas[index]}`
      : poem.stanzas[index];
    previous.disabled = index === 0;
    next.disabled = index === poem.stanzas.length - 1;
  }

  function showLens(visible) {
    lensVisible = visible;
    optics.setLens(visible);
    const label = visible ? "放下右手和水晶球" : "拿起右手和水晶球";
    hand.setAttribute("aria-label", label);
    hand.title = label;
    hint.textContent = visible ? "点击右手放下水晶球 · 按住水晶球拖动" : "点击右侧原来手的位置拿起水晶球";
  }

  function toggleHand() {
    if (handMotion) return;
    const lowering = lensVisible;
    if (reducedMotion.matches) {
      showLens(!lowering);
      return;
    }

    if (!lowering) showLens(true);
    const travel = [
      { translate: "0 0", opacity: 1 },
      { translate: "2.4rem 14rem", opacity: 0 },
    ];
    const movement = holder.animate(travel, {
      duration: 290,
      direction: lowering ? "normal" : "reverse",
      easing: "cubic-bezier(.34,.29,.65,1)",
      fill: "forwards",
    });
    handMotion = movement;
    movement.onfinish = () => {
      if (lowering) showLens(false);
      movement.cancel();
      handMotion = null;
    };
  }

  function bindReadingControl(button, action) {
    button.addEventListener("click", action);
    button.addEventListener("touchend", (event) => {
      if (button.disabled || event.changedTouches.length !== 1) return;
      const { clientX, clientY } = event.changedTouches[0];
      if (!button.contains(document.elementFromPoint(clientX, clientY))) return;
      event.preventDefault();
      action();
    }, { passive: false });
  }

  bindReadingControl(dialog.querySelector(".poem-close"), () => dialog.close());
  bindReadingControl(previous, () => showPage(pageIndex - 1));
  bindReadingControl(next, () => showPage(pageIndex + 1));
  bindReadingControl(hand, toggleHand);

  dialog.addEventListener("close", () => {
    handMotion?.cancel();
    handMotion = null;
    holder.hidden = true;
    pages.hidden = true;
    transcript.textContent = "";
    optics.setPage(null);
    prince.style.removeProperty("--pickup-depth");
    prince.classList.remove("is-collecting");
    prince.dataset.pose = "stand";
    picked.button.hidden = false;
    picked.button.classList.remove("is-selected");
    picked.button.focus({ preventScroll: true });
    picked = null;
  });

  new ResizeObserver(positionRoses).observe(gardenStage);
  new ResizeObserver(() => {
    if (dialog.open) optics.layOut();
  }).observe(stage);

  return { enter, collecting: () => Boolean(picked) };
}
