import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { DEFAULT_CAMERA_POS, DEFAULT_CAMERA_TARGET } from '../core/scene.js';

function findSelectableRoot(object) {
  let curr = object;
  while (curr) {
    if (curr.userData && curr.userData.selectable) {
      return curr;
    }
    curr = curr.parent;
  }
  return null;
}

export function createInteractionController({
  scene,
  camera,
  renderer,
  selectableRoots,
  onSelect
}) {
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.075;
  controls.target.copy(DEFAULT_CAMERA_TARGET);
  controls.minDistance = 4.5;
  controls.maxDistance = 45;
  controls.maxPolarAngle = Math.PI * 0.475; // Keep camera above concrete floor
  controls.minPolarAngle = 0.12;
  controls.update();

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  let selectedObject = null;
  const selectionBox = new THREE.BoxHelper(new THREE.Object3D(), 0x38bdf8);
  selectionBox.visible = false;
  scene.add(selectionBox);

  let resetting = false;
  let pointerDownPos = { x: 0, y: 0 };

  function updatePointer(event) {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  }

  function pickObject(event) {
    updatePointer(event);
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(selectableRoots, true);
    for (const hit of hits) {
      if (!hit.object.visible) continue;
      const root = findSelectableRoot(hit.object);
      if (root) return root;
    }
    return null;
  }

  const onPointerDown = (e) => {
    pointerDownPos = { x: e.clientX, y: e.clientY };
    // Cancel camera reset interpolation if user grabs camera manually
    resetting = false;
  };

  const onPointerUp = (e) => {
    const dist = Math.hypot(
      e.clientX - pointerDownPos.x,
      e.clientY - pointerDownPos.y
    );
    if (dist > 6) return; // Was an orbit/pan drag, not a click

    const root = pickObject(e);
    if (root) {
      selectedObject = root;
      selectionBox.setFromObject(root);
      selectionBox.visible = true;
      if (onSelect) onSelect(root.userData.selectable);
    } else {
      selectedObject = null;
      selectionBox.visible = false;
      if (onSelect) onSelect(null);
    }
  };

  const onPointerMove = (e) => {
    const root = pickObject(e);
    renderer.domElement.style.cursor = root ? 'pointer' : 'grab';
  };

  renderer.domElement.addEventListener('pointerdown', onPointerDown);
  renderer.domElement.addEventListener('pointerup', onPointerUp);
  renderer.domElement.addEventListener('pointermove', onPointerMove);

  return {
    controls,
    resetCamera() {
      resetting = true;
    },
    clearIfSelected(obj) {
      if (selectedObject === obj) {
        selectedObject = null;
        selectionBox.visible = false;
        if (onSelect) onSelect(null);
      }
    },
    replaceSelection(oldObj, newObj) {
      if (selectedObject === oldObj && newObj) {
        selectedObject = newObj;
        selectionBox.setFromObject(newObj);
        selectionBox.visible = true;
        if (onSelect) onSelect(newObj.userData.selectable);
      }
    },
    update(dt) {
      if (resetting) {
        const alpha = 1 - Math.exp(-dt * 5.5);
        camera.position.lerp(DEFAULT_CAMERA_POS, alpha);
        controls.target.lerp(DEFAULT_CAMERA_TARGET, alpha);
        if (
          camera.position.distanceTo(DEFAULT_CAMERA_POS) < 0.05 &&
          controls.target.distanceTo(DEFAULT_CAMERA_TARGET) < 0.05
        ) {
          camera.position.copy(DEFAULT_CAMERA_POS);
          controls.target.copy(DEFAULT_CAMERA_TARGET);
          resetting = false;
        }
      }

      if (selectedObject && selectionBox.visible) {
        selectionBox.update();
      }

      controls.update();
    },
    dispose() {
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      controls.dispose();
    }
  };
}
