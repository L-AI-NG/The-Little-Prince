const starfield = document.querySelector(".starfield");
const stars = document.createDocumentFragment();

// Fixed coordinates are regenerated from this seed so the composition stays consistent.
let seed = 612;
function nextFraction() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}

for (let index = 0; index < 155; index += 1) {
  const star = document.createElement("i");
  const bright = index % 13 === 0;
  star.className = bright ? "star star--bright" : "star";
  star.style.setProperty("--x", `${nextFraction() * 100}%`);
  star.style.setProperty("--y", `${nextFraction() * 100}%`);
  star.style.setProperty("--size", `${bright ? 2.1 : 0.7 + nextFraction() * 1.15}px`);
  star.style.setProperty("--brightness", bright ? ".9" : `${0.2 + nextFraction() * 0.44}`);
  star.style.setProperty("--color", index % 3 === 0 ? "#efd6a4" : "#d3dcef");
  star.style.setProperty("--delay", `${-nextFraction() * 6}s`);
  stars.append(star);
}

starfield.append(stars);
