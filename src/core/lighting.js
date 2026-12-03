import * as THREE from 'three';

export function createLighting(scene) {
  const lightGroup = new THREE.Group();
  lightGroup.name = 'IndustrialLighting';

  // Soft ambient fill
  const ambientLight = new THREE.AmbientLight(0xdbeafe, 0.42);
  lightGroup.add(ambientLight);

  // Sky / concrete floor bounce light
  const hemiLight = new THREE.HemisphereLight(0xe0f2fe, 0x1e242c, 0.65);
  hemiLight.position.set(0, 18, 0);
  lightGroup.add(hemiLight);

  // Main overhead high-bay directional key light casting crisp industrial shadows
  const keyLight = new THREE.DirectionalLight(0xfff7ed, 2.35);
  keyLight.position.set(12, 22, 14);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.width = 2048;
  keyLight.shadow.mapSize.height = 2048;
  keyLight.shadow.camera.near = 2;
  keyLight.shadow.camera.far = 65;
  keyLight.shadow.camera.left = -22;
  keyLight.shadow.camera.right = 22;
  keyLight.shadow.camera.top = 18;
  keyLight.shadow.camera.bottom = -18;
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.normalBias = 0.025;
  lightGroup.add(keyLight);

  // Cool steel-blue rim/fill directional light to define silhouettes
  const rimLight = new THREE.DirectionalLight(0x93c5fd, 0.9);
  rimLight.position.set(-16, 12, -14);
  lightGroup.add(rimLight);

  // Overhead high-bay industrial pool lights along production line
  const bayCoords = [
    [-9.5, 8.2, 0],
    [-3.5, 8.2, 0],
    [3.5, 8.2, 0],
    [10.5, 8.2, 0]
  ];
  const bayLights = [];
  for (const [x, y, z] of bayCoords) {
    const pLight = new THREE.PointLight(0xeef6ff, 18, 22, 1.6);
    pLight.position.set(x, y, z);
    lightGroup.add(pLight);
    bayLights.push(pLight);
  }

  // Focused amber accent inside Crusher & cyan accent at Optical Sorter
  const crusherAccent = new THREE.PointLight(0xf97316, 6, 8, 1.8);
  crusherAccent.position.set(-3.8, 3.2, 0.5);
  lightGroup.add(crusherAccent);

  const sorterAccent = new THREE.PointLight(0x38bdf8, 8, 9, 1.8);
  sorterAccent.position.set(3.4, 3.0, 0);
  lightGroup.add(sorterAccent);

  scene.add(lightGroup);

  return {
    lightGroup,
    keyLight,
    crusherAccent,
    sorterAccent,
    bayLights
  };
}
