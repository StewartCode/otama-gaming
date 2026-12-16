import * as THREE from "three";
import App from "./App";
import Helper from "./Helper";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import Eye from "./Eye";
import gsap from "gsap";

// The head as measured on the model, in the units of `this.body`
const HEAD_DIAMETER = 0.00245;
const HEAD_CENTER = new THREE.Vector3(0.00002, -0.00095, 0.0013);

// How far in front of the camera Otama hangs
const DISTANCE = 1;

const calm = window.matchMedia("(prefers-reduced-motion: reduce)");

export default class OtamaModel {
  constructor() {
    this.app = new App();
    this.helper = new Helper();

    // `group` is moved, sized and turned around the middle of the head,
    // `body` shifts the model so that its head sits on that point.
    this.group = new THREE.Group();
    this.group.name = "otamaModelGroup";
    this.group.visible = false;
    this.body = new THREE.Group();
    this.body.name = "otamaModelBody";
    this.body.position.copy(HEAD_CENTER).negate();
    this.group.add(this.body);
    this.app.scene.add(this.group);

    // Where Otama hangs, in screen pixels. Moving between two slots goes from
    // `origin` to the new slot as `travel` goes from 0 to 1.
    this.slots = [...document.querySelectorAll("[data-otama]")];
    this.slot = null;
    this.spot = { x: 0, y: 0, size: 0 };
    this.origin = { x: 0, y: 0, size: 0 };
    this.travel = 1;

    this.drop = 1; // 1 is out of sight above the screen, 0 is in place
    this.squeeze = 0;
    this.swing = 0;
    this.pointer = null;
    this.gaze = { x: 0, y: 0 };

    this.updateSpot();

    const loader = new GLTFLoader();
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath(
        "https://www.gstatic.com/draco/versioned/decoders/1.4.1/"
      );
    loader.setDRACOLoader(dracoLoader);


    loader.load("otamatone-compressed.glb", (gltf) => {
      this.model = gltf.scene.children[0].children[0];
      this.start();
      this.addEyes();
      this.animation();
    });
  }

  start() {
    // Round off the facets on the head but keep the edges of the neck and mouth
    this.geometry = toCreasedNormals(this.model.geometry, Math.PI * 0.22);

    this.material = new THREE.MeshPhongMaterial({
      color: new THREE.Color("#0099FF"),
      side: THREE.DoubleSide,
    });
    this.instance = new THREE.Mesh(this.geometry, this.material);
    this.instance.name = "otamaModelInstance";

    this.instance.scale.set(0.00015, 0.00015, 0.00015);
    this.instance.rotation.set(-Math.PI * 0.35, Math.PI * 0.0, -Math.PI * 0.5);
    this.instance.position.set(0.0015, -0.0015, 0);
    this.body.add(this.instance);
  }

  addEyes() {

    // add random blink action
    const randomBlinkTimeArray = [];

    for (let i = 0; i < 20; i++) {
        randomBlinkTimeArray.push(Math.random() * 3 + Math.random() * 3);
    }

    this.leftEye = new Eye(
      this.body,
      new THREE.Vector3(-0.00048, -0.0004, 0.0023),
      randomBlinkTimeArray
    );
    this.rightEye = new Eye(
      this.body,
      new THREE.Vector3(0.00048, -0.0004, 0.0023),
      randomBlinkTimeArray
    );
  }

  animation() {
    this.group.visible = true;

    // Drop in from above
    const land = () => {
      this.landed = true;
      this.slot?.classList.add("is-occupied");
    };
    if (calm.matches) {
      this.drop = 0;
      land();
    } else {
      gsap.to(this, { drop: 0, duration: 1.5, ease: "elastic.out(1, 0.6)" });
      gsap.delayedCall(0.15, land);
    }

    window.addEventListener("pointermove", (e) => {
      this.pointer = { x: e.clientX, y: e.clientY };
    });

    // Squeeze the cheeks
    this.slots.forEach((slot) =>
      slot.addEventListener("pointerdown", () => {
        gsap.killTweensOf(this, "squeeze");
        gsap
          .timeline()
          .to(this, { squeeze: 1, duration: 0.1, ease: "power2.out" })
          .to(this, { squeeze: 0, duration: 0.9, ease: "elastic.out(1, 0.35)" });
      })
    );
  }

