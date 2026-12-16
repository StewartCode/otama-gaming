import * as THREE from "three";
import App from "./App";
import fragmentShader from "../shaders/background/fragment.glsl";
import vertexShader from "../shaders/background/vertex.glsl";
import OtamaModel from "./OtamaModel";

const calm = window.matchMedia("(prefers-reduced-motion: reduce)");

export default class World {
  constructor() {
    this.app = new App();

    this.start();
    this.otomaModel();
  }

  start() {
    this.geometry = new THREE.PlaneGeometry(2, 2);

    this.material = new THREE.ShaderMaterial({
      fragmentShader,
      vertexShader,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        time: {
          value: 0,
        },
        aspect: {
          value: this.app.sizes.width / this.app.sizes.height,
        },
        center: {
          value: new THREE.Vector2(0.5, 0.5),
        },
      },
    });
    this.instance = new THREE.Mesh(this.geometry, this.material);
    this.instance.frustumCulled = false;
    this.instance.renderOrder = -1;

    this.app.scene.add(this.instance);
  }

  otomaModel()
  {
    this.otamaModel = new OtamaModel();
  }

  resize() {
    this.material.uniforms.aspect.value =
      this.app.sizes.width / this.app.sizes.height;
  }

  update() {
    // Capped so nothing jumps after the tab or the scene has been paused
    const delta = Math.min(this.app.time.delta, 50) / 1000;

    this.otamaModel.update(delta);

    if (!calm.matches) {
      this.material.uniforms.time.value += delta * 0.9;
    }

    // The rings come from wherever Otama is hanging
    const { x, y } = this.otamaModel.spot;
    this.material.uniforms.center.value.set(
      x / this.app.sizes.width,
      1 - y / this.app.sizes.height
    );
  }
}
