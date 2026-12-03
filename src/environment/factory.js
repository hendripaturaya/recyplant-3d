import * as THREE from 'three';

function addHexBolts(parent, positions, mat, radius = 0.04, height = 0.04) {
  const geo = new THREE.CylinderGeometry(radius, radius, height, 6);
  for (const [x, y, z] of positions) {
    const bolt = new THREE.Mesh(geo, mat);
    bolt.position.set(x, y, z);
    parent.add(bolt);
  }
}

function createIBeamColumn(height, materials) {
  const group = new THREE.Group();
  const webGeo = new THREE.BoxGeometry(0.1, height, 0.34);
  const flangeGeo = new THREE.BoxGeometry(0.32, height, 0.06);

  const web = new THREE.Mesh(webGeo, materials.structuralSteel);
  web.position.y = height / 2;
  web.castShadow = true;
  web.receiveShadow = true;
  group.add(web);

  for (const zOff of [-0.17, 0.17]) {
    const flange = new THREE.Mesh(flangeGeo, materials.structuralSteel);
    flange.position.set(0, height / 2, zOff);
    flange.castShadow = true;
    flange.receiveShadow = true;
    group.add(flange);
  }

  // Base plate & anchor bolts
  const basePlate = new THREE.Mesh(
    new THREE.BoxGeometry(0.58, 0.06, 0.62),
    materials.darkSteel
  );
  basePlate.position.y = 0.03;
  basePlate.receiveShadow = true;
  group.add(basePlate);

  addHexBolts(
    group,
    [
      [-0.21, 0.075, -0.22],
      [0.21, 0.075, -0.22],
      [-0.21, 0.075, 0.22],
      [0.21, 0.075, 0.22]
    ],
    materials.brushedSteel,
    0.032,
    0.045
  );

  // Lower yellow safety collar
  const collar = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 1.1, 0.42),
    materials.safetyYellow
  );
  collar.position.y = 0.61;
  group.add(collar);

  return group;
}

function createRoofTruss(spanZ, materials) {
  const truss = new THREE.Group();
  const baseY = 9.4;
  const peakY = 11.4;
  const half = spanZ / 2;

  // Bottom horizontal chord
  const bottomChord = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.16, spanZ),
    materials.structuralSteel
  );
  bottomChord.position.y = baseY;
  truss.add(bottomChord);

  // Two pitched top chords
  const slopeLen = Math.hypot(half, peakY - baseY);
  const angle = Math.atan2(peakY - baseY, half);

  const leftSlope = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.18, slopeLen),
    materials.structuralSteel
  );
  leftSlope.position.set(0, (baseY + peakY) / 2, -half / 2);
  leftSlope.rotation.x = -angle;
  truss.add(leftSlope);

  const rightSlope = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.18, slopeLen),
    materials.structuralSteel
  );
  rightSlope.position.set(0, (baseY + peakY) / 2, half / 2);
  rightSlope.rotation.x = angle;
  truss.add(rightSlope);

  // Web struts
  const strutGeo = new THREE.BoxGeometry(0.1, 1, 0.1);
  const segments = 6;
  for (let i = 1; i < segments; i++) {
    const z = -half + (spanZ / segments) * i;
    const topY = peakY - (Math.abs(z) / half) * (peakY - baseY);
    const h = topY - baseY;
    const vStrut = new THREE.Mesh(strutGeo, materials.structuralSteel);
    vStrut.scale.y = h;
    vStrut.position.set(0, baseY + h / 2, z);
    truss.add(vStrut);
  }

  return truss;
}

function createHighBayLamp(materials) {
  const lamp = new THREE.Group();

  // Suspension rod
  const rod = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.025, 1.0, 8),
    materials.darkSteel
  );
  rod.position.y = 0.5;
  lamp.add(rod);

  // Finned heatsink housing
  const housing = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.3, 0.24, 12),
    materials.darkSteel
  );
  housing.position.y = -0.02;
  lamp.add(housing);

  // Aluminum reflector hood
  const hood = new THREE.Mesh(
    new THREE.CylinderGeometry(0.3, 0.52, 0.2, 16, 1, true),
    materials.brushedSteel
  );
  hood.material = materials.brushedSteel.clone();
  hood.material.side = THREE.DoubleSide;
  hood.position.y = -0.2;
  lamp.add(hood);

  // Glowing LED array disc
  const emitter = new THREE.Mesh(
    new THREE.CylinderGeometry(0.36, 0.36, 0.04, 16),
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xdbeafe,
      emissiveIntensity: 2.2,
      roughness: 0.2
    })
  );
  emitter.position.y = -0.22;
  lamp.add(emitter);

  return lamp;
}

