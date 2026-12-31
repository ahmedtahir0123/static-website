const pokemon = [
  { id: 25, name: "Pikachu", type: "electric", hp: 70, move: "Thunderbolt", power: "90", subtitle: "Mouse Pokémon", note: "A little spark with a whole lot of heart.", color: "#f1c95d" },
  { id: 6, name: "Charizard", type: "fire", hp: 120, move: "Inferno Wing", power: "100", subtitle: "Flame Pokémon", note: "A legendary flame that never burns out.", color: "#e88450" },
  { id: 9, name: "Blastoise", type: "water", hp: 110, move: "Hydro Pump", power: "90", subtitle: "Shellfish Pokémon", note: "Steady, strong, and always there for its friends.", color: "#73b8d7" },
  { id: 3, name: "Venusaur", type: "grass", hp: 110, move: "Solar Bloom", power: "80", subtitle: "Seed Pokémon", note: "A little sunshine goes a long way.", color: "#80bb79" },
  { id: 133, name: "Eevee", type: "normal", hp: 60, move: "Curious Dash", power: "40", subtitle: "Evolution Pokémon", note: "Every new beginning starts with a little curiosity.", color: "#c89c69" },
  { id: 150, name: "Mewtwo", type: "psychic", hp: 130, move: "Psystrike", power: "100", subtitle: "Genetic Pokémon", note: "A quiet mind, with a universe inside.", color: "#b28acb" },
  { id: 143, name: "Snorlax", type: "normal", hp: 150, move: "Dream Eater", power: "80", subtitle: "Sleeping Pokémon", note: "The best adventures can wait until after a nap.", color: "#8da9c5" },
  { id: 149, name: "Dragonite", type: "dragon", hp: 120, move: "Dragon Dance", power: "90", subtitle: "Dragon Pokémon", note: "Big wings, gentle heart.", color: "#d7a860" },
  { id: 94, name: "Gengar", type: "ghost", hp: 90, move: "Shadow Ball", power: "80", subtitle: "Shadow Pokémon", note: "There is always room for one more laugh in the dark.", color: "#a481c1" },
  { id: 131, name: "Lapras", type: "water", hp: 100, move: "Aurora Wave", power: "70", subtitle: "Transport Pokémon", note: "A gentle journey across a moonlit sea.", color: "#70b9c9" },
  { id: 151, name: "Mew", type: "psychic", hp: 60, move: "Prismatic Wish", power: "60", subtitle: "New Species Pokémon", note: "A tiny bit of wonder, wherever it goes.", color: "#e79dae" },
  { id: 149, name: "Dragonite", type: "dragon", hp: 120, move: "Starlight Flight", power: "90", subtitle: "Dragon Pokémon", note: "The night sky has never felt so close.", color: "#d7a860", variant: "Starlight" },
];

const grid = document.querySelector("#card-grid");
const searchInput = document.querySelector("#card-search");
const sortSelect = document.querySelector("#card-sort");
const emptyState = document.querySelector("#empty-state");
const visibleCount = document.querySelector("#visible-count");
const dialog = document.querySelector("#detail-dialog");
const dialogContent = document.querySelector("#dialog-content");
const favoriteIds = new Set();
let activeFilter = "all";
let searchTerm = "";

