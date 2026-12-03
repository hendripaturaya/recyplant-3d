import * as THREE from 'three';
import { createConveyorBeltTexture } from '../core/textures.js';

export function createConveyor({
  id,
  name,
  description,
  length = 8.0,
  width = 1.25,
  beltY = 1.2,
  position = [0, 0, 0],
  rotationY = 0,
  withHopper = false,
  withSideGuards = true,
  withTailStop = false,
  guardCutout = null, // { side: -1 | 1, startDistFromTail: number }
  accentMat,
  materials
}) {
  const group = new THREE.Group();
  group.name = id;
  group.position.set(...position);
  group.rotation.y = rotationY;

  group.userData.selectable = {
    id,
    name,
    category: 'Sistem Conveyor',
    description,
    specs: {
      Panjang: `${length.toFixed(1)} m`,
      LebarBelt: `${(width * 1000).toFixed(0)} mm`,
      Penggerak: 'Gearmotor AC 3-Phase 2.2 kW',
      Kecepatan: '1.8 m/s'
    }
  };

  const beltThickness = 0.08;
  const frameDepth = 0.24;
  const rollers = [];

  // Belt surface with animated chevron texture
  const beltTex = createConveyorBeltTexture(Math.max(2, Math.round(length * 0.9)));
  const beltMat = new THREE.MeshStandardMaterial({
    map: beltTex,
    roughness: 0.84,
    metalness: 0.08
  });

  const beltTop = new THREE.Mesh(
    new THREE.BoxGeometry(length - 0.16, beltThickness, width - 0.12),
    beltMat
  );
  beltTop.position.y = beltY - beltThickness / 2;
  beltTop.castShadow = true;
  beltTop.receiveShadow = true;
  group.add(beltTop);

  // Side C-channel steel rails
  const railHeight = frameDepth;
  for (const zSide of [-width / 2, width / 2]) {
    const rail = new THREE.Mesh(
      new THREE.BoxGeometry(length, railHeight, 0.07),
      accentMat || materials.navyMachine
    );
    rail.position.set(0, beltY - railHeight / 2 - 0.02, zSide);
    rail.castShadow = true;
    rail.receiveShadow = true;
    group.add(rail);

    // Top flange lip on rail
    const lip = new THREE.Mesh(
      new THREE.BoxGeometry(length, 0.03, 0.1),
      materials.brushedSteel
    );
    lip.position.set(0, beltY - 0.015, zSide);
    group.add(lip);

    // Side guide guards aligned symmetrically on top of C-channel rail
    if (withSideGuards) {
      const sideSign = Math.sign(zSide);
      const cutLen =
        guardCutout && guardCutout.side === sideSign
          ? guardCutout.startDistFromTail
          : 0;
      const gLen = Math.max(0.4, length - 0.16 - cutLen);
      const gOffsetX = cutLen * 0.5;

      const guard = new THREE.Mesh(
        new THREE.BoxGeometry(gLen, 0.12, 0.035),
        materials.safetyYellow
      );
      guard.position.set(gOffsetX, beltY + 0.085, zSide);
      guard.castShadow = true;
      group.add(guard);

      // Guard stanchion posts anchoring yellow rail onto top flange lip
      const postCount = Math.max(2, Math.round(gLen / 1.8) + 1);
      const xStart = -length / 2 + 0.22 + cutLen;
      const xEnd = length / 2 - 0.22;
      for (let p = 0; p < postCount; p++) {
        const px = xStart + (p / (postCount - 1)) * Math.max(0.1, xEnd - xStart);
        const post = new THREE.Mesh(
          new THREE.BoxGeometry(0.04, 0.09, 0.04),
          materials.darkSteel
        );
        post.position.set(px, beltY + 0.045, zSide);
        group.add(post);
      }
    }
  }

  // Head & Tail Drive Rollers (at ends)
  const drumGeo = new THREE.CylinderGeometry(0.12, 0.12, width - 0.06, 18);
  for (const endX of [-length / 2 + 0.08, length / 2 - 0.08]) {
    const drum = new THREE.Mesh(drumGeo, materials.brushedSteel);
    drum.rotation.x = Math.PI / 2;
    drum.position.set(endX, beltY - 0.11, 0);
    drum.castShadow = true;
    group.add(drum);
    rollers.push(drum);

    // Bearing pillow blocks on both sides
    for (const zSide of [-width / 2 - 0.04, width / 2 + 0.04]) {
      const bearing = new THREE.Mesh(
        new THREE.BoxGeometry(0.16, 0.16, 0.08),
        materials.darkSteel
      );
      bearing.position.set(endX, beltY - 0.11, zSide);
      group.add(bearing);
    }
  }

  // Under-belt Idler Rollers
  const rollerGeo = new THREE.CylinderGeometry(0.055, 0.055, width - 0.1, 12);
  const rollerStep = 0.72;
  for (let x = -length / 2 + 0.55; x <= length / 2 - 0.55; x += rollerStep) {
    const roller = new THREE.Mesh(rollerGeo, materials.galvanizedSteel);
    roller.rotation.x = Math.PI / 2;
    roller.position.set(x, beltY - 0.14, 0);
    group.add(roller);
    rollers.push(roller);
  }

  // Support H-Frame Legs with cross-bracing & bolted footplates
  const legCount = Math.max(2, Math.round(length / 2.8) + 1);
  const legHeight = beltY - frameDepth;
  for (let i = 0; i < legCount; i++) {
    const lx =
      legCount === 1
        ? 0
        : -length / 2 + 0.45 + (i / (legCount - 1)) * (length - 0.9);

    for (const zSide of [-width / 2 + 0.06, width / 2 - 0.06]) {
      const leg = new THREE.Mesh(
        new THREE.BoxGeometry(0.1, legHeight, 0.1),
        materials.structuralSteel
      );
      leg.position.set(lx, legHeight / 2, zSide);
      leg.castShadow = true;
      leg.receiveShadow = true;
      group.add(leg);

      // Footplate + bolts
      const foot = new THREE.Mesh(
        new THREE.BoxGeometry(0.22, 0.035, 0.22),
        materials.darkSteel
      );
      foot.position.set(lx, 0.0175, zSide);
      group.add(foot);

      for (const [bx, bz] of [
        [-0.06, -0.06],
        [0.06, 0.06]
      ]) {
        const bolt = new THREE.Mesh(
          new THREE.CylinderGeometry(0.02, 0.02, 0.05, 6),
          materials.brushedSteel
        );
        bolt.position.set(lx + bx, 0.035, zSide + bz);
        group.add(bolt);
      }
    }

    // Horizontal cross-tie between legs
    const tie = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.08, width - 0.14),
      materials.structuralSteel
    );
    tie.position.set(lx, legHeight * 0.42, 0);
    group.add(tie);
  }

  // External Gearmotor + Mounting Bracket + Drive Guard on head end
  const motorGroup = new THREE.Group();
  motorGroup.position.set(length / 2 - 0.32, beltY - 0.14, width / 2 + 0.2);

  // Steel mounting plate bridging rail flush to gearbox
  const motorBracket = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.2, 0.18),
    materials.structuralSteel
  );
  motorBracket.position.set(0, 0, -0.1);
  motorGroup.add(motorBracket);

  const gearbox = new THREE.Mesh(
    new THREE.BoxGeometry(0.26, 0.26, 0.2),
    materials.darkSteel
  );
  gearbox.castShadow = true;
  motorGroup.add(gearbox);

  const motorBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.125, 0.125, 0.34, 14),
    materials.industrialBlue
  );
  motorBody.rotation.z = Math.PI / 2;
  motorBody.position.set(-0.28, 0, 0.02);
  motorBody.castShadow = true;
  motorGroup.add(motorBody);

  // Chain / pulley guard aligned over head roller shaft
  const chainGuard = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.22, 0.07),
    materials.safetyOrange
  );
  chainGuard.position.set(0.12, 0.02, -0.14);
  motorGroup.add(chainGuard);

  // Status LED beacon on drive box
  const statusMat = new THREE.MeshStandardMaterial({
    color: 0x22c55e,
    emissive: 0x22c55e,
    emissiveIntensity: 1.5,
    roughness: 0.2
  });
  const statusLed = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.045, 0.1, 12),
    statusMat
  );
  statusLed.position.set(0, 0.2, 0);
  motorGroup.add(statusLed);

  group.add(motorGroup);

  // Emergency Pull-Cord cable along front rail
  const cord = new THREE.Mesh(
    new THREE.CylinderGeometry(0.009, 0.009, length - 0.4, 6),
    materials.safetyOrange
  );
  cord.rotation.z = Math.PI / 2;
  cord.position.set(0, beltY - 0.04, width / 2 + 0.06);
  group.add(cord);

  // Optional backstop guard on tail end for side-fed branch conveyors
  if (withTailStop) {
    const tailStop = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 0.14, width + 0.04),
      materials.safetyYellow
    );
    tailStop.position.set(-length / 2 + 0.025, beltY + 0.07, 0);
    tailStop.castShadow = true;
    group.add(tailStop);
  }

  // Optional flared Infeed Hopper at tail end
  if (withHopper) {
    const hopperGroup = new THREE.Group();
    hopperGroup.position.set(-length / 2 + 0.9, beltY, 0);

    // Side flared plates
    for (const [zOff, tilt] of [
      [-width / 2 - 0.22, -0.35],
      [width / 2 + 0.22, 0.35]
    ]) {
      const side = new THREE.Mesh(
        new THREE.BoxGeometry(1.7, 0.72, 0.06),
        materials.navyMachine
      );
      side.position.set(0, 0.34, zOff);
      side.rotation.x = tilt;
      side.castShadow = true;
      hopperGroup.add(side);
    }

    // Back plate
    const back = new THREE.Mesh(
      new THREE.BoxGeometry(0.07, 0.75, width + 0.72),
      materials.navyMachine
    );
    back.position.set(-0.85, 0.34, 0);
    back.rotation.z = 0.22;
    back.castShadow = true;
    hopperGroup.add(back);

    // Hazard trim along top rim
    const trim = new THREE.Mesh(
      new THREE.BoxGeometry(1.75, 0.1, width + 0.76),
      materials.hazardStripe
    );
    trim.position.set(0, 0.7, 0);
    // Open hollow center: build 3 rim strips instead of solid box
    trim.visible = false;
    for (const zRim of [-width / 2 - 0.34, width / 2 + 0.34]) {
      const strip = new THREE.Mesh(
        new THREE.BoxGeometry(1.76, 0.09, 0.08),
        materials.hazardStripe
      );
      strip.position.set(0, 0.68, zRim);
      hopperGroup.add(strip);
    }

    group.add(hopperGroup);
  }

  return {
    group,
    rollers,
    beltTex,
    statusMat,
    setActive(active) {
      statusMat.color.setHex(active ? 0x22c55e : 0xef4444);
      statusMat.emissive.setHex(active ? 0x22c55e : 0xef4444);
      statusMat.emissiveIntensity = active ? 1.8 : 0.7;
    },
    update(dt, active, speed = 1.6) {
      if (!active) return;
      beltTex.offset.x -= dt * speed * 0.42;
      const rotDelta = dt * speed * 4.5;
      for (const r of rollers) {
        r.rotation.y -= rotDelta;
      }
    }
  };
}
