import {
  Color,
  DirectionalLight,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  PerspectiveCamera,
  RingGeometry,
  Scene,
  WebGLRenderer,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

export function createSwitchScene(canvas: HTMLCanvasElement, onContextLost: () => void) {
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!context) throw new Error("WebGL 2 is unavailable");

  const renderer = new WebGLRenderer({ canvas, context });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  const scene = new Scene();
  const camera = new PerspectiveCamera(35, 1, 0.1, 30);
  camera.position.z = 7;

  const housing = new RoundedBoxGeometry(2.42, 2.42, 0.33, 4, 0.15);
  const glass = new RoundedBoxGeometry(2.46, 2.46, 0.16, 5, 0.075);
  const inlay = new RingGeometry(0.104, 0.148, 40);
  const ring = new RingGeometry(0.112, 0.14, 40);
  const shellMaterial = new MeshPhysicalMaterial({
    color: 0x506671,
    metalness: 0.32,
    roughness: 0.46,
  });
  const glassMaterial = new MeshPhysicalMaterial({
    color: 0xd9e6e9,
    metalness: 0.22,
    roughness: 0.26,
    clearcoat: 0.9,
    clearcoatRoughness: 0.2,
    emissive: 0x050809,
  });
  const inlayMaterial = new MeshBasicMaterial({ color: 0x5d757f });
  const ringMaterial = new MeshBasicMaterial();
  const darkRing = new Color(0x697f89);
  const lightColor = new Color();
  const product = new Group();
  product.rotation.set(0.14, -0.36, 0.025);
  scene.add(product);

  const shell = new Mesh(housing, shellMaterial);
  shell.position.z = -0.16;
  const face = new Mesh(glass, glassMaterial);
  product.add(shell, face);

  for (const x of [-0.66, 0, 0.66]) {
    for (const y of [-0.66, 0, 0.66]) {
      const groove = new Mesh(inlay, inlayMaterial);
      groove.position.set(x, y, 0.082);
      const touchRing = new Mesh(ring, ringMaterial);
      touchRing.position.set(x, y, 0.084);
      product.add(groove, touchRing);
    }
  }

  scene.add(new HemisphereLight(0xe4f7ff, 0x566776, 2.1));
  const keyLight = new DirectionalLight(0xf1fbff, 3.1);
  keyLight.position.set(-3, 5, 4);
  const rimLight = new DirectionalLight(0x97e9f4, 1.4);
  rimLight.position.set(4, -2, 1);
  scene.add(keyLight, rimLight);

  let frame = 0;
  let disposed = false;

  function render() {
    if (frame || disposed) return;
    frame = window.requestAnimationFrame(() => {
      frame = 0;
      renderer.render(scene, camera);
    });
  }

  function resize() {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    camera.aspect = width / height;
    camera.position.z = Math.max(6.7, 5.2 / camera.aspect);
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    render();
  }

  const sizeObserver = new ResizeObserver(resize);
  sizeObserver.observe(canvas);

  function contextLost(event: Event) {
    event.preventDefault();
    onContextLost();
  }
  canvas.addEventListener("webglcontextlost", contextLost);
  resize();

  return {
    setLight(color: string, strength: number) {
      lightColor.set(color);
      ringMaterial.color.copy(darkRing).lerp(lightColor, strength);
      glassMaterial.emissive.copy(lightColor);
      glassMaterial.emissiveIntensity = strength * 0.12;
      render();
    },
    rotate(horizontal: number, vertical = 0) {
      product.rotation.y = Math.min(1.05, Math.max(-1.05, product.rotation.y + horizontal));
      product.rotation.x = Math.min(0.58, Math.max(-0.58, product.rotation.x + vertical));
      render();
    },
    dispose() {
      disposed = true;
      window.cancelAnimationFrame(frame);
      sizeObserver.disconnect();
      canvas.removeEventListener("webglcontextlost", contextLost);
      housing.dispose();
      glass.dispose();
      inlay.dispose();
      ring.dispose();
      shellMaterial.dispose();
      glassMaterial.dispose();
      inlayMaterial.dispose();
      ringMaterial.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}

export type SwitchScene = ReturnType<typeof createSwitchScene>;