function createFloorMarkings(group) {
  const lineMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    roughness: 0.65,
    metalness: 0.05
  });
  const greenZoneMat = new THREE.MeshStandardMaterial({
    color: 0x166534,
    roughness: 0.78,
    metalness: 0.04
  });

  const addStrip = (x, z, w, d, mat = lineMat) => {
    const strip = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
    strip.rotation.x = -Math.PI / 2;
    strip.position.set(x, 0.012, z);
    strip.receiveShadow = true;
    group.add(strip);
  };

  // Main production zone perimeter rectangle
  addStrip(-0.5, -6.2, 29.0, 0.14);
  addStrip(-0.5, 6.2, 29.0, 0.14);
  addStrip(-15.0, 0, 0.14, 12.54);
  addStrip(14.0, 0, 0.14, 12.54);

  // Pedestrian walkway along front (z = 7.4..9.0)
  addStrip(-0.5, 7.2, 29.0, 0.12);
  addStrip(-0.5, 9.2, 29.0, 0.12);
  const walkway = new THREE.Mesh(new THREE.PlaneGeometry(29.0, 1.88), greenZoneMat);
  walkway.rotation.x = -Math.PI / 2;
  walkway.position.set(-0.5, 0.008, 8.2);
  walkway.receiveShadow = true;
  group.add(walkway);

  // Crusher & Sorter hazard floor outline
  addStrip(-3.85, -2.0, 3.8, 0.1);
  addStrip(-3.85, 2.0, 3.8, 0.1);
  addStrip(4.2, -2.2, 4.8, 0.1);
  addStrip(4.2, 2.2, 4.8, 0.1);

  // Bin bays floor markers
  for (const z of [-3.6, 0, 3.6]) {
    addStrip(12.0, z - 1.35, 3.2, 0.09);
    addStrip(12.0, z + 1.35, 3.2, 0.09);
  }
}

function createMezzanineCatwalk(materials) {
  const catwalk = new THREE.Group();
  catwalk.name = 'InspectionMezzanine';
  const deckY = 3.8;
  const deckZ = -8.9;
  const length = 18.0;
  const width = 2.4;

  // Steel deck plate
  const deck = new THREE.Mesh(
    new THREE.BoxGeometry(length, 0.14, width),
    materials.darkSteel
  );
  deck.position.set(-1.0, deckY, deckZ);
  deck.castShadow = true;
  deck.receiveShadow = true;
  catwalk.add(deck);

  // Support legs
  const legGeo = new THREE.BoxGeometry(0.16, deckY, 0.16);
  for (const x of [-9.5, -3.5, 2.5, 7.5]) {
    for (const zOff of [-1.0, 1.0]) {
      const leg = new THREE.Mesh(legGeo, materials.structuralSteel);
      leg.position.set(x, deckY / 2, deckZ + zOff);
      leg.castShadow = true;
      catwalk.add(leg);
    }
  }

  // Front safety yellow handrails
  const railZ = deckZ + width / 2 - 0.06;
  for (const yOff of [0.55, 1.05]) {
    const rail = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.03, length, 8),
      materials.safetyYellow
    );
    rail.rotation.z = Math.PI / 2;
    rail.position.set(-1.0, deckY + yOff, railZ);
    catwalk.add(rail);
  }
  // Toe board
  const toeBoard = new THREE.Mesh(
    new THREE.BoxGeometry(length, 0.14, 0.04),
    materials.safetyYellow
  );
  toeBoard.position.set(-1.0, deckY + 0.14, railZ);
  catwalk.add(toeBoard);

  // Handrail posts
  const postGeo = new THREE.CylinderGeometry(0.032, 0.032, 1.1, 8);
  for (let x = -9.8; x <= 7.8; x += 1.6) {
    const post = new THREE.Mesh(postGeo, materials.safetyYellow);
    post.position.set(x, deckY + 0.55, railZ);
    catwalk.add(post);
  }

  // Access Staircase at x = 8.0..11.2
  const stairSteps = 10;
  for (let i = 0; i < stairSteps; i++) {
    const t = i / stairSteps;
    const step = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.06, 1.0),
      materials.brushedSteel
    );
    step.position.set(8.2 + t * 2.8, deckY * (1 - t) - 0.15, deckZ + 0.3);
    step.castShadow = true;
    catwalk.add(step);
  }
  // Stair stringers
  const stringerLen = Math.hypot(2.8, deckY);
  const stringerAngle = Math.atan2(deckY, 2.8);
  for (const zOff of [-0.22, 0.82]) {
    const stringer = new THREE.Mesh(
      new THREE.BoxGeometry(stringerLen, 0.14, 0.06),
      materials.safetyYellow
    );
    stringer.position.set(9.5, deckY / 2, deckZ + zOff);
    stringer.rotation.z = -stringerAngle;
    catwalk.add(stringer);
  }

  return catwalk;
}

