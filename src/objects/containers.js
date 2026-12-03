import * as THREE from 'three';
import { createBinLabelTexture } from '../core/textures.js';

function createSingleBin({
  id,
  name,
  categoryKey,
  labelTitle,
  code,
  accentHex,
  accentMat,
  pileColor,
  position,
  materials
}) {
  const group = new THREE.Group();
  group.name = id;
  group.position.set(...position);

  group.userData.selectable = {
    id,
    name,
    category: 'Kontainer Penampungan',
    description: `Bak penampungan baja heavy-duty kapasitas 4 m³ untuk material hasil sortir kategori ${labelTitle}. Dilengkapi kantong forklift, kait angkat crane, dan indikator kapasitas.`,
    specs: {
      Kapasitas: '4.0 m³ / 1.500 kg',
      MaterialBak: 'Plat Baja 5 mm + Rib Penguat',
      KodeMaterial: code
    }
  };

  const w = 2.2;
  const h = 0.78;
  const d = 1.9;
  const wallT = 0.08;

  // Base skid & forklift pockets (total bin rim height = 0.12 + 0.78 = 0.90m, below beltY 1.10m)
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.12, 0.12, d + 0.12),
    materials.darkSteel
  );
  base.position.y = 0.06;
  base.castShadow = true;
  base.receiveShadow = true;
  group.add(base);

  // 4 hollow walls (open top)
  const sideFBGeo = new THREE.BoxGeometry(w, h, wallT);
  for (const zSide of [-d / 2 + wallT / 2, d / 2 - wallT / 2]) {
    const wall = new THREE.Mesh(sideFBGeo, accentMat);
    wall.position.set(0, 0.12 + h / 2, zSide);
    wall.castShadow = true;
    wall.receiveShadow = true;
    group.add(wall);
  }

  const sideLRGeo = new THREE.BoxGeometry(wallT, h, d - wallT * 2);
  for (const xSide of [-w / 2 + wallT / 2, w / 2 - wallT / 2]) {
    const wall = new THREE.Mesh(sideLRGeo, accentMat);
    wall.position.set(xSide, 0.12 + h / 2, 0);
    wall.castShadow = true;
    wall.receiveShadow = true;
    group.add(wall);
  }

  // Bottom floor inside bin
  const innerFloor = new THREE.Mesh(
    new THREE.BoxGeometry(w - wallT * 2, 0.06, d - wallT * 2),
    materials.darkSteel
  );
  innerFloor.position.y = 0.15;
  group.add(innerFloor);

  // External vertical steel reinforcement ribs
  const ribGeo = new THREE.BoxGeometry(0.09, h, 0.07);
  for (const rx of [-0.7, 0, 0.7]) {
    for (const rz of [-d / 2 - 0.02, d / 2 + 0.02]) {
      const rib = new THREE.Mesh(ribGeo, materials.darkSteel);
      rib.position.set(rx, 0.12 + h / 2, rz);
      rib.castShadow = true;
      group.add(rib);
    }
  }

  // Top steel perimeter collar
  for (const zRim of [-d / 2, d / 2]) {
    const rim = new THREE.Mesh(
      new THREE.BoxGeometry(w + 0.12, 0.08, 0.12),
      materials.darkSteel
    );
    rim.position.set(0, 0.12 + h, zRim);
    group.add(rim);
  }
  for (const xRim of [-w / 2, w / 2]) {
    const rim = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.08, d + 0.12),
      materials.darkSteel
    );
    rim.position.set(xRim, 0.12 + h, 0);
    group.add(rim);
  }

  // Corner crane lifting lugs
  for (const [lx, lz] of [
    [-w / 2, -d / 2],
    [w / 2, -d / 2],
    [-w / 2, d / 2],
    [w / 2, d / 2]
  ]) {
    const lug = new THREE.Mesh(
      new THREE.TorusGeometry(0.065, 0.02, 8, 12),
      materials.safetyYellow
    );
    lug.position.set(lx, 0.12 + h + 0.075, lz);
    group.add(lug);
  }

  // Label nameplate on front (+Z)
  const labelTex = createBinLabelTexture(labelTitle, code, accentHex);
  const labelMat = new THREE.MeshStandardMaterial({
    map: labelTex,
    roughness: 0.38,
    metalness: 0.12
  });
  const frontLabel = new THREE.Mesh(new THREE.PlaneGeometry(1.32, 0.56), labelMat);
  frontLabel.position.set(0, 0.52, d / 2 + 0.062);
  group.add(frontLabel);

  // Dynamic fill level pile inside the bin (scales on Y as items arrive)
  const pileMat = new THREE.MeshStandardMaterial({
    color: pileColor,
    roughness: 0.72,
    metalness: categoryKey === 'metal' ? 0.78 : 0.1
  });
  const pileGeo = new THREE.BoxGeometry(w - 0.24, 0.66, d - 0.24);
  pileGeo.translate(0, 0.33, 0);
  const pile = new THREE.Mesh(pileGeo, pileMat);
  pile.position.set(0, 0.18, 0);
  pile.scale.y = 0.06;
  pile.receiveShadow = true;
  group.add(pile);

  let count = 0;
  let pulseTimer = 0;

  return {
    group,
    categoryKey,
    addItem() {
      count += 1;
      const targetFill = Math.min(1.0, 0.08 + count * 0.055);
      pile.scale.y = targetFill;
      pulseTimer = 0.3;
    },
    reset() {
      count = 0;
      pile.scale.y = 0.06;
      pulseTimer = 0;
      group.scale.set(1, 1, 1);
    },
    update(dt) {
      if (pulseTimer > 0) {
        pulseTimer = Math.max(0, pulseTimer - dt);
        const s = 1 + Math.sin((pulseTimer / 0.3) * Math.PI) * 0.035;
        group.scale.set(s, 1 / Math.sqrt(s), s);
      } else {
        group.scale.set(1, 1, 1);
      }
    }
  };
}

