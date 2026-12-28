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

function showPage(index) {
  if (index < 0 || index >= pages.length) return;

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
