import * as THREE from 'three';
import {
  createWasteMesh,
  createShreddedWasteCluster,
  createDebrisParticle,
  disposeWasteObject
} from '../objects/waste.js';

const SPEED = 1.75; // meters per second along conveyors
const MAX_ACTIVE_ITEMS = 16;
const MAX_ACTIVE_PARTICLES = 60;

export function createSimulationSystem({
  scene,
  materials,
  conveyors,
  crusher,
  sorter,
  containers,
  controlPanel,
  onStatsChange,
  onItemRemoved,
  onItemReplaced
}) {
  const wasteGroup = new THREE.Group();
  wasteGroup.name = 'ActiveWasteItems';
  scene.add(wasteGroup);

  const particleGroup = new THREE.Group();
  particleGroup.name = 'CrusherDebrisParticles';
  scene.add(particleGroup);

  const items = [];
  const particles = [];
  let simState = 'RUNNING'; // 'IDLE' | 'RUNNING' | 'PAUSED'
  let conveyorOn = true;
  let crusherOn = true;
  let sorterOn = true;
  let spawnTimer = 0.6;
  let elapsed = 0;

  const stats = {
    incoming: 0,
    plastic: 0,
    metal: 0,
    paper: 0,
    total: 0
  };

  const categories = ['plastic', 'metal', 'paper'];

  function notify() {
    if (onStatsChange) {
      onStatsChange({
        simState,
        conveyorOn,
        crusherOn,
        sorterOn,
        stats: { ...stats }
      });
    }
  }

  function updateMachineIndicators() {
    conveyors.infeed.setActive(conveyorOn && simState === 'RUNNING');
    conveyors.transfer.setActive(conveyorOn && simState === 'RUNNING');
    conveyors.outPlastic.setActive(conveyorOn && simState === 'RUNNING');
    conveyors.outMetal.setActive(conveyorOn && simState === 'RUNNING');
    conveyors.outPaper.setActive(conveyorOn && simState === 'RUNNING');

    crusher.setStatus(crusherOn, simState !== 'RUNNING');
    sorter.setStatus(sorterOn && simState === 'RUNNING');
    controlPanel.setSimulationState(simState);
  }

  function hasItemNearInfeed() {
    return items.some(
      (it) =>
        (it.stage === 'dropIn' || it.stage === 'infeed') &&
        it.mesh.position.x < -12.3
    );
  }

  function spawnParticles(x, y, z, category, count = 6) {
    for (let i = 0; i < count; i++) {
      if (particles.length >= MAX_ACTIVE_PARTICLES) {
        const oldest = particles.shift();
        particleGroup.remove(oldest.mesh);
      }

      const mesh = createDebrisParticle(category, materials);
      mesh.position.set(
        x + (Math.random() - 0.5) * 0.25,
        y + Math.random() * 0.16,
        z + (Math.random() - 0.5) * 0.25
      );
      const scale = 0.7 + Math.random() * 0.8;
      mesh.scale.setScalar(scale);
      particleGroup.add(mesh);

      particles.push({
        mesh,
        vx: (Math.random() - 0.25) * 2.4,
        vy: 1.0 + Math.random() * 1.8,
        vz: (Math.random() - 0.5) * 1.8,
        rotX: (Math.random() - 0.5) * 14,
        rotY: (Math.random() - 0.5) * 14,
        life: 0,
        maxLife: 0.42 + Math.random() * 0.28,
        baseScale: scale
      });
    }
  }

  function updateParticles(dt) {
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        particleGroup.remove(p.mesh);
        particles.splice(i, 1);
        continue;
      }

      p.vy -= 7.2 * dt;
      p.mesh.position.x = THREE.MathUtils.clamp(
        p.mesh.position.x + p.vx * dt,
        -5.0,
        -2.3
      );
      p.mesh.position.y += p.vy * dt;
      p.mesh.position.z = THREE.MathUtils.clamp(
        p.mesh.position.z + p.vz * dt,
        -0.64,
        0.64
      );

      // Prevent particles from penetrating crusher wear bed
      if (p.mesh.position.y < 1.13) {
        p.mesh.position.y = 1.13;
        p.vy = Math.abs(p.vy) * 0.35;
        p.vx *= 0.75;
        p.vz *= 0.75;
      }

      p.mesh.rotation.x += p.rotX * dt;
      p.mesh.rotation.y += p.rotY * dt;

      const fade = 1 - p.life / p.maxLife;
      p.mesh.scale.setScalar(Math.max(0.01, p.baseScale * fade));
    }
  }

  function updateFragments(it, dt, mode = 'belt') {
    if (!it.fragments) return;

    for (const frag of it.fragments) {
      const m = frag.mesh;

      if (mode === 'crusherExit') {
        if (!frag.settled) {
          frag.vy -= 5.8 * dt;
          m.position.x = THREE.MathUtils.clamp(
            m.position.x + frag.vx * dt,
            -0.36,
            0.36
          );
          m.position.z = THREE.MathUtils.clamp(
            m.position.z + frag.vz * dt,
            -0.36,
            0.36
          );
          m.position.y += frag.vy * dt;

          m.rotation.x += frag.rotX * dt;
          m.rotation.y += frag.rotY * dt;
          m.rotation.z += frag.rotZ * dt;

          if (m.position.y <= frag.restY) {
            m.position.y = frag.restY;
            if (Math.abs(frag.vy) > 0.65) {
              frag.vy = -frag.vy * 0.28;
              frag.vx *= 0.45;
              frag.vz *= 0.45;
            } else {
              frag.vy = 0;
              frag.vx = 0;
              frag.vz = 0;
              frag.settled = true;
            }
          }
        }
      } else if (mode === 'belt') {
        // Ensure any still-settling fragments finish landing cleanly on the belt
        if (!frag.settled) {
          frag.vy -= 5.8 * dt;
          m.position.y += frag.vy * dt;
          m.rotation.y += frag.rotY * 0.4 * dt;
          if (m.position.y <= frag.restY) {
            m.position.y = frag.restY;
            frag.vy = 0;
            frag.settled = true;
          }
        }
      } else if (mode === 'divert') {
        // Slight tumbling & lateral dispersion as pneumatic paddle sweeps fragments
        m.rotation.y += frag.rotY * 0.45 * dt;
        m.rotation.z += frag.rotZ * 0.2 * dt;
      }
    }
  }

  function spawnWaste(category) {
    if (items.length >= MAX_ACTIVE_ITEMS) return null;

    const chosen =
      category || categories[Math.floor(Math.random() * categories.length)];
    const mesh = createWasteMesh(chosen, materials);

    const zJitter = (Math.random() - 0.5) * 0.22;
    mesh.position.set(-13.45, 1.75, zJitter);
    mesh.rotation.y = Math.random() * Math.PI * 2;
    mesh.scale.set(0.2, 0.2, 0.2);
    wasteGroup.add(mesh);

    const item = {
      mesh,
      category: chosen,
      wasteId: mesh.userData.wasteId,
      variantName: mesh.userData.variantName,
      stage: 'dropIn', // 'dropIn' | 'infeed' | 'crusherEnter' | 'crusherShred' | 'crusherExit' | 'transfer' | 'sorter' | 'divert' | 'outfeed' | 'dropBin'
      dropProgress: 0,
      shredProgress: 0,
      midBurstSpawned: false,
      divertProgress: 0,
      binDropProgress: 0,
      scanned: false,
      diverted: false,
      zJitter,
      fragments: null
    };

    items.push(item);
    stats.incoming += 1;
    notify();
    return item;
  }

  function isBlockedByAhead(item, minSpacing = 0.85) {
    const pos = item.mesh.position;
    for (const other of items) {
      if (other === item) continue;
      const oPos = other.mesh.position;
      if (
        Math.abs(oPos.z - pos.z) < 0.55 &&
        oPos.x > pos.x &&
        oPos.x - pos.x < minSpacing
      ) {
        return true;
      }
    }
    return false;
  }

  function updateItems(dt) {
    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i];
      const pos = it.mesh.position;

      // 1. Drop into Infeed Hopper
      if (it.stage === 'dropIn') {
        it.dropProgress = Math.min(1, it.dropProgress + dt * 3.4);
        const t = it.dropProgress;
        pos.y = THREE.MathUtils.lerp(1.75, 1.25, t * t);
        const s = THREE.MathUtils.lerp(0.2, 1.0, Math.min(1, t * 1.4));
        it.mesh.scale.set(s, s, s);
        if (t >= 1) {
          pos.y = 1.25;
          it.mesh.scale.set(1, 1, 1);
          it.stage = 'infeed';
        }
        continue;
      }

      // 2. Primary Infeed Conveyor (-13.45 -> -5.5)
      if (it.stage === 'infeed') {
        if (!conveyorOn) continue;
        if (pos.x >= -5.75 && !crusherOn) continue; // Interlock pause before Crusher
        if (isBlockedByAhead(it, 0.88)) continue;

        pos.x += dt * SPEED;
        pos.y = 1.25;
        if (pos.x >= -5.5) {
          it.stage = 'crusherEnter';
        }
        continue;
      }

      // 3. Tahap A — Entering Crusher Throat into Cutter Nip (-5.5 -> -4.35)
      if (it.stage === 'crusherEnter') {
        if (!crusherOn) continue;
        if (isBlockedByAhead(it, 0.9)) continue;

        pos.x += dt * (SPEED * 0.85);
        const t = THREE.MathUtils.clamp((pos.x - -5.5) / 1.15, 0, 1);
        pos.y = THREE.MathUtils.lerp(1.25, 1.3, t);
        pos.z = THREE.MathUtils.lerp(it.zJitter, 0, t);
        it.mesh.rotation.z -= dt * 1.4;

        if (pos.x >= -4.35) {
          pos.x = -4.35;
          it.stage = 'crusherShred';
          it.shredProgress = 0;
        }
        continue;
      }

      // 4. Tahap B & C — Active Shredding & Compression -> Burst into Fragments
      if (it.stage === 'crusherShred') {
        if (!crusherOn) continue;

        crusher.triggerShredPulse();
        it.shredProgress = Math.min(1, it.shredProgress + dt / 0.72);
        const p = it.shredProgress;

        // Pull into dual-shaft biting zone (-4.35 -> -3.48)
        pos.x = THREE.MathUtils.lerp(-4.35, -3.48, p);
        pos.z = Math.sin(elapsed * 54 + i) * 0.028 * (1 - p);
        pos.y =
          THREE.MathUtils.lerp(1.3, 1.24, p) +
          Math.abs(Math.sin(elapsed * 42 + i)) * 0.028 * (1 - p);

        // Non-uniform deformation & compression before splitting into shards
        const sx = THREE.MathUtils.lerp(1.0, 0.36, p);
        const sy = THREE.MathUtils.lerp(1.0, 0.24, p);
        const sz =
          THREE.MathUtils.lerp(1.0, 0.56, p) + Math.sin(p * Math.PI) * 0.14;
        it.mesh.scale.set(sx, sy, sz);
        it.mesh.rotation.y += dt * 5.2;
        it.mesh.rotation.x = Math.sin(elapsed * 38 + i) * 0.28;

        if (!it.midBurstSpawned && p >= 0.45) {
          it.midBurstSpawned = true;
          spawnParticles(pos.x, 1.32, 0, it.category, 4);
        }

        // Tahap C: Replace whole crushed mesh with shredded 3D fragments
        if (p >= 1) {
          const oldMesh = it.mesh;
          const cluster = createShreddedWasteCluster(
            it.category,
            materials,
            it.wasteId,
            it.variantName
          );
          cluster.root.position.set(-3.45, 1.24, 0);
          wasteGroup.add(cluster.root);

          spawnParticles(-3.45, 1.28, 0, it.category, 8);

          wasteGroup.remove(oldMesh);
          disposeWasteObject(oldMesh);
          if (onItemReplaced) {
            onItemReplaced(oldMesh, cluster.root);
          } else if (onItemRemoved) {
            onItemRemoved(oldMesh);
          }

          it.mesh = cluster.root;
          it.fragments = cluster.fragments;
          it.stage = 'crusherExit';
        }
        continue;
      }

      // 5. Tahap D — Fragments Exiting Crusher onto Discharge Chute (-3.45 -> -2.2)
      if (it.stage === 'crusherExit') {
        if (!crusherOn) continue;

        pos.x += dt * (SPEED * 0.85);
        const t = THREE.MathUtils.clamp((pos.x - -3.45) / 1.25, 0, 1);
        pos.y = THREE.MathUtils.lerp(1.24, 1.15, t);
        updateFragments(it, dt, 'crusherExit');

        if (pos.x >= -2.2) {
          pos.x = -2.2;
          pos.y = 1.15;
          it.stage = 'transfer';
        }
        continue;
      }

      // 6. Transfer Conveyor (-2.2 -> +2.2)
      if (it.stage === 'transfer') {
        if (!conveyorOn) continue;
        if (pos.x >= 2.0 && !sorterOn) continue; // Interlock pause before Sorter
        if (isBlockedByAhead(it, 0.88)) continue;

        pos.x += dt * SPEED;
        pos.y = 1.15;
        updateFragments(it, dt, 'belt');
        if (pos.x >= 2.2) {
          it.stage = 'sorter';
        }
        continue;
      }

      // 7. Optical Sorting Machine (+2.2 -> diverter point)
      if (it.stage === 'sorter') {
        if (!sorterOn || !conveyorOn) continue;
        if (isBlockedByAhead(it, 0.85)) continue;

        pos.x += dt * SPEED;
        pos.y = 1.15;
        updateFragments(it, dt, 'belt');

        if (!it.scanned && pos.x >= 3.4) {
          it.scanned = true;
          sorter.flashCategory(it.category);
        }

        if (it.category === 'plastic' && pos.x >= 4.85) {
          it.stage = 'divert';
          it.divertProgress = 0;
          it.startX = 4.85;
          it.startZ = pos.z;
          it.endX = 4.85;
          it.endZ = -3.6;
          if (!it.diverted) {
            it.diverted = true;
            sorter.triggerDiverter('plastic');
          }
        } else if (it.category === 'paper' && pos.x >= 6.05) {
          it.stage = 'divert';
          it.divertProgress = 0;
          it.startX = 6.05;
          it.startZ = pos.z;
          it.endX = 6.05;
          it.endZ = 3.6;
          if (!it.diverted) {
            it.diverted = true;
            sorter.triggerDiverter('paper');
          }
        } else if (it.category === 'metal' && pos.x >= 6.6) {
          it.stage = 'outfeed';
        }
        continue;
      }

      // 8. Orthogonal 90-Degree Pneumatic Cross-Chute
      if (it.stage === 'divert') {
        if (!conveyorOn) continue;
        it.divertProgress = Math.min(1, it.divertProgress + dt * 1.05);
        const t = it.divertProgress;
        pos.x = THREE.MathUtils.lerp(it.startX, it.endX, t);
        pos.z = THREE.MathUtils.lerp(it.startZ, it.endZ, t);
        pos.y = THREE.MathUtils.lerp(1.15, 1.1, t);
        updateFragments(it, dt, 'divert');
        if (t >= 1) {
          pos.y = 1.1;
          it.stage = 'outfeed';
        }
        continue;
      }

      // 9. Outfeed Branch Conveyor -> edge at x = 11.0
      if (it.stage === 'outfeed') {
        if (!conveyorOn) continue;
        pos.x += dt * SPEED;
        pos.y = THREE.MathUtils.lerp(pos.y, 1.1, Math.min(1, dt * 10));
        updateFragments(it, dt, 'belt');
        if (pos.x >= 11.0) {
          it.stage = 'dropBin';
          it.binDropProgress = 0;
          it.dropStartX = pos.x;
        }
        continue;
      }

      // 10. Parabolic Fragment Cascade into Collection Bin (x = 11.0 -> 12.25, clearing bin rim y = 0.90)
      if (it.stage === 'dropBin') {
        it.binDropProgress = Math.min(1, it.binDropProgress + dt * 1.85);
        const t = it.binDropProgress;
        pos.x = THREE.MathUtils.lerp(it.dropStartX, 12.25, t);
        pos.y = 1.1 + 0.12 * Math.sin(t * Math.PI) - 0.68 * t * t;

        if (it.fragments) {
          for (const frag of it.fragments) {
            const ft = THREE.MathUtils.clamp((t - frag.dropDelay) / 0.78, 0, 1);
            frag.mesh.position.y =
              frag.restY + 0.08 * Math.sin(ft * Math.PI) - 0.35 * ft * ft;
            frag.mesh.rotation.x += frag.rotX * 0.5 * dt;
            frag.mesh.rotation.z += frag.rotZ * 0.5 * dt;
            frag.mesh.scale.multiplyScalar(1 - dt * 0.35);
          }
        }

        if (t >= 1) {
          stats[it.category] += 1;
          stats.total += 1;
          containers.bins[it.category].addItem();

          wasteGroup.remove(it.mesh);
          if (onItemRemoved) onItemRemoved(it.mesh);
          items.splice(i, 1);
          notify();
        }
      }
    }
  }

  updateMachineIndicators();
  notify();

  return {
    wasteGroup,
    getState() {
      return {
        simState,
        conveyorOn,
        crusherOn,
        sorterOn,
        stats: { ...stats }
      };
    },
    start() {
      simState = 'RUNNING';
      if (items.length === 0) {
        spawnWaste();
        spawnTimer = 1.8;
      }
      updateMachineIndicators();
      notify();
    },
    pause() {
      if (simState === 'RUNNING') {
        simState = 'PAUSED';
        updateMachineIndicators();
        notify();
      }
    },
    resume() {
      if (simState === 'PAUSED' || simState === 'IDLE') {
        simState = 'RUNNING';
        updateMachineIndicators();
        notify();
      }
    },
    reset() {
      for (const it of items) {
        wasteGroup.remove(it.mesh);
        disposeWasteObject(it.mesh);
        if (onItemRemoved) onItemRemoved(it.mesh);
      }
      items.length = 0;

      for (const p of particles) {
        particleGroup.remove(p.mesh);
      }
      particles.length = 0;

      stats.incoming = 0;
      stats.plastic = 0;
      stats.metal = 0;
      stats.paper = 0;
      stats.total = 0;

      conveyorOn = true;
      crusherOn = true;
      sorterOn = true;
      simState = 'IDLE';
      spawnTimer = 0.8;
      containers.resetAll();
      updateMachineIndicators();
      notify();
    },
    toggleConveyor() {
      conveyorOn = !conveyorOn;
      updateMachineIndicators();
      notify();
    },
    toggleCrusher() {
      crusherOn = !crusherOn;
      updateMachineIndicators();
      notify();
    },
    toggleSorter() {
      sorterOn = !sorterOn;
      updateMachineIndicators();
      notify();
    },
    addWaste(category) {
      spawnWaste(category);
    },
    update(dt) {
      elapsed += dt;
      containers.update(dt);

      if (simState !== 'RUNNING') return;

      const beltActive = conveyorOn;
      conveyors.infeed.update(dt, beltActive, SPEED);
      conveyors.transfer.update(dt, beltActive, SPEED);
      conveyors.outPlastic.update(dt, beltActive, SPEED);
      conveyors.outMetal.update(dt, beltActive, SPEED);
      conveyors.outPaper.update(dt, beltActive, SPEED);

      crusher.update(dt, crusherOn, elapsed);
      sorter.update(dt, sorterOn && conveyorOn, elapsed);

      if (conveyorOn) {
        spawnTimer -= dt;
        if (spawnTimer <= 0) {
          if (!hasItemNearInfeed() && items.length < MAX_ACTIVE_ITEMS) {
            spawnWaste();
          }
          spawnTimer = 2.25;
        }
      }

      updateItems(dt);
      updateParticles(dt);
    }
  };
}
