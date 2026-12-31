const TILE_NOTES = [261.6, 293.7, 329.6, 349.2, 392.0, 440.0, 493.9, 523.3, 587.3];

function startMasterMinds(container, onScore) {
  let level = 1;
  let bestLevel = Number(localStorage.getItem("brainsprout_best_matrix") || 1);
  let sequence = [];
  let playerStep = 0;
  let acceptingInput = false;
  let cancelled = false;

  function renderLayout() {
    container.innerHTML = `
      <div class="explorer-meta">
        <span class="pill-tag">🧠 Level <span id="mm-level">${level}</span></span>
        <span class="pill-streak">🏆 Best: <span id="mm-best">${bestLevel}</span></span>
      </div>

      <div id="mm-status" class="mm-status">Watch the pattern carefully...</div>

      <div id="matrix-grid" class="matrix-grid">
        ${Array.from({ length: 9 })
          .map((_, i) => `<button class="matrix-tile" data-idx="${i}"></button>`)
          .join("")}
      </div>

      <button id="mm-retry" class="voice-btn" style="display:none; background:#ede9fe; color:#5b21b6; box-shadow:0 4px 0 #c4b5fd;">
        🔄 Play Again
      </button>
    `;

    container.querySelectorAll(".matrix-tile").forEach((tile) => {
      tile.addEventListener("click", () => handleTileTap(Number(tile.dataset.idx), tile));
    });

    document.getElementById("mm-retry").addEventListener("click", () => {
      level = 1;
      startRound();
    });
  }

  function flashTile(idx, className = "lit", duration = 420) {
    const grid = document.getElementById("matrix-grid");
    if (!grid) return;
    const tile = grid.children[idx];
    if (!tile) return;

    tile.classList.add(className);
    AudioFX.playTone(TILE_NOTES[idx], 0.2, "triangle", 0.22);
    setTimeout(() => tile.classList.remove(className), duration);
  }

  function startRound() {
    if (!document.getElementById("matrix-grid")) return;
    acceptingInput = false;
    playerStep = 0;

    document.getElementById("mm-level").textContent = level;
    document.getElementById("mm-best").textContent = bestLevel;
    document.getElementById("mm-retry").style.display = "none";
    document.getElementById("mm-status").textContent = "👀 Watch the pattern...";

    const patternLength = level + 2; // Level 1 = 3 tiles, Level 2 = 4 tiles, etc.
    sequence = Array.from({ length: patternLength }, () => Math.floor(Math.random() * 9));

    sequence.forEach((tileIdx, step) => {
      setTimeout(() => {
        if (cancelled || !document.getElementById("matrix-grid")) return;
        flashTile(tileIdx, "lit", 420);
      }, 650 * (step + 1));
    });

    setTimeout(() => {
      if (cancelled || !document.getElementById("matrix-grid")) return;
      acceptingInput = true;
      document.getElementById("mm-status").textContent = `👆 Your turn! Tap ${patternLength} tiles in order.`;
    }, 650 * (sequence.length + 1));
  }

  function handleTileTap(idx, tileEl) {
    if (!acceptingInput) return;

    const status = document.getElementById("mm-status");

    if (idx === sequence[playerStep]) {
      flashTile(idx, "good", 260);
      playerStep += 1;

      if (playerStep === sequence.length) {
        acceptingInput = false;
        AudioFX.playWin();
        onScore(3);
        level += 1;

        if (level > bestLevel) {
          bestLevel = level;
          localStorage.setItem("brainsprout_best_matrix", bestLevel);
        }

        status.textContent = "🎉 Pattern mastered! +3 ⭐ Next level...";
        setTimeout(startRound, 1100);
      }
    } else {
      acceptingInput = false;
      tileEl.classList.add("bad", "wiggle");
      AudioFX.playOops();
      status.textContent = `💥 Oops! You reached Level ${level}.`;
      document.getElementById("mm-retry").style.display = "inline-block";
      setTimeout(() => tileEl.classList.remove("bad", "wiggle"), 450);
    }
  }

  renderLayout();
  startRound();

  return () => {
    cancelled = true;
  };
}