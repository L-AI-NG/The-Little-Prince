function createPetalGround(stage, imageSource, collect) {
  const ground = stage.querySelector(".poem-ground");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const depths = [-.15, .83, -.96, .16, -.76, .91, -.23, .73, -.83, .33, -.27];
  let petals = [];

  function scatteringSpot(index, count) {
    if (count <= 12) {
      return {
        horizontal: (index + .5) / count - .5,
        depth: depths[index % depths.length],
      };
    }

    // A longer poem gets more depth so touch targets stay separate on a phone.
    const columns = Math.ceil(count / 3);
    const row = Math.floor(index / columns);
    const column = index % columns;
    const rowCount = Math.min(columns, count - row * columns);
    return {
      horizontal: (column - (rowCount - 1) / 2) / columns + (row % 2) * .045,
      depth: [-.9, .29, .95][row],
    };
  }

  function place(roseX) {
    if (!petals.length) return;
    const width = stage.clientWidth;
    const spread = Math.min(width * .83, 490);
    const margin = spread / 2 + 21;
    const center = Math.max(margin, Math.min(width - margin, roseX));
    const height = stage.clientHeight;
    const baseline = parseFloat(getComputedStyle(stage).getPropertyValue("--earth-ground")) / 100 * height;
    const backDepth = Math.min(height * .024, 24);
    const frontDepth = Math.min(height * .068, 57);
    for (const petal of petals) {
      petal.x = center + petal.horizontal * spread;
      petal.y = baseline + petal.depth * (petal.depth < 0 ? backDepth : frontDepth);
      petal.button.style.left = petal.x + "px";
      petal.button.style.top = petal.y + "px";
    }
  }

  function scatter(count, origin) {
    const spread = document.createDocumentFragment();
    petals = Array.from({ length: count }, (_, index) => {
      const button = document.createElement("button");
      const image = new Image();
      image.src = imageSource;
      image.alt = "";
      button.type = "button";
      button.className = "ground-petal";
      button.setAttribute("aria-label", `拾起第 ${index + 1} 片花瓣`);
      button.setAttribute("aria-haspopup", "dialog");
      button.dataset.number = index + 1;
      button.style.setProperty("--petal-twist", Math.random() * 105 - 52.5 + "deg");
      button.style.setProperty("--petal-size", 14 + Math.random() * 9 + "px");
      button.append(image);
      spread.append(button);

      const spot = scatteringSpot(index, count);
      const petal = {
        index,
        button,
        horizontal: spot.horizontal + (Math.random() - .5) * .044,
        depth: spot.depth + (Math.random() - .5) * .19,
        engraving: {
          angle: (Math.random() - .5) * .32,
          x: (Math.random() - .5) * .09,
          y: (Math.random() - .5) * .07,
          strokeAngle: (Math.random() - .5) * .095,
          offsets: Array.from({ length: 8 }, () => (Math.random() - .5) * .06),
        },
      };
      button.addEventListener("click", () => collect(petal));
      return petal;
    });
    ground.replaceChildren(spread);
    ground.hidden = false;
    place(origin.x);

    if (!reducedMotion.matches) {
      for (const petal of petals) {
        const { x, y, button } = petal;
        const swing = petal.horizontal > 0 ? -1 : 1;
        button.disabled = true;
        const animation = button.animate([
          { translate: `${origin.x - x}px ${origin.y - y}px`, rotate: "-35deg", scale: ".68", opacity: 0 },
          { translate: `${(origin.x - x) * .64 + swing * 25}px ${(origin.y - y) * .63}px`, rotate: "63deg", scale: ".97", opacity: 1, offset: .36 },
          { translate: `${swing * -28}px ${(origin.y - y) * .22}px`, rotate: "-40deg", scale: "1.09", opacity: 1, offset: .72 },
          { translate: "0 0", rotate: "0deg", scale: "1", opacity: 1 },
        ], { duration: 810 + Math.random() * 570, delay: Math.random() * 420, easing: "ease-in-out", fill: "backwards" });
        animation.onfinish = () => { button.disabled = false; };
      }
    }
  }

  function clear() {
    for (const petal of petals) {
      for (const animation of petal.button.getAnimations()) animation.cancel();
    }
    petals = [];
    ground.replaceChildren();
    ground.hidden = true;
  }

  return { scatter, place, clear, at: (index) => petals[index] };
}
