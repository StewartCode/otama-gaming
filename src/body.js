import Html from "./html";
import Player from "./player";
import { categories, games, thumbnail } from "./games";

// Elements marked `data-otama` are the spots Otama can hang in. The WebGL scene
// puts the character's head on whichever one is closest to the middle of the
// screen, sized to the element's width.
const tile = (game) => `
  <li class="shelf__item" data-category="${game.category}" style="view-transition-name: game-${game.slug}">
    <button class="tile" type="button" data-game="${game.slug}">
      <span class="tile__shot">
        <img src="${thumbnail(game)}" alt="" width="800" height="500" loading="lazy" decoding="async">
        <svg class="tile__play" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="24"/><path d="M19 14.5v19L34.5 24z"/></svg>
      </span>
      <span class="tile__row">
        <span class="tile__name">${game.title}</span>
        <span class="tile__tag">${categories.find(({ id }) => id === game.category).label}</span>
      </span>
    </button>
  </li>`;

const filter = ({ id, label }) => `
  <button class="filter" type="button" data-filter="${id}" aria-pressed="${id === "all"}">
    ${label} <span class="filter__count">${id === "all" ? games.length : games.filter((game) => game.category === id).length}</span>
  </button>`;

export default class Body {
  constructor() {
    this.html = new Html();

    this.start();
  }

  start() {
    document.querySelector("#app").innerHTML = `
      <section class="hero">
        <div class="hero__solo" data-otama></div>
        <h1 class="wordmark">
          <span class="visually-hidden">Otama Gaming</span>
          <span aria-hidden="true"><span class="wordmark__o"><span class="wordmark__letter">O</span><span class="wordmark__slot" data-otama></span></span>TAMA</span>
        </h1>
        <div class="hero__foot">
          <p class="hero__lead">Free online games I have made myself. Hopefully they are getting better with every release.</p>
          <a class="button" href="#games">Play a game</a>
        </div>
      </section>

      <section class="games" id="games" aria-labelledby="games-title">
        <div class="games__side">
          <div class="games__dock" data-otama></div>
          <h2 class="games__title" id="games-title">Pick a game</h2>
          <div class="games__filters" role="group" aria-label="Filter games">
            ${[{ id: "all", label: "All" }, ...categories].map(filter).join("")}
          </div>
          <p class="visually-hidden" id="games-status" role="status"></p>
        </div>
        <ul class="shelf">
          ${games.map(tile).join("")}
          <li class="shelf__note">I am slowly making new&nbsp;games.</li>
        </ul>
      </section>

      <dialog class="player" id="player" aria-labelledby="player-title">
        <div class="player__bar">
          <h2 class="player__title" id="player-title"></h2>
          <button class="player__close" type="button">Close</button>
        </div>
        <div class="player__stage"><div class="player__frame"></div></div>
      </dialog>
    `;

    this.section = document.querySelector("#games");
    this.shelf = document.querySelector(".shelf");
    this.items = [...this.shelf.querySelectorAll(".shelf__item")];
    this.filters = [...document.querySelectorAll(".filter")];
    this.status = document.querySelector("#games-status");
    this.player = new Player();

    this.arrange("all");

    this.shelf.addEventListener("click", (event) => {
      const slug = event.target.closest("[data-game]")?.dataset.game;
      if (slug) this.player.open(games.find((game) => game.slug === slug));
    });

    this.filters.forEach((button) =>
      button.addEventListener("click", () => this.filter(button.dataset.filter))
    );
  }

  filter(category) {
    const apply = () => {
      const count = this.arrange(category);
      this.status.textContent = `${count} ${count === 1 ? "game" : "games"}`;

      // Bring the top of the new list back if it has been scrolled past
      if (this.section.getBoundingClientRect().top < 0) {
        this.section.scrollIntoView({ behavior: "instant" });
      }
    };

    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (document.startViewTransition && !calm) {
      document.startViewTransition(apply);
    } else {
      apply();
    }
  }

  // Shows one category, makes its first game the big one, and stretches the
  // closing note over whatever is left of the last row.
  arrange(category) {
    this.filters.forEach((button) =>
      button.setAttribute("aria-pressed", button.dataset.filter === category)
    );

    const visible = this.items.filter((item) => {
      item.hidden = category !== "all" && item.dataset.category !== category;
      item.classList.remove("is-lead");
      return !item.hidden;
    });
    visible[0]?.classList.add("is-lead");

    const count = visible.length;
    this.shelf.classList.toggle("has-one", count === 1);
    this.shelf.style.setProperty("--fill-3", 3 - (count % 3));
    this.shelf.style.setProperty("--fill-2", 2 - ((count + 1) % 2));

    return count;
  }
}
