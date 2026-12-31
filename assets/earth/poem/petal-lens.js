function coverImage(width, height, imageWidth, imageHeight, anchorX = .5, anchorY = .5) {
  const scale = Math.max(width / imageWidth, height / imageHeight);
  const drawnWidth = imageWidth * scale;
  const drawnHeight = imageHeight * scale;
  return {
    x: (width - drawnWidth) * anchorX,
    y: (height - drawnHeight) * anchorY,
    width: drawnWidth,
    height: drawnHeight,
  };
}

function createPetalLens(stage) {
  const canvas = stage.querySelector(".poem-palm");
  const holder = stage.querySelector(".poem-optics");
  const crystal = stage.querySelector(".poem-crystal");
  const glass = crystal.querySelector(".poem-glass");
  const painting = canvas.getContext("2d");
  const optics = glass.getContext("2d");
  const palm = new Image();
  const petal = new Image();
  const assetPath = holder.querySelector(".poem-grip").src;
  palm.src = new URL("palm.jpg", assetPath);
  petal.src = new URL("petal.png", assetPath);
  const lensPixels = 320;
  glass.width = lensPixels;
  glass.height = lensPixels;
  optics.imageSmoothingQuality = "high";
  let geometry;
  let page;
  let point = { x: .5, y: .43 };
  let pointer = null;
  let lensVisible = true;

  async function load(poem) {
    const sample = [poem.title, poem.date, ...poem.stanzas].join("");
    const fonts = poem.language === "en" ? ["Poem Script"] : ["Poem Local Xingkai", "Poem Brush"];
    await Promise.all([
      palm.decode(),
      petal.decode(),
      Promise.allSettled(fonts.map((font) => document.fonts.load(`24px "${font}"`, sample))),
    ]);
  }

  function layOut() {
    const width = stage.clientWidth;
    const height = stage.clientHeight;
    if (!width || !height || !palm.naturalWidth || !petal.naturalWidth) return;
    const ratio = Math.min(Math.max(window.devicePixelRatio || 1, 2), 2.5, 3600 / width);
    const photo = coverImage(width, height, palm.naturalWidth, palm.naturalHeight);
    const palmX = photo.x + photo.width * .486;
    const palmY = photo.y + photo.height * .588;
    const focusScale = lensVisible ? 1 : 1.36;
    const petalWidth = Math.min(photo.height * .253, width * .65) * focusScale;
    const petalHeight = petalWidth * petal.naturalHeight / petal.naturalWidth;
    geometry = {
      photo: {
        x: palmX + (photo.x - palmX) * focusScale,
        y: palmY + (photo.y - palmY) * focusScale,
        width: photo.width * focusScale,
        height: photo.height * focusScale,
      },
      ratio,
      petal: { x: palmX - petalWidth / 2, y: palmY - petalHeight / 2, width: petalWidth, height: petalHeight },
      diameter: petalWidth / focusScale * .90,
    };
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    holder.style.setProperty("--lens-diameter", geometry.diameter + "px");
    render();
  }

  function engrave(box) {
    const { poem, index, engraving } = page;
    const lines = poem.stanzas[index].split("\n");
    const firstPage = index === 0;
    const verse = firstPage ? [poem.title, poem.date, ...lines] : lines;
    const lineHeight = box.height * Math.min(.105, .60 / (verse.length - 1));
    const startY = box.y + box.height * (.47 + engraving.y) - (verse.length - 1) * lineHeight / 2;
    const font = poem.language === "en"
      ? '"Poem Script", "Segoe Script", cursive'
      : '"Poem Local Xingkai", "Poem Brush", KaiTi, cursive';
    painting.textAlign = "center";
    painting.textBaseline = "middle";
    const centered = poem.alignment === "center";
    const textWidth = box.width * (centered || !lensVisible ? .73 : .66);

    verse.forEach((line, row) => {
      const style = firstPage && row < 2 ? (row === 0 ? .083 : .054) : .073;
      const fontSize = Math.min(box.width * style, lineHeight * .96);
      painting.font = `${fontSize}px ${font}`;
      const lineWidth = painting.measureText(line).width;
      if (lineWidth > textWidth) painting.font = `${fontSize * textWidth / lineWidth}px ${font}`;
      const irregularity = engraving.offsets[row % engraving.offsets.length];
      const x = box.x + box.width * (centered ? .5 : .498 + engraving.x + irregularity);
      const y = startY + row * lineHeight;
      painting.save();
      painting.translate(x, y);
      if (!centered) painting.rotate(engraving.strokeAngle + irregularity);
      painting.fillStyle = "#ed705b9c";
      painting.fillText(line, .32, .68);
      painting.fillStyle = "#8d1727";
      painting.fillText(line, 0, 0);
      painting.restore();
    });
  }

  function render() {
    if (!geometry) return;
    const { ratio, photo, petal: box } = geometry;
    painting.setTransform(ratio, 0, 0, ratio, 0, 0);
    painting.drawImage(palm, photo.x, photo.y, photo.width, photo.height);
    if (!page) return;

    painting.save();
    const centerX = box.x + box.width / 2;
    const centerY = box.y + box.height / 2;
    painting.translate(centerX, centerY);
    painting.rotate(page.engraving.angle);
    painting.translate(-centerX, -centerY);
    painting.shadowColor = "#4c231a85";
    painting.shadowBlur = box.width * .032;
    painting.shadowOffsetY = box.width * .018;
    painting.drawImage(petal, box.x, box.y, box.width, box.height);
    painting.shadowColor = "transparent";
    engrave(box);
    painting.restore();
    refract();
  }

  function refract() {
    if (!page || !geometry) return;
    const { petal: box, diameter, ratio } = geometry;
    const x = box.x + (lensVisible ? point.x : .61) * box.width;
    const y = box.y + (lensVisible ? point.y : .64) * box.height;
    holder.style.setProperty("--lens-x", x + "px");
    holder.style.setProperty("--lens-y", y + "px");
    if (!lensVisible) return;
    optics.clearRect(0, 0, lensPixels, lensPixels);

    // The center stays readable. Concentric bands bend the image more near the rim.
    for (let band = 32; band >= 1; band -= 1) {
      const radius = band / 32;
      const zoom = 1.31 + .19 * radius ** 3;
      const sample = diameter * ratio / zoom;
      optics.save();
      optics.beginPath();
      optics.arc(lensPixels / 2, lensPixels / 2, radius * lensPixels / 2, 0, Math.PI * 2);
      optics.clip();
      optics.drawImage(canvas, x * ratio - sample / 2, y * ratio - sample / 2, sample, sample, 0, 0, lensPixels, lensPixels);
      optics.restore();
    }
  }

  function setPage(poem, index, engraving) {
    page = poem ? { poem, index, engraving } : null;
    point = { x: .5, y: .43 };
    render();
  }

  function setLens(visible) {
    lensVisible = visible;
    crystal.disabled = !visible;
    holder.classList.toggle("is-stowed", !visible);
    layOut();
  }

  function position(x, y) {
    point = { x: Math.max(.08, Math.min(.92, x)), y: Math.max(.12, Math.min(.86, y)) };
    refract();
  }

  crystal.addEventListener("pointerdown", (event) => {
    if (!geometry || !event.isPrimary || event.button !== 0) return;
    crystal.setPointerCapture(event.pointerId);
    pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, origin: point };
  });

  crystal.addEventListener("pointermove", (event) => {
    if (!pointer || event.pointerId !== pointer.id) return;
    const box = geometry.petal;
    position(pointer.origin.x + (event.clientX - pointer.x) / box.width,
      pointer.origin.y + (event.clientY - pointer.y) / box.height);
  });

  for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
    crystal.addEventListener(type, (event) => {
      if (pointer?.id === event.pointerId) pointer = null;
    });
  }

  const keyboardSteps = { ArrowLeft: [-.05, 0], ArrowRight: [.05, 0], ArrowUp: [0, -.05], ArrowDown: [0, .05] };
  crystal.addEventListener("keydown", (event) => {
    const step = keyboardSteps[event.key];
    if (!step) return;
    event.preventDefault();
    position(point.x + step[0], point.y + step[1]);
  });

  return { load, layOut, setPage, setLens, petalSource: petal.src };
}
