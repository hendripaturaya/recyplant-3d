import './style.css';
import * as THREE from 'three';

import { createSceneContext } from './core/scene.js';
import { createLighting } from './core/lighting.js';
import { createMaterialLibrary } from './core/materials.js';

import { createFactoryEnvironment } from './environment/factory.js';
import { createFactoryUtilities } from './environment/utilities.js';

import { createConveyor } from './objects/conveyor.js';
import { createCrusherMachine } from './objects/crusher.js';
import { createSortingMachine } from './objects/sorter.js';
import { createCollectionContainers } from './objects/containers.js';
import { createControlPanel } from './objects/controlPanel.js';

import { createSimulationSystem } from './systems/simulation.js';
import { createInteractionController } from './interaction/controls.js';
import { createDashboard } from './ui/dashboard.js';

const viewportEl = document.getElementById('viewport');
const hudEl = document.getElementById('hud');

// 1. Core Scene, Camera, Renderer, Lighting & Materials
const { scene, camera, renderer } = createSceneContext(viewportEl);
createLighting(scene);
const materials = createMaterialLibrary();

// 2. Factory Environment & Industrial Utilities
const factoryGroup = createFactoryEnvironment(scene, materials);
const utilitiesGroup = createFactoryUtilities(scene, materials);

// 3. Conveyors & Core Machinery Line
const infeedConveyor = createConveyor({
  id: 'conveyor-infeed',
  name: 'Conveyor Utama (Infeed Hopper Line)',
  description:
    'Sabuk konveyor karet chevron heavy-duty dengan hopper penerima untuk mengalirkan sampah mentah menuju mesin pencacah.',
  length: 8.5,
  width: 1.25,
  beltY: 1.25,
  position: [-9.75, 0, 0],
  withHopper: true,
  withSideGuards: true,
  accentMat: materials.navyMachine,
  materials
});

const transferConveyor = createConveyor({
  id: 'conveyor-transfer',
  name: 'Conveyor Transfer (Post-Crusher)',
  description:
    'Mengalirkan hasil cacahan dari Crusher menuju terowongan sensor optik Mesin Pemilah.',
  length: 4.4,
  width: 1.2,
  beltY: 1.15,
  position: [0.0, 0, 0],
  withHopper: false,
  withSideGuards: true,
  accentMat: materials.navyMachine,
  materials
});

const outPlasticConveyor = createConveyor({
  id: 'conveyor-out-plastic',
  name: 'Conveyor Jalur Plastik',
  description: 'Jalur keluar terpisah menuju Kontainer Plastik (PET/HDPE).',
  length: 6.65,
  width: 1.04,
  beltY: 1.1,
  position: [7.675, 0, -3.6],
  withSideGuards: true,
  withTailStop: true,
  guardCutout: { side: 1, startDistFromTail: 0.96 },
  accentMat: materials.industrialBlue,
  materials
});

const outMetalConveyor = createConveyor({
  id: 'conveyor-out-metal',
  name: 'Conveyor Jalur Logam',
  description: 'Jalur lurus melewati separator magnetik menuju Kontainer Logam.',
  length: 4.4,
  width: 1.2,
  beltY: 1.1,
  position: [8.8, 0, 0.0],
  withSideGuards: true,
  accentMat: materials.safetyOrange,
  materials
});

const outPaperConveyor = createConveyor({
  id: 'conveyor-out-paper',
  name: 'Conveyor Jalur Kertas',
  description: 'Jalur keluar terpisah menuju Kontainer Kertas & Kardus.',
  length: 5.45,
  width: 1.04,
  beltY: 1.1,
  position: [8.275, 0, 3.6],
  withSideGuards: true,
  withTailStop: true,
  guardCutout: { side: -1, startDistFromTail: 0.96 },
  accentMat: materials.recycleGreen,
  materials
});

const conveyors = {
  infeed: infeedConveyor,
  transfer: transferConveyor,
  outPlastic: outPlasticConveyor,
  outMetal: outMetalConveyor,
  outPaper: outPaperConveyor
};

for (const conv of Object.values(conveyors)) {
  scene.add(conv.group);
}

const crusher = createCrusherMachine(materials);
scene.add(crusher.group);

const sorter = createSortingMachine(materials);
scene.add(sorter.group);

const containers = createCollectionContainers(scene, materials);
const controlPanel = createControlPanel(scene, materials);

// 4. Dashboard, Simulation & Interaction Wiring
let dashboard = null;
let interaction = null;

const simulation = createSimulationSystem({
  scene,
  materials,
  conveyors,
  crusher,
  sorter,
  containers,
  controlPanel,
  onStatsChange: (state) => {
    if (dashboard) dashboard.updateState(state);
  },
  onItemRemoved: (mesh) => {
    if (interaction) interaction.clearIfSelected(mesh);
  },
  onItemReplaced: (oldMesh, newMesh) => {
    if (interaction) interaction.replaceSelection(oldMesh, newMesh);
  }
});

// Selectable roots for Raycaster (machines, bins, waste, utilities, factory)
const selectableRoots = [
  infeedConveyor.group,
  transferConveyor.group,
  outPlasticConveyor.group,
  outMetalConveyor.group,
  outPaperConveyor.group,
  crusher.group,
  sorter.group,
  containers.group,
  controlPanel.group,
  simulation.wasteGroup,
  utilitiesGroup,
  factoryGroup
];

dashboard = createDashboard(hudEl, {
  onStart: () => simulation.start(),
  onPause: () => simulation.pause(),
  onResume: () => simulation.resume(),
  onReset: () => simulation.reset(),
  onToggleConveyor: () => simulation.toggleConveyor(),
  onToggleCrusher: () => simulation.toggleCrusher(),
  onToggleSorter: () => simulation.toggleSorter(),
  onAddWaste: (cat) => simulation.addWaste(cat),
  onResetCamera: () => interaction && interaction.resetCamera()
});

interaction = createInteractionController({
  scene,
  camera,
  renderer,
  selectableRoots,
  onSelect: (info) => dashboard.showSelectedObject(info)
});

// Sync initial dashboard state & seed initial items on the line
dashboard.updateState(simulation.getState());
simulation.addWaste('plastic');

// 5. Main Animation Loop with clamped deltaTime
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);

  simulation.update(dt);
  interaction.update(dt);

  renderer.render(scene, camera);
}

animate();
