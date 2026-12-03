import * as THREE from 'three';

function createCutterShaft(materials) {
  const shaftGroup = new THREE.Group();

  // Central hexagonal/cylindrical drive axle
  const axle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.11, 1.42, 12),
    materials.brushedSteel
  );
  axle.rotation.x = Math.PI / 2;
  shaftGroup.add(axle);

  // Staggered hardened steel shredder discs with teeth
  const discCount = 7;
  for (let i = 0; i < discCount; i++) {
    const z = -0.54 + (i / (discCount - 1)) * 1.08;
    const discGroup = new THREE.Group();
    discGroup.position.z = z;
    discGroup.rotation.z = (i * Math.PI) / 5;

    const hub = new THREE.Mesh(
      new THREE.CylinderGeometry(0.21, 0.21, 0.08, 12),
      materials.darkSteel
    );
    hub.rotation.x = Math.PI / 2;
    discGroup.add(hub);

    // 4 aggressive hook teeth per disc
    for (let t = 0; t < 4; t++) {
      const angle = (t * Math.PI) / 2;
      const tooth = new THREE.Mesh(
        new THREE.BoxGeometry(0.11, 0.07, 0.07),
        materials.chrome
      );
      tooth.position.set(Math.cos(angle) * 0.22, Math.sin(angle) * 0.22, 0);
      tooth.rotation.z = angle + 0.35;
      discGroup.add(tooth);
    }

    shaftGroup.add(discGroup);
  }

  return shaftGroup;
}

