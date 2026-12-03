import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export const DEFAULT_CAMERA_POS = new THREE.Vector3(14.5, 13.0, 21.5);
export const DEFAULT_CAMERA_TARGET = new THREE.Vector3(0.0, 1.8, 0.0);

export function createSceneContext(container) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0d131d);
  scene.fog = new THREE.FogExp2(0x0d131d, 0.0085);

  const width = container.clientWidth || window.innerWidth;
  const height = container.clientHeight || window.innerHeight;

  const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 160);
  camera.position.copy(DEFAULT_CAMERA_POS);
  camera.lookAt(DEFAULT_CAMERA_TARGET);

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: 'high-performance'
  });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  container.appendChild(renderer.domElement);

  // Subtle industrial studio environment map for PBR metal reflections
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
  scene.environment = envTarget.texture;
  scene.environmentIntensity = 0.52;
  roomEnv.dispose();
  pmremGenerator.dispose();

  const handleResize = () => {
    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  };
  window.addEventListener('resize', handleResize);

  return {
    scene,
    camera,
    renderer,
    dispose: () => {
      window.removeEventListener('resize', handleResize);
      envTarget.dispose();
      renderer.dispose();
    }
  };
}
