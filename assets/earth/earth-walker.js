function createGroundWalker({ actor, stage, hasNeighbor, crossEdge, onDraw }) {
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const landing = getComputedStyle(actor).getPropertyValue("--earth-landing-x");
  let position = parseFloat(landing) / 100;
  let direction = 1;
  let frame = null;
  let lastTime = null;
  let walkTime = 0;
  let speed = 0;
  let edgeMargin = .08;
  let destination = null;

  function draw() {
    actor.style.setProperty("--walker-x", position * 100 + "%");
    actor.dataset.facing = direction < 0 ? "left" : "right";
    onDraw(position, direction);
  }

  function stop() {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
    lastTime = null;
    walkTime = 0;
    destination = null;
    actor.dataset.pose = "stand";
  }

  function step(now) {
    const elapsed = lastTime === null ? 0 : Math.min((now - lastTime) / 1000, .05);
    lastTime = now;
    walkTime += elapsed;
    position += direction * elapsed * speed;

    if (destination && (position - destination.x) * direction >= 0) {
      const { x, arrive } = destination;
      position = x;
      draw();
      stop();
      arrive();
      return;
    }

    const nextScene = hasNeighbor(direction);
    const limit = direction > 0
      ? (nextScene ? 1 : 1 - edgeMargin)
      : (nextScene ? 0 : edgeMargin);

    if ((position - limit) * direction >= 0) {
      if (nextScene) {
        crossEdge(direction);
        position = direction > 0 ? .065 : .935;
      } else {
        position = limit;
        draw();
        stop();
        return;
      }
    }

    if (!reducedMotion.matches) {
      actor.dataset.pose = Math.floor(walkTime * 10) % 2 === 0 ? "stride" : "passing";
    }
    draw();
    frame = requestAnimationFrame(step);
  }

  function walk(nextDirection) {
    const width = stage.clientWidth;
    if (!width) return;
    direction = nextDirection;
    speed = Math.max(155, Math.min(width * .36, 500)) / width;
    edgeMargin = Math.max(.06, Math.min(.19, actor.clientWidth * .48 / width));
    draw();

    if (frame === null) frame = requestAnimationFrame(step);
  }

  function approach(petalX, arrive) {
    const face = Math.sign(petalX - position) || direction;
    const reach = actor.clientHeight * .31 / stage.clientWidth;
    const x = petalX - face * Math.min(reach, Math.abs(petalX - position));
    destination = { x, arrive: () => {
      direction = face;
      draw();
      arrive();
    } };
    walk(Math.sign(x - position) || face);
  }

  return { walk, stop, approach };
}