export function createCrusherMachine(materials) {
  const group = new THREE.Group();
  group.name = 'DualShaftCrusher';
  group.position.set(-3.85, 0, 0);

  group.userData.selectable = {
    id: 'crusher-machine',
    name: 'Mesin Penghancur (Dual-Shaft Crusher)',
    category: 'Mesin Proses Utama',
    description:
      'Mesin pencacah dual-shaft bertorsi tinggi dengan 2 motor penggerak, gearbox planetary, silinder hidrolik penekan, dan pisau baja keras berputar berlawanan arah.',
    specs: {
      Tipe: 'Dual-Shaft Hydraulic Shredder',
      DayaMotor: '2 × 45 kW (400V 3-Phase)',
      Torsi: '38.000 Nm',
      KecepatanShaft: '24 RPM (Counter-Rotating)'
    }
  };

  // 1. Heavy Welded Skid Base + Vibration Isolators
  const skid = new THREE.Mesh(
    new THREE.BoxGeometry(3.3, 0.22, 2.35),
    materials.darkSteel
  );
  skid.position.y = 0.16;
  skid.castShadow = true;
  skid.receiveShadow = true;
  group.add(skid);

  // Corner mounting pads & hex bolts
  const boltGeo = new THREE.CylinderGeometry(0.035, 0.035, 0.06, 6);
  for (const [bx, bz] of [
    [-1.5, -1.05],
    [1.5, -1.05],
    [-1.5, 1.05],
    [1.5, 1.05]
  ]) {
    const pad = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.16, 0.08, 12),
      materials.rubberDark
    );
    pad.position.set(bx, 0.04, bz);
    group.add(pad);

    const bolt = new THREE.Mesh(boltGeo, materials.brushedSteel);
    bolt.position.set(bx, 0.28, bz);
    group.add(bolt);
  }

  // 2. Main Pedestal Support Frame
  const pedestal = new THREE.Mesh(
    new THREE.BoxGeometry(2.4, 0.72, 1.7),
    materials.navyMachine
  );
  pedestal.position.y = 0.63;
  pedestal.castShadow = true;
  pedestal.receiveShadow = true;
  group.add(pedestal);

  // Bolted front inspection hatch on pedestal
  const hatch = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.45, 0.06),
    materials.structuralSteel
  );
  hatch.position.set(0, 0.63, 0.87);
  group.add(hatch);

  for (const [hx, hy] of [
    [-0.4, 0.8],
    [0.4, 0.8],
    [-0.4, 0.46],
    [0.4, 0.46]
  ]) {
    const hb = new THREE.Mesh(boltGeo, materials.chrome);
    hb.rotation.x = Math.PI / 2;
    hb.position.set(hx, hy, 0.91);
    group.add(hb);
  }

  // 3. Cutting Chamber Side Walls (open along X for conveyor pass-through, windowed in front)
  for (const zSide of [-0.78, 0.78]) {
    const wall = new THREE.Mesh(
      new THREE.BoxGeometry(2.3, 0.9, 0.12),
      materials.safetyOrange
    );
    wall.position.set(0, 1.44, zSide);
    wall.castShadow = true;
    group.add(wall);
  }

  // Front transparent safety viewport window frame
  const windowGlass = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 0.55, 0.04),
    materials.glassWindow
  );
  windowGlass.position.set(0, 1.5, 0.84);
  group.add(windowGlass);

  // Top Protective Shroud Frame with Open Safety-Grate Inspection Skylight
  const topFrameGroup = new THREE.Group();
  topFrameGroup.position.set(0, 2.08, 0);

  for (const xBar of [-1.02, 1.02]) {
    const bar = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.22, 1.72),
      materials.navyMachine
    );
    bar.position.x = xBar;
    bar.castShadow = true;
    topFrameGroup.add(bar);
  }
  for (const zBar of [-0.72, 0.72]) {
    const bar = new THREE.Mesh(
      new THREE.BoxGeometry(1.6, 0.22, 0.28),
      materials.navyMachine
    );
    bar.position.z = zBar;
    bar.castShadow = true;
    topFrameGroup.add(bar);
  }
  // Thin protective safety-grate bars across skylight opening so shafts & shredding are clearly visible
  for (const zGrate of [-0.36, 0, 0.36]) {
    const grate = new THREE.Mesh(
      new THREE.BoxGeometry(1.58, 0.04, 0.035),
      materials.safetyYellow
    );
    grate.position.set(0, 0.04, zGrate);
    topFrameGroup.add(grate);
  }
  group.add(topFrameGroup);

  // Central cross-bridge & symmetrical suction plenum centered at Crusher (0, y, 0)
  const plenumBridge = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.1, 1.56),
    materials.structuralSteel
  );
  plenumBridge.position.set(0, 2.24, 0);
  plenumBridge.castShadow = true;
  group.add(plenumBridge);

  const plenum = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.36, 0.6, 16),
    materials.structuralSteel
  );
  plenum.position.set(0, 2.58, 0);
  plenum.castShadow = true;
  group.add(plenum);

  // Internal shred-zone amber status light inside chamber
  const chamberGlow = new THREE.PointLight(0xf97316, 0.6, 3.5, 2);
  chamberGlow.position.set(0, 1.82, 0);
  group.add(chamberGlow);

  // Infeed & Outfeed Hazard Skirt Strips
  for (const xEdge of [-1.26, 1.26]) {
    const hazardBar = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 0.16, 1.74),
      materials.hazardStripe
    );
    hazardBar.position.set(xEdge, 1.94, 0);
    group.add(hazardBar);
  }

  // 4. Dual Counter-Rotating Toothed Cutter Shafts (visible inside chamber!)
  const shaftA = createCutterShaft(materials);
  shaftA.position.set(-0.36, 1.48, 0);
  group.add(shaftA);

  const shaftB = createCutterShaft(materials);
  shaftB.position.set(0.36, 1.48, 0);
  group.add(shaftB);

  // 5. External Drive Motors, Planetary Gearboxes & Spinning Flywheel
  const flywheels = [];
  for (const [xPos, zDir] of [
    [-0.45, 1],
    [0.45, -1]
  ]) {
    const driveUnit = new THREE.Group();
    driveUnit.position.set(xPos, 1.15, zDir * 1.18);

    const gearbox = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.28, 0.36, 14),
      materials.darkSteel
    );
    gearbox.rotation.x = Math.PI / 2;
    gearbox.castShadow = true;
    driveUnit.add(gearbox);

    const motor = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.24, 0.68, 16),
      materials.industrialBlue
    );
    motor.rotation.z = Math.PI / 2;
    motor.position.set(-0.48 * zDir, -0.05, zDir * 0.12);
    motor.castShadow = true;
    driveUnit.add(motor);

    // Cooling fins on motor
    for (let f = -0.24; f <= 0.24; f += 0.08) {
      const fin = new THREE.Mesh(
        new THREE.CylinderGeometry(0.265, 0.265, 0.02, 16),
        materials.darkSteel
      );
      fin.rotation.z = Math.PI / 2;
      fin.position.set(-0.48 * zDir + f, -0.05, zDir * 0.12);
      driveUnit.add(fin);
    }

    // Flywheel pulley
    const flywheel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.32, 0.1, 18),
      materials.safetyYellow
    );
    flywheel.rotation.x = Math.PI / 2;
    flywheel.position.set(0, 0, zDir * 0.25);
    driveUnit.add(flywheel);
    flywheels.push({ mesh: flywheel, dir: zDir });

    group.add(driveUnit);
  }

  // 6. Side Hydraulic Pusher Actuators
  for (const xHyd of [-1.05, 1.05]) {
    const cylBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.08, 0.65, 12),
      materials.safetyOrange
    );
    cylBody.position.set(xHyd, 1.12, 0.96);
    group.add(cylBody);

    const pistonRod = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.04, 0.42, 10),
      materials.chrome
    );
    pistonRod.position.set(xHyd, 1.62, 0.96);
    group.add(pistonRod);
  }

  // 7. Infeed & Discharge Chutes + Internal Wear Bed
  const wearBed = new THREE.Mesh(
    new THREE.BoxGeometry(2.3, 0.12, 1.38),
    materials.darkSteel
  );
  wearBed.position.set(0, 1.05, 0);
  wearBed.receiveShadow = true;
  group.add(wearBed);

  const infeedChute = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.08, 1.28),
    materials.brushedSteel
  );
  infeedChute.position.set(-1.38, 1.18, 0);
  infeedChute.rotation.z = -0.14;
  group.add(infeedChute);

  const chute = new THREE.Mesh(
    new THREE.BoxGeometry(0.7, 0.08, 1.3),
    materials.brushedSteel
  );
  chute.position.set(1.35, 1.12, 0);
  chute.rotation.z = -0.14;
  group.add(chute);

  // 8. 3-Tier Status Stack Light Tower
  const towerGroup = new THREE.Group();
  towerGroup.position.set(1.05, 2.2, 0.72);
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.03, 0.03, 0.55, 8),
    materials.brushedSteel
  );
  pole.position.y = 0.275;
  towerGroup.add(pole);

  const greenMat = new THREE.MeshStandardMaterial({
    color: 0x22c55e,
    emissive: 0x22c55e,
    emissiveIntensity: 1.8
  });
  const amberMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.15
  });
  const redMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xef4444,
    emissiveIntensity: 0.15
  });

  const lightGeo = new THREE.CylinderGeometry(0.065, 0.065, 0.11, 14);
  const greenLamp = new THREE.Mesh(lightGeo, greenMat);
  greenLamp.position.y = 0.58;
  towerGroup.add(greenLamp);

  const amberLamp = new THREE.Mesh(lightGeo, amberMat);
  amberLamp.position.y = 0.7;
  towerGroup.add(amberLamp);

  const redLamp = new THREE.Mesh(lightGeo, redMat);
  redLamp.position.y = 0.82;
  towerGroup.add(redLamp);

  group.add(towerGroup);

  let shredLoadTimer = 0;

  return {
    group,
    shaftA,
    shaftB,
    flywheels,
    triggerShredPulse() {
      shredLoadTimer = 0.25;
    },
    setStatus(active, paused = false) {
      greenMat.emissiveIntensity = active && !paused ? 2.2 : 0.12;
      amberMat.emissiveIntensity = active && paused ? 2.2 : 0.12;
      redMat.emissiveIntensity = !active ? 2.2 : 0.12;
      if (!active) chamberGlow.intensity = 0.1;
    },
    update(dt, active, time) {
      if (!active) return;
      if (shredLoadTimer > 0) {
        shredLoadTimer = Math.max(0, shredLoadTimer - dt);
      }
      const underLoad = shredLoadTimer > 0;
      const speedMult = underLoad ? 1.35 : 1.0;

      shaftA.rotation.z -= dt * 3.8 * speedMult;
      shaftB.rotation.z += dt * 3.8 * speedMult;
      for (const fw of flywheels) {
        fw.mesh.rotation.y += dt * 7.5 * fw.dir * speedMult;
      }

      chamberGlow.intensity = underLoad ? 2.8 : 0.7;
      // Subtle mechanical vibration when shredding
      const vibAmp = underLoad ? 0.011 : 0.004;
      topFrameGroup.position.y = 2.08 + Math.sin(time * 48) * vibAmp;
    }
  };
}
