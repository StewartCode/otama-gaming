import Html from "./html";

export default class Footer {
  constructor() {
    this.html = new Html();

    //cache
    this.instance = document.querySelector("#footer");

    this.start();
  }

  start() {
    this.instance.innerHTML = `
      <div class="footer__text">
        <p class="footer__bye">Enjoy the games!</p>
        <p class="footer__info">Interested in putting some of these on your website? Find me on <a href="https://otama-studios.itch.io">itch.io</a>.</p>
      </div>
      <div class="footer__slot" data-otama></div>`;
  }
}
