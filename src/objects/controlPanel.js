import * as THREE from 'three';
import { createHMIScreenTexture } from '../core/textures.js';

export function createControlPanel(scene, materials) {
  const group = new THREE.Group();
  group.name = 'MainControlPanel';
  group.position.set(-1.0, 0, 5.8);
  group.rotation.y = Math.PI; // Facing toward the production line (-Z) and front camera

  group.userData.selectable = {
    id: 'control-panel',
    name: 'Panel Kontrol Utama & HMI SCADA',
    category: 'Otomasi & Kelistrikan',
    description:
      'Kabinet kontrol PLC industri NEMA-12 lengkap dengan layar sentuh HMI SCADA, saklar isolasi utama, tombol darurat (E-Stop), dan menara lampu status operasional.',
    specs: {
      PLC: 'Industrial Siemens S7-1500 Class',
      Tegangan: '400V AC / 24V DC Control',
      Proteksi: 'IP54 Dust-Proof Enclosure'
    }
  };

  // Concrete plinth base
  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 0.16, 0.78),
    materials.darkSteel
  );
  plinth.position.y = 0.08;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  group.add(plinth);

  // Main NEMA steel enclosure
  const cabinet = new THREE.Mesh(
    new THREE.BoxGeometry(1.6, 1.95, 0.65),
    materials.structuralSteel
  );
  cabinet.position.y = 1.135;
  cabinet.castShadow = true;
  cabinet.receiveShadow = true;
  group.add(cabinet);

  // Angled HMI console shelf on back (facing camera +Z in world -> local -Z!)
  // Wait: cabinet is rotated Math.PI so local -Z faces +Z (toward the viewer!).
  // Let's place HMI screen on BOTH sides or specifically on local -Z so viewer sees the glowing HMI screen!
  const screenTex = createHMIScreenTexture();
  const screenMat = new THREE.MeshStandardMaterial({
    map: screenTex,
    emissive: 0x0ea5e9,
    emissiveMap: screenTex,
    emissiveIntensity: 0.75,
    roughness: 0.2
  });

  // Glowing HMI Touchscreen on front-facing side (local -Z -> world +Z)
  const hmiBezel = new THREE.Mesh(
    new THREE.BoxGeometry(0.78, 0.52, 0.06),
    materials.darkSteel
  );
  hmiBezel.position.set(-0.22, 1.56, -0.34);
  group.add(hmiBezel);

  const hmiScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.7, 0.44),
    screenMat
  );
  hmiScreen.rotation.y = Math.PI;
  hmiScreen.position.set(-0.22, 1.56, -0.372);
  group.add(hmiScreen);

  // Physical industrial pushbuttons & E-Stop
  const btnColors = [0x22c55e, 0x3b82f6, 0xf59e0b];
  btnColors.forEach((col, i) => {
    const btn = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.032, 0.04, 12),
      new THREE.MeshStandardMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: 0.6
      })
    );
    btn.rotation.x = Math.PI / 2;
    btn.position.set(0.35 + i * 0.12, 1.55, -0.34);
    group.add(btn);
  });

  // E-Stop Mushroom Button with yellow collar
  const eStopCollar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.075, 0.075, 0.02, 16),
    materials.safetyYellow
  );
  eStopCollar.rotation.x = Math.PI / 2;
  eStopCollar.position.set(0.47, 1.32, -0.335);
  group.add(eStopCollar);

  const eStopBtn = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.035, 0.06, 16),
    new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.3 })
  );
  eStopBtn.rotation.x = Math.PI / 2;
  eStopBtn.position.set(0.47, 1.32, -0.365);
  group.add(eStopBtn);

  // Cooling louver vents on side
  for (let v = 0; v < 5; v++) {
    const louver = new THREE.Mesh(
      new THREE.BoxGeometry(0.03, 0.04, 0.38),
      materials.darkSteel
    );
    louver.position.set(0.81, 0.7 + v * 0.1, 0);
    group.add(louver);
  }

  // Stack light pole on top of cabinet
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.025, 0.48, 8),
    materials.brushedSteel
  );
  pole.position.set(0.62, 2.35, 0);
  group.add(pole);

  const statusMat = new THREE.MeshStandardMaterial({
    color: 0x22c55e,
    emissive: 0x22c55e,
    emissiveIntensity: 1.8
  });
  const beacon = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.06, 0.16, 12),
    statusMat
  );
  beacon.position.set(0.62, 2.65, 0);
  group.add(beacon);

  scene.add(group);

  return {
    group,
    setSimulationState(state) {
      if (state === 'RUNNING') {
        statusMat.color.setHex(0x22c55e);
        statusMat.emissive.setHex(0x22c55e);
      } else if (state === 'PAUSED') {
        statusMat.color.setHex(0xf59e0b);
        statusMat.emissive.setHex(0xf59e0b);
      } else {
        statusMat.color.setHex(0xef4444);
        statusMat.emissive.setHex(0xef4444);
      }
    }
  };
}
