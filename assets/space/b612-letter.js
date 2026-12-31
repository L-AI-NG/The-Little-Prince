const planet = document.querySelector(".b612");
const rose = planet.querySelector(".rose");
const letter = document.querySelector("#prince-letter");
const closeButton = letter.querySelector(".letter-close");
let pointerStartedOutside = false;

rose.addEventListener("click", () => {
  planet.classList.add("is-delivering");
  letter.showModal();
});

closeButton.addEventListener("click", () => letter.close());

letter.addEventListener("pointerdown", (event) => {
  pointerStartedOutside = event.target === letter;
});

letter.addEventListener("click", (event) => {
  if (pointerStartedOutside && event.target === letter) letter.close();
});

letter.addEventListener("close", () => {
  pointerStartedOutside = false;
  planet.classList.remove("is-delivering");
  rose.focus({ preventScroll: true });
});
