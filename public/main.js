const get = id => document.getElementById(id);
const pages = document.querySelectorAll(".page");
const backButton = get("back");
const nextButton = get("next");
const aroundMiles = 11755;
const suezMiles = 8288;
const number = new Intl.NumberFormat("en-US");

let pageIndex = 0;

function setImage(id, name) {
  get(id).src = "assets/" + name;
}

function kilometres(miles) {
  return number.format(Math.round(miles * 1.852 / 10) * 10) + " km";
}

function chooseRoute(useSuez) {
  setImage("map", useSuez ? "map-suez-canal.png" : "map-around-africa.png");
  get("around").setAttribute("aria-pressed", !useSuez);
  get("shortcut").setAttribute("aria-pressed", useSuez);

  get("distance").textContent = kilometres(useSuez ? suezMiles : aroundMiles);
  get("distanceLabel").textContent = useSuez ? "Via the canal" : "Around Africa";
  get("difference").textContent = kilometres(aroundMiles - suezMiles);
  get("differenceLabel").textContent = useSuez ? "Distance saved" : "Extra distance";
}

get("around").addEventListener("click", () => chooseRoute(false));
get("shortcut").addEventListener("click", () => chooseRoute(true));

const canalDuration = 3650;
let sailTimer;
let sailing = false;
let sailReplay = 0;

function resetCanal() {
  clearTimeout(sailTimer);
  sailing = false;
  setImage("canal", "canal-start.png");
  get("sail").disabled = false;
  get("sail").textContent = "Sail through the canal";
  get("sailText").textContent = "The ship is waiting at Suez.";
}

function sailThroughCanal() {
  sailing = true;
  get("sail").disabled = true;
  get("sailText").textContent = "Heading through the canal…";
  setImage("canal", "canal-sailing.gif?play=" + ++sailReplay);

  sailTimer = setTimeout(() => {
    sailing = false;
    setImage("canal", "canal-end.png");
    get("sail").disabled = false;
    get("sail").textContent = "Sail again";
    get("sailText").textContent = "We are in the Mediterranean!";
  }, canalDuration);
}

get("sail").addEventListener("click", sailThroughCanal);

function showPage(index) {
  if (index < 0 || index >= pages.length) return;

  if (pages[pageIndex].id === "canalPage" && sailing) resetCanal();

  pageIndex = index;

  pages.forEach((page, i) => {
    page.hidden = i !== index;
  });

  backButton.disabled = index === 0;
  nextButton.textContent = index === pages.length - 1 ? "Start again" : "Next →";
  get("count").textContent = (index + 1) + " / " + pages.length;
  get("progress").style.width = (index + 1) / pages.length * 100 + "%";

  window.scrollTo(0, 0);

  const heading = pages[index].querySelector("h1, h2");
  heading.tabIndex = -1;
  heading.focus({ preventScroll: true });
}

function resetProject() {
  chooseRoute(false);
  resetCanal();
}

backButton.addEventListener("click", () => showPage(pageIndex - 1));

nextButton.addEventListener("click", () => {
  if (pageIndex === pages.length - 1) {
    resetProject();
    showPage(0);
  } else {
    showPage(pageIndex + 1);
  }
});

resetProject();
