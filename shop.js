const AVATAR_SHOP = [
  { emoji: "🌱", name: "Sprout", cost: 0 },
  { emoji: "🦖", name: "Dino", cost: 5 },
  { emoji: "🦄", name: "Unicorn", cost: 10 },
  { emoji: "🚀", name: "Rocket", cost: 15 },
  { emoji: "🤖", name: "Robot", cost: 20 },
  { emoji: "👑", name: "Royal", cost: 30 }
];

let unlockedAvatars = JSON.parse(localStorage.getItem("brainsprout_unlocked") || '["🌱"]');
let currentAvatar = localStorage.getItem("brainsprout_avatar") || "🌱";

const playerAvatarEl = document.getElementById("player-avatar");
const shopBtn = document.getElementById("shop-btn");
const shopModal = document.getElementById("shop-modal");
const shopGrid = document.getElementById("shop-grid");
const shopMsg = document.getElementById("shop-msg");
const shopCloseBtn = document.getElementById("shop-close");

function applyAvatar() {
  if (playerAvatarEl) playerAvatarEl.textContent = currentAvatar;
}

function renderShop() {
  shopMsg.textContent = `Your Stars: ⭐ ${totalStars}`;
  shopGrid.innerHTML = AVATAR_SHOP.map((item) => {
    const isUnlocked = unlockedAvatars.includes(item.emoji);
    const isEquipped = currentAvatar === item.emoji;

    let label = `⭐ ${item.cost}`;
    let extraClass = "";
    if (isEquipped) {
      label = "Equipped";
      extraClass = "equipped";
    } else if (isUnlocked) {
      label = "Use";
      extraClass = "unlocked";
    }

    return `
      <button class="shop-item ${extraClass}" data-emoji="${item.emoji}">
        <span class="shop-emoji">${item.emoji}</span>
        <span class="shop-name">${item.name}</span>
        <span class="shop-tag">${label}</span>
      </button>
    `;
  }).join("");

  shopGrid.querySelectorAll(".shop-item").forEach((btn) => {
    btn.addEventListener("click", () => {
      const emoji = btn.dataset.emoji;
      const item = AVATAR_SHOP.find((a) => a.emoji === emoji);
      if (!item) return;

      if (unlockedAvatars.includes(emoji)) {
        currentAvatar = emoji;
        localStorage.setItem("brainsprout_avatar", currentAvatar);
        applyAvatar();
        AudioFX.playWin();
        renderShop();
        shopMsg.textContent = `${item.name} equipped! 🎉`;
      } else if (totalStars >= item.cost) {
        totalStars -= item.cost;
        totalStarsEl.textContent = totalStars;
        localStorage.setItem("brainsprout_stars", totalStars);

        unlockedAvatars.push(emoji);
        currentAvatar = emoji;
        localStorage.setItem("brainsprout_unlocked", JSON.stringify(unlockedAvatars));
        localStorage.setItem("brainsprout_avatar", currentAvatar);

        applyAvatar();
        AudioFX.playWin();
        renderShop();
        shopMsg.textContent = `Unlocked ${item.name}! 🎉`;
      } else {
        AudioFX.playOops();
        shopMsg.textContent = `Need ${item.cost - totalStars} more ⭐ to unlock ${item.name}!`;
      }
    });
  });
}

shopBtn.addEventListener("click", () => {
  renderShop();
  shopModal.classList.remove("hidden");
});

shopCloseBtn.addEventListener("click", () => {
  shopModal.classList.add("hidden");
});

applyAvatar();