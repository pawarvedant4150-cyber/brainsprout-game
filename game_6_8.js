const WORD_PUZZLES = [
  { emoji: "🍎", display: "A _ P L E", answer: "P", options: ["P", "B", "T", "M"] },
  { emoji: "🐯", display: "T I _ E R", answer: "G", options: ["G", "C", "D", "K"] },
  { emoji: "🚀", display: "R O C _ E T", answer: "K", options: ["K", "S", "L", "N"] },
  { emoji: "🌈", display: "R A I N _ O W", answer: "B", options: ["B", "P", "D", "R"] },
  { emoji: "🍕", display: "P I _ Z A", answer: "Z", options: ["Z", "S", "X", "C"] },
  { emoji: "🐶", display: "P U P _ Y", answer: "P", options: ["P", "B", "T", "L"] },
  { emoji: "🌞", display: "S U _ N Y", answer: "N", options: ["N", "M", "R", "T"] },
  { emoji: "🚲", display: "B I _ E", answer: "K", options: ["K", "C", "T", "G"] }
];

function makeMathPuzzle() {
  const isAdd = Math.random() > 0.4;
  let a, b, answer, question;

  if (isAdd) {
    a = Math.floor(Math.random() * 12) + 2;
    b = Math.floor(Math.random() * 10) + 1;
    answer = a + b;
    question = `${a} + ${b} = ?`;
  } else {
    a = Math.floor(Math.random() * 12) + 8;
    b = Math.floor(Math.random() * 7) + 1;
    answer = a - b;
    question = `${a} − ${b} = ?`;
  }

  const opts = new Set([answer]);
  while (opts.size < 4) {
    const offset = Math.floor(Math.random() * 7) - 3;
    const candidate = answer + offset;
    if (candidate >= 0 && candidate !== answer) opts.add(candidate);
  }

  return {
    type: "Math Challenge",
    emoji: "🧮",
    prompt: question,
    answer: String(answer),
    options: [...opts].map(String).sort(() => Math.random() - 0.5)
  };
}

function makeWordPuzzle() {
  const item = WORD_PUZZLES[Math.floor(Math.random() * WORD_PUZZLES.length)];
  return {
    type: "Word Catch",
    emoji: item.emoji,
    prompt: item.display,
    answer: item.answer,
    options: [...item.options].sort(() => Math.random() - 0.5)
  };
}

function startJuniorExplorers(container, onScore) {
  let streak = 0;
  let locked = false;

  function nextRound() {
    locked = false;
    const puzzle = Math.random() > 0.5 ? makeMathPuzzle() : makeWordPuzzle();

    container.innerHTML = `
      <div class="explorer-meta">
        <span class="pill-tag">${puzzle.type}</span>
        <span class="pill-streak">🔥 Streak: ${streak}</span>
      </div>

      <div class="puzzle-card">
        <div class="puzzle-emoji">${puzzle.emoji}</div>
        <div class="puzzle-text">${puzzle.prompt}</div>
      </div>

      <div class="answer-grid">
        ${puzzle.options
          .map(
            (opt) => `
          <button class="answer-btn" data-val="${opt}">${opt}</button>
        `
          )
          .join("")}
      </div>

      <div id="explorer-feedback" class="feedback-msg"></div>
    `;

    container.querySelectorAll(".answer-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (locked) return;
        const feedback = document.getElementById("explorer-feedback");

        if (btn.dataset.val === puzzle.answer) {
          locked = true;
          streak += 1;
          btn.classList.add("correct-choice", "pop-win");
          AudioFX.playWin();
          feedback.style.color = "#16a34a";
          feedback.textContent = streak >= 3 ? `🔥 Awesome streak! +2 ⭐` : `🌟 Correct! +2 ⭐`;
          onScore(2);
          setTimeout(nextRound, 1000);
        } else {
          streak = 0;
          btn.classList.remove("wiggle");
          void btn.offsetWidth;
          btn.classList.add("wrong-choice", "wiggle");
          AudioFX.playOops();
          feedback.style.color = "#ea580c";
          feedback.textContent = "Almost! Try another one 💪";
        }
      });
    });
  }

  nextRound();
}