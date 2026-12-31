function createEarthFox(stage) {
  const tail = stage.querySelector(".fox-tail");
  const actor = stage.querySelector(".fox");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let scene = null;
  let joined = false;
  let placeOnEntry = false;
  let princeX = .6;
  let princeDirection = 1;
  let position = 0;
  let width = stage.clientWidth;
  let frame = null;
  let lastFrame = null;
  let leap = null;

  new ResizeObserver(() => {
    width = stage.clientWidth;
    startFollowing();
  }).observe(stage);

  function goal() {
    const gap = Math.min(.23, Math.max(.065, 96 / width));
    return princeX - princeDirection * gap;
  }

  function draw(direction, pose) {
    actor.style.setProperty("--fox-x", position * 100 + "%");
    actor.dataset.facing = direction < 0 ? "left" : "right";
    actor.dataset.pose = pose;
  }

  function follow(now) {
    frame = null;
    const elapsed = lastFrame === null ? 0 : Math.min((now - lastFrame) / 1000, .05);
    lastFrame = now;
    const offset = goal() - position;
    if (Math.abs(offset) < .003) {
      lastFrame = null;
      draw(princeDirection, "stand");
      return;
    }
    const speed = Math.max(.48, 250 / width);
    position += Math.sign(offset) * Math.min(Math.abs(offset), speed * elapsed);
    const stepping = !reducedMotion.matches && Math.floor(now / 120) % 2 === 0;
    draw(Math.sign(offset), stepping ? "trot" : "stand");
    startFollowing();
  }

  function startFollowing() {
    if (joined && scene && width && !leap && frame === null) {
      frame = requestAnimationFrame(follow);
    }
  }

  function enter(nextScene) {
    scene = nextScene;
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
    lastFrame = null;
    if (leap) {
      leap.cancel();
      leap = null;
    }

    if (!scene) joined = false;
    placeOnEntry = joined;
    tail.hidden = scene !== "encounter" || joined;
    actor.hidden = !joined;
  }

  function track(nextX, nextDirection) {
    princeX = nextX;
    princeDirection = nextDirection;
    if (placeOnEntry) {
      position = goal();
      draw(princeDirection, "stand");
      placeOnEntry = false;
    }
    startFollowing();
  }

  tail.addEventListener("click", () => {
    if (scene !== "encounter" || joined || !width) return;
    const tailRect = tail.getBoundingClientRect();
    const stageRect = stage.getBoundingClientRect();
    position = (tailRect.left + tailRect.width / 2 - stageRect.left) / width;
    joined = true;
    tail.hidden = true;
    actor.hidden = false;
    draw(Math.sign(goal() - position), "stand");

    if (reducedMotion.matches) {
      startFollowing();
      return;
    }

    const lift = tailRect.bottom - actor.getBoundingClientRect().bottom;
    leap = actor.animate([
      { translate: `0 ${lift}px`, scale: ".72", opacity: .15 },
      { translate: `0 ${lift - 34}px`, scale: ".88", opacity: 1, offset: .35 },
      { translate: "0 0", scale: "1", opacity: 1 },
    ], { duration: 640, easing: "ease-out" });
    leap.onfinish = () => {
      leap = null;
      startFollowing();
    };
  });

  return { enter, track };
}
