const SPROUT_ITEMS = [
  { name: "Lion", emoji: "🦁", bg: "#fef08a" },
  { name: "Red Apple", emoji: "🍎", bg: "#fecaca" },
  { name: "Frog", emoji: "🐸", bg: "#bbf7d0" },
  { name: "Blue Whale", emoji: "🐳", bg: "#bfdbfe" },
  { name: "Butterfly", emoji: "🦋", bg: "#e9d5ff" },
  { name: "Banana", emoji: "🍌", bg: "#fef9c3" },
  { name: "Puppy", emoji: "🐶", bg: "#fed7aa" },
  { name: "Strawberry", emoji: "🍓", bg: "#fbcfe8" }
];

function startLittleSprouts(container, onScore) {
  let locked = false;

  function nextRound() {
    locked = false;
    const shuffled = [...SPROUT_ITEMS].sort(() => Math.random() - 0.5);
    const choices = shuffled.slice(0, 4);
    const target = choices[Math.floor(Math.random() * choices.length)];

    const promptText = `Tap the ${target.name}!`;
    AudioFX.speak(promptText);

    container.innerHTML = `
      <div class="sprout-prompt">
        <button id="repeat-voice" class="voice-btn">🔊 ${promptText}</button>
      </div>
      <div class="bubble-grid">
        ${choices
          .map(
            (item) => `
          <button class="bubble-btn" data-name="${item.name}" style="background:${item.bg}">
            <span class="bubble-emoji">${item.emoji}</span>
          </button>
        `
          )
          .join("")}
      </div>
      <div id="sprout-feedback" class="feedback-msg"></div>
    `;

    document.getElementById("repeat-voice").addEventListener("click", () => {
      AudioFX.speak(promptText);
    });

    container.querySelectorAll(".bubble-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (locked) return;
        const feedback = document.getElementById("sprout-feedback");

        if (btn.dataset.name === target.name) {
          locked = true;
          btn.classList.add("pop-win");
          AudioFX.playWin();
          AudioFX.speak(`Yay! That is the ${target.name}!`);
          feedback.textContent = "🎉 Great job! +1 ⭐";
          onScore(1);
          setTimeout(nextRound, 1300);
        } else {
          btn.classList.remove("wiggle");
          void btn.offsetWidth; // restart animation
          btn.classList.add("wiggle");
          AudioFX.playOops();
          feedback.textContent = "Try again! 😊";
        }
      });
    });
  }

  nextRound();
}