export function createFactoryEnvironment(scene, materials) {
  const factoryGroup = new THREE.Group();
  factoryGroup.name = 'FactoryBuilding';

  factoryGroup.userData.selectable = {
    id: 'factory-building',
    name: 'Bangunan Pabrik RecyPlant Hall A',
    category: 'Infrastruktur Pabrik',
    description:
      'Gedung fasilitas pengolahan sampah industri berstruktur rangka baja I-beam dengan lantai beton bertulang, jalur keselamatan K3, mezzanine inspeksi, dan sistem pencahayaan high-bay LED.',
    specs: {
      Dimensi: '35m × 23m × 11.4m',
      Struktur: 'Baja I-Beam WF + Truss Atap',
      Lantai: 'Beton Epoxy Industrial K-350'
    }
  };

  // Concrete slab floor
  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(38, 0.3, 26),
    materials.concreteFloor
  );
  floor.position.set(0, -0.15, 0);
  floor.receiveShadow = true;
  factoryGroup.add(floor);

  // Exterior apron tarmac
  const apron = new THREE.Mesh(
    new THREE.PlaneGeometry(80, 60),
    new THREE.MeshStandardMaterial({ color: 0x161b22, roughness: 0.95 })
  );
  apron.rotation.x = -Math.PI / 2;
  apron.position.y = -0.02;
  apron.receiveShadow = true;
  factoryGroup.add(apron);

  createFloorMarkings(factoryGroup);

  const concreteDadoMat = new THREE.MeshStandardMaterial({
    color: 0x4b5563,
    roughness: 0.85,
    metalness: 0.08
  });

  // Back wall (z = -11.5)
  const backDado = new THREE.Mesh(
    new THREE.BoxGeometry(35.4, 2.2, 0.36),
    concreteDadoMat
  );
  backDado.position.set(0, 1.1, -11.5);
  backDado.receiveShadow = true;
  backDado.castShadow = true;
  factoryGroup.add(backDado);

  const backUpper = new THREE.Mesh(
    new THREE.BoxGeometry(35.4, 7.3, 0.22),
    materials.corrugatedWall
  );
  backUpper.position.set(0, 5.85, -11.5);
  backUpper.receiveShadow = true;
  factoryGroup.add(backUpper);

  // Clerestory translucent windows on back wall
  for (let x = -12; x <= 12; x += 6) {
    const winFrame = new THREE.Mesh(
      new THREE.BoxGeometry(4.2, 1.3, 0.28),
      materials.darkSteel
    );
    winFrame.position.set(x, 8.1, -11.48);
    factoryGroup.add(winFrame);

    const glass = new THREE.Mesh(
      new THREE.BoxGeometry(3.9, 1.05, 0.3),
      new THREE.MeshStandardMaterial({
        color: 0xbae6fd,
        emissive: 0x38bdf8,
        emissiveIntensity: 0.28,
        roughness: 0.15
      })
    );
    glass.position.set(x, 8.1, -11.48);
    factoryGroup.add(glass);
  }

  // Left Wall (x = -17.5) with Loading Bay Opening at z = -2.2..+2.2
  for (const [zCenter, len] of [
    [-6.9, 9.2],
    [6.9, 9.2]
  ]) {
    const dado = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 2.2, len),
      concreteDadoMat
    );
    dado.position.set(-17.5, 1.1, zCenter);
    dado.receiveShadow = true;
    factoryGroup.add(dado);

    const upper = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 7.3, len),
      materials.corrugatedWall
    );
    upper.position.set(-17.5, 5.85, zCenter);
    upper.receiveShadow = true;
    factoryGroup.add(upper);
  }

  // Header above loading bay door
  const bayHeader = new THREE.Mesh(
    new THREE.BoxGeometry(0.26, 5.1, 4.6),
    materials.corrugatedWall
  );
  bayHeader.position.set(-17.5, 6.95, 0);
  factoryGroup.add(bayHeader);

  // Roll-up shutter cylinder housing & partially rolled slats
  const shutterDrum = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.32, 4.5, 14),
    materials.brushedSteel
  );
  shutterDrum.rotation.x = Math.PI / 2;
  shutterDrum.position.set(-17.25, 4.35, 0);
  factoryGroup.add(shutterDrum);

  const shutterDoor = new THREE.Mesh(
    new THREE.BoxGeometry(0.1, 0.9, 4.35),
    materials.galvanizedSteel
  );
  shutterDoor.position.set(-17.42, 3.95, 0);
  factoryGroup.add(shutterDoor);

  // Loading bay hazard frame & safety bollards
  const bayStripe = new THREE.Mesh(
    new THREE.BoxGeometry(0.34, 0.25, 4.6),
    materials.hazardStripe
  );
  bayStripe.position.set(-17.45, 4.5, 0);
  factoryGroup.add(bayStripe);

  for (const zSide of [-2.45, 2.45]) {
    const bollard = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.11, 1.15, 12),
      materials.safetyYellow
    );
    bollard.position.set(-16.9, 0.575, zSide);
    bollard.castShadow = true;
    factoryGroup.add(bollard);

    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.115, 0.115, 0.18, 12),
      materials.darkSteel
    );
    cap.position.set(-16.9, 1.05, zSide);
    factoryGroup.add(cap);
  }

  // Right Wall (x = +17.5)
  const rightDado = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 2.2, 23.0),
    concreteDadoMat
  );
  rightDado.position.set(17.5, 1.1, 0);
  rightDado.receiveShadow = true;
  factoryGroup.add(rightDado);

  const rightUpper = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 7.3, 23.0),
    materials.corrugatedWall
  );
  rightUpper.position.set(17.5, 5.85, 0);
  rightUpper.receiveShadow = true;
  factoryGroup.add(rightUpper);

  // Emergency exit door on right wall
  const exitDoor = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 2.3, 1.4),
    materials.recycleGreen
  );
  exitDoor.position.set(17.32, 1.15, 6.2);
  factoryGroup.add(exitDoor);

  const pushBar = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.08, 1.0),
    materials.brushedSteel
  );
  pushBar.position.set(17.22, 1.05, 6.2);
  factoryGroup.add(pushBar);

  // Structural I-beam columns + Roof trusses + High-bay lamps
  const columnXs = [-17.2, -10.5, -3.5, 3.5, 10.5, 17.2];
  for (const x of columnXs) {
    const colBack = createIBeamColumn(9.5, materials);
    colBack.position.set(x, 0, -11.15);
    factoryGroup.add(colBack);

    const colFront = createIBeamColumn(9.5, materials);
    colFront.position.set(x, 0, 11.15);
    factoryGroup.add(colFront);

    const truss = createRoofTruss(22.6, materials);
    truss.position.x = x;
    factoryGroup.add(truss);
  }

  // Longitudinal roof purlins
  for (const z of [-9, -4.5, 0, 4.5, 9]) {
    const topY = 11.4 - (Math.abs(z) / 11.3) * 2.0;
    const purlin = new THREE.Mesh(
      new THREE.BoxGeometry(35.0, 0.12, 0.12),
      materials.structuralSteel
    );
    purlin.position.set(0, topY, z);
    factoryGroup.add(purlin);
  }

  // Overhead Bridge Crane Runway Girders & Hoist Bridge (y = 7.4)
  for (const zRail of [-9.8, 9.8]) {
    const runway = new THREE.Mesh(
      new THREE.BoxGeometry(34.6, 0.28, 0.2),
      materials.safetyYellow
    );
    runway.position.set(0, 7.35, zRail);
    factoryGroup.add(runway);
  }
  const craneBridge = new THREE.Group();
  craneBridge.position.set(-6.5, 7.68, 0);
  for (const xTwin of [-0.3, 0.3]) {
    const girder = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.38, 19.8),
      materials.safetyYellow
    );
    girder.position.x = xTwin;
    craneBridge.add(girder);
  }
  const hoistTrolley = new THREE.Mesh(
    new THREE.BoxGeometry(0.9, 0.42, 1.1),
    materials.darkSteel
  );
  hoistTrolley.position.set(0, 0.25, -1.5);
  craneBridge.add(hoistTrolley);

  const hoistCable = new THREE.Mesh(
    new THREE.CylinderGeometry(0.02, 0.02, 1.6, 8),
    materials.brushedSteel
  );
  hoistCable.position.set(0, -0.75, -1.5);
  craneBridge.add(hoistCable);

  const hookBlock = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.26, 0.18),
    materials.hazardStripe
  );
  hookBlock.position.set(0, -1.62, -1.5);
  craneBridge.add(hookBlock);
  factoryGroup.add(craneBridge);

  // High-bay LED lamps
  for (const x of [-9.5, -3.5, 3.5, 10.5]) {
    for (const z of [-4.2, 4.2]) {
      const lamp = createHighBayLamp(materials);
      lamp.position.set(x, 8.85, z);
      factoryGroup.add(lamp);
    }
  }

  // Mezzanine inspection catwalk
  factoryGroup.add(createMezzanineCatwalk(materials));

  scene.add(factoryGroup);
  return factoryGroup;
}
