const portals = document.querySelectorAll(".planet-portal[data-flight]");
const flight = document.querySelector(".flight");
const traveler = flight.querySelector(".flight-traveler");
const clouds = flight.querySelector(".flight-clouds");
const arrivingWorld = flight.querySelector(".flight-world");
const landing = flight.querySelector(".flight-arrival");
const departureSky = document.querySelector(".sky");
const departurePrince = document.querySelector(".prince");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let destination = null;

async function depart(event) {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  if (reducedMotion.matches) return;
  event.preventDefault();
  if (destination) return;
  const portal = event.currentTarget;
  destination = portal;
  const route = portal.dataset.flight;
  flight.dataset.destination = route;
  landing.src = portal.dataset.landing;
  const useClouds = route === "earth";
  clouds.hidden = !useClouds;
  arrivingWorld.hidden = useClouds;
  if (!useClouds) arrivingWorld.src = portal.querySelector("img").src;
  const shots = [landing, traveler, useClouds ? clouds : arrivingWorld];

  try {
    await Promise.all(shots.map((image) => image.decode()));
  } catch {
    window.location.assign(portal.href);
    return;
  }

  const prince = departurePrince.getBoundingClientRect();
  flight.style.setProperty("--departure-x", prince.left + prince.width * .68 + "px");
  flight.style.setProperty("--departure-y", prince.bottom + "px");
  departureSky.inert = true;
  flight.hidden = false;
}

for (const portal of portals) portal.addEventListener("click", depart);

traveler.addEventListener("animationend", () => {
  if (destination) window.location.assign(destination.href);
});

window.addEventListener("pageshow", (event) => {
  if (!event.persisted) return;
  destination = null;
  departureSky.inert = false;
  flight.hidden = true;
});
