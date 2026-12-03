import * as THREE from 'three';
import { createConveyorBeltTexture } from '../core/textures.js';

function createPneumaticPusher(dirZ, accentMat, materials, beltY) {
  const pusher = new THREE.Group();

  // Floor-supported mounting pedestal directly beneath pneumatic cylinder
  const mountZ = -dirZ * 0.9;
  const pedestalH = beltY + 0.08;
  const post = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, pedestalH, 0.14),
    materials.structuralSteel
  );
  post.position.set(0, pedestalH / 2 - beltY, mountZ);
  post.castShadow = true;
  pusher.add(post);

  const foot = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.04, 0.28),
    materials.darkSteel
  );
  foot.position.set(0, -beltY + 0.02, mountZ);
  pusher.add(foot);

  // Horizontal gusset arm linking pedestal solidly to sorter side frame
  const arm = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.14, 0.36),
    materials.darkSteel
  );
  arm.position.set(0, -0.05, -dirZ * 0.76);
  pusher.add(arm);

  const bracket = new THREE.Mesh(
    new THREE.BoxGeometry(0.38, 0.28, 0.18),
    materials.darkSteel
  );
  bracket.position.set(0, 0.14, mountZ);
  bracket.castShadow = true;
  pusher.add(bracket);

  const cylinder = new THREE.Mesh(
    new THREE.CylinderGeometry(0.075, 0.075, 0.46, 12),
    accentMat
  );
  cylinder.rotation.x = Math.PI / 2;
  cylinder.position.set(0, 0.16, mountZ - dirZ * 0.18);
  cylinder.castShadow = true;
  pusher.add(cylinder);

  // Moving piston + paddle assembly
  const actuator = new THREE.Group();
  const rod = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.032, 0.62, 10),
    materials.chrome
  );
  rod.rotation.x = Math.PI / 2;
  rod.position.set(0, 0.16, mountZ + dirZ * 0.18);
  actuator.add(rod);

  const paddle = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.22, 0.06),
    materials.safetyOrange
  );
  paddle.position.set(0, 0.16, -dirZ * 0.52);
  paddle.castShadow = true;
  actuator.add(paddle);

  pusher.add(actuator);

  return {
    group: pusher,
    actuator,
    stroke: 0,
    trigger() {
      this.stroke = 1.0;
    },
    update(dt, dir) {
      if (this.stroke > 0) {
        this.stroke = Math.max(0, this.stroke - dt * 2.6);
      }
      const ext = Math.sin(this.stroke * Math.PI) * 0.88;
      actuator.position.z = dir * ext;
    }
  };
}

