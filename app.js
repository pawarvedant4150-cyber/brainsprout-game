const homeScreen = document.getElementById("home-screen");
const gameScreen = document.getElementById("game-screen");
const modeTitle = document.getElementById("mode-title");
const gameArea = document.getElementById("game-area");
const totalStarsEl = document.getElementById("total-stars");
const sessionScoreEl = document.getElementById("session-score");
const backBtn = document.getElementById("back-btn");

const AGE_MODES = {
  "3-5": { title: "🐣 Little Sprouts (3–5)", game: "Color & Animal Pop" },
  "6-8": { title: "🦊 Junior Explorers (6–8)", game: "Math & Word Catch" },
  "9-12": { title: "🦉 Master Minds (9–12)", game: "Logic & Memory Matrix" }
};

let totalStars = Number(localStorage.getItem("brainsprout_stars") || 0);
let sessionScore = 0;
let activeCleanup = null;
totalStarsEl.textContent = totalStars;

function addStars(points) {
  sessionScore += points;
  totalStars += points;
  sessionScoreEl.textContent = sessionScore;
  totalStarsEl.textContent = totalStars;
  localStorage.setItem("brainsprout_stars", totalStars);
}

function openAgeMode(ageGroup) {
  const mode = AGE_MODES[ageGroup];
  if (!mode) return;

  if (activeCleanup) {
    activeCleanup();
    activeCleanup = null;
  }

  localStorage.setItem("brainsprout_age", ageGroup);
  modeTitle.textContent = mode.title;
  sessionScore = 0;
  sessionScoreEl.textContent = 0;

  homeScreen.classList.remove("active");
  gameScreen.classList.add("active");

  if (ageGroup === "3-5") {
    startLittleSprouts(gameArea, addStars);
  } else if (ageGroup === "6-8") {
    startJuniorExplorers(gameArea, addStars);
  } else if (ageGroup === "9-12") {
    activeCleanup = startMasterMinds(gameArea, addStars);
  }
}

document.querySelectorAll(".age-card").forEach((card) => {
  card.addEventListener("click", () => openAgeMode(card.dataset.age));
});

backBtn.addEventListener("click", () => {
  if (activeCleanup) {
    activeCleanup();
    activeCleanup = null;
  }
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  gameScreen.classList.remove("active");
  homeScreen.classList.add("active");
  totalStarsEl.textContent = totalStars;
});

// PARENTAL GATE LOGIC
const parentBtn = document.getElementById("parent-btn");
const parentModal = document.getElementById("parent-modal");
const gateChallenge = document.getElementById("gate-challenge");
const parentControls = document.getElementById("parent-controls");
const gateQuestion = document.getElementById("gate-question");
const gateInput = document.getElementById("gate-input");
const gateError = document.getElementById("gate-error");
const toggleSoundBtn = document.getElementById("toggle-sound");

let gateAnswer = 0;

function closeModal() {
  parentModal.classList.add("hidden");
}

parentBtn.addEventListener("click", () => {
  const a = Math.floor(Math.random() * 12) + 8;
  const b = Math.floor(Math.random() * 9) + 4;
  gateAnswer = a + b;
  gateQuestion.textContent = `Grown-ups only: What is ${a} + ${b}?`;
  gateInput.value = "";
  gateError.textContent = "";
  gateChallenge.classList.remove("hidden");
  parentControls.classList.add("hidden");
  parentModal.classList.remove("hidden");
});

document.getElementById("gate-submit").addEventListener("click", () => {
  if (Number(gateInput.value) === gateAnswer) {
    gateChallenge.classList.add("hidden");
    parentControls.classList.remove("hidden");
  } else {
    gateError.textContent = "Not quite — try again!";
  }
});

document.getElementById("gate-close").addEventListener("click", closeModal);
document.getElementById("close-controls").addEventListener("click", closeModal);

toggleSoundBtn.addEventListener("click", () => {
  AudioFX.muted = !AudioFX.muted;
  toggleSoundBtn.textContent = AudioFX.muted
    ? "🔇 Sound & Voice: OFF"
    : "🔊 Sound & Voice: ON";
});

document.getElementById("reset-progress").addEventListener("click", () => {
  totalStars = 0;
  localStorage.removeItem("brainsprout_stars");
  localStorage.removeItem("brainsprout_best_matrix");
  totalStarsEl.textContent = 0;
  closeModal();
});