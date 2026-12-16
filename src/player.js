import { embedUrl, thumbnail } from "./games";

// The size the games are embedded at. The frame is scaled to fit the window
// rather than resized, so every game keeps the layout it was built for.
const WIDTH = 980;
const HEIGHT = 688;
const MAX_SCALE = 1.5;

export default class Player {
  constructor() {
    this.dialog = document.querySelector("#player");
    this.title = this.dialog.querySelector(".player__title");
    this.stage = this.dialog.querySelector(".player__stage");
    this.frame = this.dialog.querySelector(".player__frame");

    this.frame.style.width = `${WIDTH}px`;
    this.frame.style.height = `${HEIGHT}px`;

    this.dialog
      .querySelector(".player__close")
      .addEventListener("click", () => this.dialog.close());
    this.dialog.addEventListener("close", () => this.unload());
    window.addEventListener("resize", () => this.fit());
  }

  open(game) {
    this.title.textContent = game.title;
    this.frame.style.backgroundImage = `url("${thumbnail(game)}")`;

    const iframe = document.createElement("iframe");
    iframe.title = game.title;
    iframe.allow = "autoplay; fullscreen; gamepad";
    iframe.src = embedUrl(game);
    iframe.addEventListener("load", () => {
      iframe.classList.add("is-loaded");
      // Hand the keyboard to the game straight away
      iframe.focus();
    });
    this.frame.replaceChildren(iframe);

    this.dialog.showModal();
    this.fit();
    this.announce(true);
  }

  unload() {
    // Removing the iframe is what stops the game and its sound
    this.frame.replaceChildren();
    this.announce(false);
  }

  fit() {
    if (!this.dialog.open) return;

    const scale = Math.min(
      this.stage.clientWidth / WIDTH,
      this.stage.clientHeight / HEIGHT,
      MAX_SCALE
    );
    this.frame.style.transform = `translate(-50%, -50%) scale(${scale})`;
  }

  // Lets the WebGL scene stop rendering while a game is using the GPU
  announce(open) {
    document.dispatchEvent(new CustomEvent("player:toggle", { detail: { open } }));
  }
}