const imageUrl = (id) =>
  `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;

function cardTemplate(card, index) {
  const label = card.variant ? `${card.name} · ${card.variant}` : card.name;
  const favorite = favoriteIds.has(card.id + (card.variant || ""));
  return `
    <article class="pokemon-card" style="--type-color:${card.color};animation-delay:${Math.min(index * 45, 360)}ms" data-id="${card.id}" data-key="${card.id + (card.variant || "")}" tabindex="0" role="button" aria-label="View ${label} card details">
      <div class="card-face">
        <div class="card-top">
          <span class="card-number">NO. ${String(card.id).padStart(3, "0")}</span>
          <span class="type-pill"><span class="type-dot"></span>${card.type}</span>
        </div>
        <button class="favorite-button${favorite ? " is-favorite" : ""}" type="button" aria-label="${favorite ? "Remove from" : "Add to"} favorites" aria-pressed="${favorite}">${favorite ? "♥" : "♡"}</button>
        <div class="pokemon-art"><img src="${imageUrl(card.id)}" alt="${label}" loading="lazy" /></div>
        <div class="card-info">
          <div><h3 class="card-name">${label}</h3><div class="card-subtitle">${card.subtitle}</div></div>
          <span class="card-hp">HP<strong>${card.hp}</strong></span>
        </div>
        <div class="card-divider"></div>
        <div class="card-move"><span class="move-name">${card.move}</span><span class="move-power">${card.power}</span></div>
        <p class="card-flavor">${card.note}</p>
      </div>
    </article>`;
}

function renderCards() {
  const query = searchTerm.trim().toLowerCase();
  let visibleCards = pokemon.filter((card) => {
    const key = card.id + (card.variant || "");
    const matchesType = activeFilter === "all" || activeFilter === "favorites" || card.type === activeFilter;
    const matchesFavorite = activeFilter !== "favorites" || favoriteIds.has(key);
    const matchesSearch = `${card.name} ${card.type} ${card.subtitle}`.toLowerCase().includes(query);
    return matchesType && matchesFavorite && matchesSearch;
  });

  if (sortSelect.value === "name") visibleCards.sort((a, b) => a.name.localeCompare(b.name));
  if (sortSelect.value === "hp") visibleCards.sort((a, b) => b.hp - a.hp);
  if (sortSelect.value === "number") visibleCards.sort((a, b) => a.id - b.id || (a.variant ? 1 : -1));

  grid.innerHTML = visibleCards.map(cardTemplate).join("");
  visibleCount.textContent = visibleCards.length;
  emptyState.hidden = visibleCards.length > 0;
  grid.hidden = visibleCards.length === 0;
}

function toggleFavorite(card, button) {
  const key = card.id + (card.variant || "");
  const isFavorite = favoriteIds.has(key);
  if (isFavorite) favoriteIds.delete(key);
  else favoriteIds.add(key);
  button.classList.toggle("is-favorite", !isFavorite);
  button.textContent = isFavorite ? "♡" : "♥";
  button.setAttribute("aria-pressed", String(!isFavorite));
  button.setAttribute("aria-label", `${isFavorite ? "Add to" : "Remove from"} favorites`);
  if (activeFilter === "favorites") renderCards();
}

function openDetails(card) {
  dialogContent.innerHTML = `
    <div class="dialog-art" style="--type-color:${card.color}"><img src="${imageUrl(card.id)}" alt="${card.name}" /></div>
    <div class="dialog-copy">
      <div class="eyebrow"><span></span> No. ${String(card.id).padStart(3, "0")} · ${card.type}</div>
      <h3 id="dialog-name">${card.name}${card.variant ? ` <span class="gold-dot">${card.variant}</span>` : ""}</h3>
      <p>${card.note} A gilded favorite from our little collection.</p>
      <div class="dialog-stats"><span>HIT POINTS<strong>${card.hp} HP</strong></span><span>SIGNATURE MOVE<strong>${card.move}</strong></span></div>
    </div>`;
  dialog.showModal();
}

grid.addEventListener("pointermove", (event) => {
  const cardElement = event.target.closest(".pokemon-card");
  if (!cardElement) return;
  const rect = cardElement.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width;
  const y = (event.clientY - rect.top) / rect.height;
  cardElement.style.setProperty("--pointer-x", `${x * 100}%`);
  cardElement.style.setProperty("--pointer-y", `${y * 100}%`);
  cardElement.style.setProperty("--tilt-x", `${(x - 0.5) * 7}deg`);
  cardElement.style.setProperty("--tilt-y", `${(0.5 - y) * 7}deg`);
});

grid.addEventListener("pointerout", (event) => {
  const card = event.target.closest(".pokemon-card");
  if (card && !card.contains(event.relatedTarget)) {
    card.style.setProperty("--tilt-x", "0deg");
    card.style.setProperty("--tilt-y", "0deg");
  }
});

grid.addEventListener("click", (event) => {
  const cardElement = event.target.closest(".pokemon-card");
  if (!cardElement) return;
  const card = pokemon.find((item) => String(item.id) === cardElement.dataset.id && item.id + (item.variant || "") === cardElement.dataset.key);
  if (!card) return;
  if (event.target.closest(".favorite-button")) toggleFavorite(card, event.target.closest(".favorite-button"));
  else openDetails(card);
});

grid.addEventListener("keydown", (event) => {
  if ((event.key === "Enter" || event.key === " ") && event.target.classList.contains("pokemon-card")) {
    event.preventDefault();
    const card = pokemon.find((item) => item.id + (item.variant || "") === event.target.dataset.key);
    if (card) openDetails(card);
  }
});

document.querySelectorAll(".filter-chip").forEach((button) => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    document.querySelector(".filter-chip.active")?.classList.remove("active");
    button.classList.add("active");
    renderCards();
  });
});

searchInput.addEventListener("input", () => {
  searchTerm = searchInput.value;
  renderCards();
});
sortSelect.addEventListener("change", renderCards);
document.querySelector("#reset-filters").addEventListener("click", () => {
  activeFilter = "all";
  searchTerm = "";
  searchInput.value = "";
  document.querySelector(".filter-chip.active")?.classList.remove("active");
  document.querySelector('[data-filter="all"]').classList.add("active");
  renderCards();
});
document.querySelector(".dialog-close").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});

renderCards();