function createCrossChute({
  localX,
  zStart,
  zEnd,
  chuteWidth = 0.92,
  yStart = 1.14,
  yEnd = 1.11,
  materials,
  accentMat
}) {
  const dirZ = Math.sign(zEnd - zStart);
  const spanZ = Math.abs(zEnd - zStart);
  const dy = yEnd - yStart;
  const len = Math.hypot(spanZ, dy);
  const slopeAngle = Math.atan2(dy, spanZ);
  const midZ = (zStart + zEnd) / 2;
  const midY = (yStart + yEnd) / 2;

  const chute = new THREE.Group();
  chute.position.set(localX, midY, midZ);

  // Tilt cleanly along Z axis (orthogonal to main & branch belts: zero diagonal corners!)
  const slopeGroup = new THREE.Group();
  slopeGroup.rotation.x = dirZ > 0 ? -slopeAngle : slopeAngle;

  // Brushed steel chute bed flush with main belt edge & branch belt inner rail
  const bed = new THREE.Mesh(
    new THREE.BoxGeometry(chuteWidth, 0.06, len),
    materials.brushedSteel
  );
  bed.position.y = -0.03;
  bed.receiveShadow = true;
  bed.castShadow = true;
  slopeGroup.add(bed);

  // Gravity transfer rollers along the cross-chute
  const rollerGeo = new THREE.CylinderGeometry(0.028, 0.028, chuteWidth - 0.1, 10);
  const rollerCount = 5;
  for (let i = 0; i < rollerCount; i++) {
    const rz = -len / 2 + 0.28 + (i / (rollerCount - 1)) * (len - 0.56);
    const roller = new THREE.Mesh(rollerGeo, materials.galvanizedSteel);
    roller.rotation.z = Math.PI / 2;
    roller.position.set(0, 0.015, rz);
    slopeGroup.add(roller);
  }

  // Orthogonal side guide walls matching chute length cleanly
  for (const xSide of [-chuteWidth / 2, chuteWidth / 2]) {
    const wall = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 0.18, len),
      accentMat
    );
    wall.position.set(xSide, 0.07, 0);
    wall.castShadow = true;
    slopeGroup.add(wall);
  }

  chute.add(slopeGroup);

  // Grounded support legs directly beneath chute centerline
  for (const lz of [-spanZ * 0.25, spanZ * 0.25]) {
    const legH = midY - 0.06;
    for (const lx of [-chuteWidth / 2 + 0.08, chuteWidth / 2 - 0.08]) {
      const leg = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, legH, 0.08),
        materials.structuralSteel
      );
      leg.position.set(lx, -midY + legH / 2, lz);
      leg.castShadow = true;
      chute.add(leg);

      const foot = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.03, 0.18),
        materials.darkSteel
      );
      foot.position.set(lx, -midY + 0.015, lz);
      chute.add(foot);
    }

    const tie = new THREE.Mesh(
      new THREE.BoxGeometry(chuteWidth - 0.16, 0.07, 0.07),
      materials.structuralSteel
    );
    tie.position.set(0, -midY + legH * 0.45, lz);
    chute.add(tie);
  }

  return chute;
}