export function createCollectionContainers(scene, materials) {
  const binsGroup = new THREE.Group();
  binsGroup.name = 'CollectionContainers';

  const plasticBin = createSingleBin({
    id: 'bin-plastic',
    name: 'Kontainer Penampungan Plastik',
    categoryKey: 'plastic',
    labelTitle: 'PLASTIK',
    code: 'BIN-01 // PET-HDPE',
    accentHex: '#3b82f6',
    accentMat: materials.industrialBlue,
    pileColor: 0x38bdf8,
    position: [12.25, 0, -3.6],
    materials
  });

  const metalBin = createSingleBin({
    id: 'bin-metal',
    name: 'Kontainer Penampungan Logam',
    categoryKey: 'metal',
    labelTitle: 'LOGAM',
    code: 'BIN-02 // FE-AL',
    accentHex: '#f59e0b',
    accentMat: materials.safetyOrange,
    pileColor: 0x94a3b8,
    position: [12.25, 0, 0.0],
    materials
  });

  const paperBin = createSingleBin({
    id: 'bin-paper',
    name: 'Kontainer Penampungan Kertas',
    categoryKey: 'paper',
    labelTitle: 'KERTAS',
    code: 'BIN-03 // OCC-PAPER',
    accentHex: '#22c55e',
    accentMat: materials.recycleGreen,
    pileColor: 0xc29868,
    position: [12.25, 0, 3.6],
    materials
  });

  binsGroup.add(plasticBin.group, metalBin.group, paperBin.group);
  scene.add(binsGroup);

  return {
    group: binsGroup,
    bins: {
      plastic: plasticBin,
      metal: metalBin,
      paper: paperBin
    },
    resetAll() {
      plasticBin.reset();
      metalBin.reset();
      paperBin.reset();
    },
    update(dt) {
      plasticBin.update(dt);
      metalBin.update(dt);
      paperBin.update(dt);
    }
  };
}
