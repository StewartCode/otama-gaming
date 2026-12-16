import Html from "./html";

export default class Header {
  constructor() {
    this.html = new Html();

    //cache
    this.instance = document.querySelector("#header");

    this.start();
  }

  start() {
    this.instance.innerHTML = `
      <nav class="nav" aria-label="Main">
        <a href="#games">Games</a>
        <a href="https://otama-studios.itch.io">itch.io</a>
      </nav>`;
  }
}