  // Picks the slot closest to the middle of the screen. The current one gets a
  // head start, so Otama does not flicker between two that are equally close.
  closestSlot() {
    const { height } = this.app.sizes;
    let closest = null;
    let shortest = Infinity;

    this.slots.forEach((slot) => {
      const rect = slot.getBoundingClientRect();
      if (!rect.width) return;

      let distance = Math.abs(rect.top + rect.height / 2 - height * 0.45);
      if (slot === this.slot) distance -= height * 0.1;
      // Anywhere on screen beats anywhere off it
      if (rect.bottom < 0 || rect.top > height) distance += height * 10;

      if (distance < shortest) {
        shortest = distance;
        closest = { slot, rect };
      }
    });

    return closest;
  }

  updateSpot() {
    const closest = this.closestSlot();
    if (!closest) return;

    const { slot, rect } = closest;

    if (slot !== this.slot) {
      const isFirst = !this.slot;
      this.slot?.classList.remove("is-occupied");
      if (this.landed) slot.classList.add("is-occupied");
      this.slot = slot;

      gsap.killTweensOf(this, "travel");
      if (isFirst || calm.matches) {
        this.travel = 1;
      } else {
        Object.assign(this.origin, this.spot);
        this.travel = 0;
        gsap.to(this, { travel: 1, duration: 0.9, ease: "back.out(1.3)" });
      }
    }

    const { origin, spot, travel, helper } = this;
    spot.x = helper.lerp(origin.x, rect.left + rect.width / 2, travel);
    spot.y = helper.lerp(origin.y, rect.top + rect.height / 2, travel);
    spot.size = helper.lerp(origin.size, rect.width, travel);
  }

  place() {
    const { width, height } = this.app.sizes;
    const camera = this.app.camera.instance;
    const unitsPerPixel =
      (2 * DISTANCE * Math.tan((camera.fov * Math.PI) / 360)) / height;

    const { x, size } = this.spot;
    const y = this.spot.y - this.drop * (this.spot.y + size);

    this.group.position.set(
      (x - width / 2) * unitsPerPixel,
      (height / 2 - y) * unitsPerPixel,
      camera.position.z - DISTANCE
    );

    const scale = (size * unitsPerPixel) / HEAD_DIAMETER;
    this.group.scale.set(
      scale * (1 - this.squeeze * 0.16),
      scale * (1 + this.squeeze * 0.12),
      scale
    );
  }

  look(delta) {
    const { width, height } = this.app.sizes;
    const { clamp } = this.helper;

    // Look at the pointer, or straight ahead until there is one
    const x = this.pointer
      ? clamp(-1, 1, (this.pointer.x - this.spot.x) / (width * 0.5))
      : 0;
    const y = this.pointer
      ? clamp(-1, 1, (this.pointer.y - this.spot.y) / (height * 0.5))
      : 0;

    const ease = 1 - Math.exp(-10 * delta);
    this.gaze.x = this.helper.lerp(this.gaze.x, x, ease);
    this.gaze.y = this.helper.lerp(this.gaze.y, y, ease);

    if (!calm.matches) this.swing += delta;

    this.group.rotation.set(
      this.gaze.y * Math.PI * 0.05,
      this.gaze.x * Math.PI * 0.1,
      Math.sin(this.swing * 0.9) * 0.025
    );
    this.leftEye.look(this.gaze.x, this.gaze.y);
    this.rightEye.look(this.gaze.x, this.gaze.y);
  }

  update(delta) {
    this.updateSpot();

    if (this.group.visible) {
      this.place();
      this.look(delta);
    }
  }
}
