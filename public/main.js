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

const draftInput = get("draft");
let modernCanal = true;

function updateDraft() {
  const draft = Number(draftInput.value);
  const depth = modernCanal ? 24 : 8;
  const limit = modernCanal ? 20.1 : 6.7;
  const safe = draft <= limit;

  drawDraft(draft, depth, safe);
  get("oldCanal").setAttribute("aria-pressed", !modernCanal);
  get("newCanal").setAttribute("aria-pressed", modernCanal);
  get("draftValue").textContent = draft + " m";

  let message;

  if (safe) {
    message = "Its draft is within the " + limit + " m published limit. It has " +
      (depth - draft) + " m of water beneath it in this diagram.";
  } else if (draft >= depth) {
    message = "The ship would touch or go through the canal bed. It cannot pass.";
  } else {
    message = "The ship fits inside the water, but its draft is more than the " +
      limit + " m permitted maximum.";
  }

  get("draftText").textContent = message;
  get("draftText").style.color = safe ? "var(--blue)" : "var(--red)";
}

get("oldCanal").addEventListener("click", () => {
  modernCanal = false;
  updateDraft();
});

get("newCanal").addEventListener("click", () => {
  modernCanal = true;
  updateDraft();
});

draftInput.addEventListener("input", updateDraft);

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
  modernCanal = true;
  draftInput.value = 14;
  updateDraft();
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

loadPictures([
  "draft-1869.png", "draft-2015.png", "ship-bow.png", "cargo-row.png",
  "ink/draft/draft.png", "ink/numbers/0.png", "ink/numbers/1.png", "ink/numbers/2.png",
  "ink/numbers/3.png", "ink/numbers/4.png", "ink/numbers/5.png", "ink/numbers/6.png",
  "ink/numbers/7.png", "ink/numbers/8.png", "ink/numbers/9.png", "ink/numbers/m.png"
]).then(() => {
  updateDraft();
});
