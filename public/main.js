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

const speed = get("speed");
const raceDuration = 5050;
let raceTimer;
let racing = false;
let raceReplay = 0;

function travelDays(miles) {
  return miles / Number(speed.value) / 24;
}

function timeSaved() {
  return travelDays(aroundMiles) - travelDays(suezMiles);
}

function resetRace() {
  clearInterval(raceTimer);
  racing = false;
  setImage("race", "race-start.png");
  get("speedValue").textContent = speed.value + " knots";
  get("aroundDays").textContent = travelDays(aroundMiles).toFixed(1) + " days";
  get("canalDays").textContent = travelDays(suezMiles).toFixed(1) + " days";
  get("clock").textContent = "Day 0";
  get("raceButton").disabled = false;
  get("raceButton").textContent = "Start the race";
  get("raceText").textContent = "Using Suez saves about " + timeSaved().toFixed(1) + " days.";
}

function startRace() {
  resetRace();
  racing = true;
  get("raceButton").disabled = true;
  get("raceText").textContent = "Both ships have left Singapore.";
  setImage("race", "race-sailing.gif?play=" + ++raceReplay);

  const start = performance.now();
  const aroundDays = travelDays(aroundMiles);
  const canalDays = travelDays(suezMiles);

  raceTimer = setInterval(() => {
    const progress = Math.min((performance.now() - start) / raceDuration, 1);
    const day = aroundDays * progress;

    get("clock").textContent = "Day " + day.toFixed(1);

    if (day >= canalDays) {
      get("raceText").textContent = "The Suez ship is in Rotterdam. The other is still sailing.";
    }

    if (progress === 1) {
      clearInterval(raceTimer);
      racing = false;
      setImage("race", "race-end.png");
      get("raceText").textContent = "The Suez ship arrived " + timeSaved().toFixed(1) + " days earlier.";
      get("raceButton").disabled = false;
      get("raceButton").textContent = "Race again";
    }
  }, 40);
}

get("raceButton").addEventListener("click", startRace);

speed.addEventListener("input", () => {
  resetRace();
});

function showPage(index) {
  if (index < 0 || index >= pages.length) return;

  if (pages[pageIndex].id === "canalPage" && sailing) resetCanal();
  if (pages[pageIndex].id === "racePage" && racing) resetRace();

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
  speed.value = 15;
  resetRace();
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