export function createSortingMachine(materials) {
  const group = new THREE.Group();
  group.name = 'OpticalSortingMachine';
  group.position.set(4.4, 0, 0);

  const beltY = 1.15;
  const length = 4.4;
  const width = 1.2;

  group.userData.selectable = {
    id: 'sorting-machine',
    name: 'Mesin Pemilah Otomatis (Optical & Pneumatic Sorter)',
    category: 'Mesin Proses Utama',
    description:
      'Mengidentifikasi jenis sampah menggunakan sensor spektroskopi NIR & kamera optik berkecepatan tinggi, lalu mengaktifkan pendorong pneumatik dan separator magnetik.',
    specs: {
      Sensor: 'NIR Spectroscopy + RGB Vision',
      Aktuator: '2× Silinder Pneumatik 6.5 Bar',
      SeparatorLogam: 'Eddy-Current / Magnetic Hood',
      Akurasi: '98.4%'
    }
  };

  // 1. Internal Conveyor Bed & Rollers
  const beltTex = createConveyorBeltTexture(4);
  const beltMat = new THREE.MeshStandardMaterial({
    map: beltTex,
    roughness: 0.82,
    metalness: 0.08
  });
  const beltMesh = new THREE.Mesh(
    new THREE.BoxGeometry(length, 0.08, width - 0.1),
    beltMat
  );
  beltMesh.position.y = beltY - 0.04;
  beltMesh.receiveShadow = true;
  beltMesh.castShadow = true;
  group.add(beltMesh);

  for (const zSide of [-width / 2, width / 2]) {
    const rail = new THREE.Mesh(
      new THREE.BoxGeometry(length, 0.24, 0.07),
      materials.navyMachine
    );
    rail.position.set(0, beltY - 0.14, zSide);
    rail.castShadow = true;
    group.add(rail);

    const lip = new THREE.Mesh(
      new THREE.BoxGeometry(length, 0.03, 0.1),
      materials.brushedSteel
    );
    lip.position.set(0, beltY - 0.015, zSide);
    group.add(lip);
  }

  // Yellow side guide guards along Sorter with clean openings at the 2 orthogonal throats
  const addGuardSegment = (xStart, xEnd, zPos) => {
    const gLen = xEnd - xStart;
    if (gLen <= 0.1) return;
    const cx = (xStart + xEnd) / 2;
    const guard = new THREE.Mesh(
      new THREE.BoxGeometry(gLen, 0.12, 0.035),
      materials.safetyYellow
    );
    guard.position.set(cx, beltY + 0.085, zPos);
    guard.castShadow = true;
    group.add(guard);
  };
  // -Z side: Plastic throat at local x = +0.45 (-0.03 .. +0.93)
  addGuardSegment(-2.12, -0.03, -width / 2);
  addGuardSegment(0.93, 2.12, -width / 2);
  // +Z side: Paper throat at local x = +1.65 (+1.17 .. +2.13)
  addGuardSegment(-2.12, 1.17, width / 2);

  const rollers = [];
  const rollerGeo = new THREE.CylinderGeometry(0.055, 0.055, width - 0.1, 12);
  for (let x = -length / 2 + 0.35; x <= length / 2 - 0.35; x += 0.62) {
    const r = new THREE.Mesh(rollerGeo, materials.galvanizedSteel);
    r.rotation.x = Math.PI / 2;
    r.position.set(x, beltY - 0.14, 0);
    group.add(r);
    rollers.push(r);
  }

  // Support legs aligned cleanly beneath side rails
  for (const lx of [-1.8, 0, 1.8]) {
    for (const lz of [-width / 2 + 0.06, width / 2 - 0.06]) {
      const leg = new THREE.Mesh(
        new THREE.BoxGeometry(0.1, beltY - 0.24, 0.1),
        materials.structuralSteel
      );
      leg.position.set(lx, (beltY - 0.24) / 2, lz);
      leg.castShadow = true;
      group.add(leg);

      const foot = new THREE.Mesh(
        new THREE.BoxGeometry(0.22, 0.035, 0.22),
        materials.darkSteel
      );
      foot.position.set(lx, 0.0175, lz);
      group.add(foot);
    }
  }

  // 2. Optical NIR Scanner Tunnel (local x = -1.0, i.e. world x = +3.4)
  const scannerGroup = new THREE.Group();
  scannerGroup.position.set(-1.0, beltY, 0);

  const hoodTop = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 0.38, 1.5),
    materials.brushedSteel
  );
  hoodTop.position.y = 1.05;
  hoodTop.castShadow = true;
  scannerGroup.add(hoodTop);

  for (const zSide of [-0.68, 0.68]) {
    for (const xPillar of [-0.66, 0.66]) {
      const pillar = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 1.0, 0.14),
        materials.navyMachine
      );
      pillar.position.set(xPillar, 0.45, zSide);
      pillar.castShadow = true;
      scannerGroup.add(pillar);
    }

    const windowGlass = new THREE.Mesh(
      new THREE.BoxGeometry(1.18, 0.75, 0.04),
      materials.glassWindow
    );
    windowGlass.position.set(0, 0.46, zSide);
    scannerGroup.add(windowGlass);
  }

  for (const zCam of [-0.3, 0, 0.3]) {
    const cam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.06, 0.14, 12),
      materials.darkSteel
    );
    cam.position.set(0, 0.82, zCam);
    scannerGroup.add(cam);
  }

  const scanMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.38,
    side: THREE.DoubleSide
  });
  const scanCurtain = new THREE.Mesh(
    new THREE.PlaneGeometry(0.95, 1.15),
    scanMat
  );
  scanCurtain.rotation.y = Math.PI / 2;
  scanCurtain.position.set(0, 0.48, 0);
  scannerGroup.add(scanCurtain);

  const beaconMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x38bdf8,
    emissiveIntensity: 1.6,
    roughness: 0.2
  });
  const beacon = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.13, 0.2, 16),
    beaconMat
  );
  beacon.position.set(0, 1.35, 0);
  scannerGroup.add(beacon);

  const manifold = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.42, 0.24),
    materials.industrialBlue
  );
  manifold.position.set(0.1, 0.4, 0.84);
  manifold.castShadow = true;
  scannerGroup.add(manifold);

  group.add(scannerGroup);

  // 3. Pneumatic Diverters (cleanly separated along X, zero overlap)
  // Plastic pusher at local x = +0.45 (world x = 4.85) pushing -Z
  const plasticPusher = createPneumaticPusher(
    -1,
    materials.plasticHDPE,
    materials,
    beltY
  );
  plasticPusher.group.position.set(0.45, beltY, 0);
  group.add(plasticPusher.group);

  // Paper pusher at local x = +1.65 (world x = 6.05) pushing +Z
  const paperPusher = createPneumaticPusher(
    1,
    materials.recycleGreen,
    materials,
    beltY
  );
  paperPusher.group.position.set(1.65, beltY, 0);
  group.add(paperPusher.group);

  // 4. Overhead Magnetic Drum Separator over Metal Outfeed entry at local x = +2.65 (world x = +7.05)
  for (const zPost of [-0.64, 0.64]) {
    const post = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.82, 0.12),
      materials.darkSteel
    );
    post.position.set(2.65, beltY + 0.32, zPost);
    group.add(post);
  }
  const magDrum = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.22, 1.18, 16),
    materials.safetyOrange
  );
  magDrum.rotation.x = Math.PI / 2;
  magDrum.position.set(2.65, beltY + 0.65, 0);
  magDrum.castShadow = true;
  group.add(magDrum);

  // 5. Orthogonal 90-Degree Cross-Transfer Chutes aligned flush with branch conveyor tails
  // Plastic cross-chute: local x = +0.45 (world 4.85), z = -0.60 -> -3.12 (flush to outPlastic inner edge)
  group.add(
    createCrossChute({
      localX: 0.45,
      zStart: -0.6,
      zEnd: -3.12,
      chuteWidth: 0.92,
      yStart: beltY - 0.01,
      yEnd: 1.11,
      materials,
      accentMat: materials.plasticHDPE
    })
  );

  // Paper cross-chute: local x = +1.65 (world 6.05), z = +0.60 -> +3.12 (flush to outPaper inner edge)
  group.add(
    createCrossChute({
      localX: 1.65,
      zStart: 0.6,
      zEnd: 3.12,
      chuteWidth: 0.92,
      yStart: beltY - 0.01,
      yEnd: 1.11,
      materials,
      accentMat: materials.recycleGreen
    })
  );

  let flashTimer = 0;

  return {
    group,
    rollers,
    beltTex,
    plasticPusher,
    paperPusher,
    magDrum,
    setStatus(active) {
      scanCurtain.visible = active;
      if (!active) {
        beaconMat.color.setHex(0xef4444);
        beaconMat.emissive.setHex(0xef4444);
        beaconMat.emissiveIntensity = 0.7;
      } else if (flashTimer <= 0) {
        beaconMat.color.setHex(0x38bdf8);
        beaconMat.emissive.setHex(0x38bdf8);
        beaconMat.emissiveIntensity = 1.6;
      }
    },
    flashCategory(category) {
      const colors = {
        plastic: 0x3b82f6,
        metal: 0xf59e0b,
        paper: 0x22c55e
      };
      const hex = colors[category] || 0x38bdf8;
      beaconMat.color.setHex(hex);
      beaconMat.emissive.setHex(hex);
      beaconMat.emissiveIntensity = 3.0;
      scanMat.color.setHex(hex);
      flashTimer = 0.45;
    },
    triggerDiverter(category) {
      if (category === 'plastic') {
        plasticPusher.trigger();
      } else if (category === 'paper') {
        paperPusher.trigger();
      }
    },
    update(dt, active, time) {
      plasticPusher.update(dt, -1);
      paperPusher.update(dt, 1);

      if (flashTimer > 0) {
        flashTimer -= dt;
        if (flashTimer <= 0 && active) {
          beaconMat.color.setHex(0x38bdf8);
          beaconMat.emissive.setHex(0x38bdf8);
          beaconMat.emissiveIntensity = 1.6;
          scanMat.color.setHex(0x38bdf8);
        }
      }

      if (!active) return;

      beltTex.offset.x -= dt * 1.6 * 0.42;
      for (const r of rollers) {
        r.rotation.y -= dt * 1.6 * 4.5;
      }
      magDrum.rotation.y -= dt * 3.5;
      scanMat.opacity = 0.25 + 0.18 * Math.sin(time * 9.0);
    }
  };
}
