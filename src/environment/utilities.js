import * as THREE from 'three';
import { createSignTexture } from '../core/textures.js';

function createFlange(radius, mat) {
  return new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 1.24, radius * 1.24, 0.06, 16),
    mat
  );
}

function createPipeValve(matWheel, matBody) {
  const valve = new THREE.Group();
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.03, 0.03, 0.24, 8),
    matBody
  );
  stem.position.y = 0.12;
  valve.add(stem);

  const wheel = new THREE.Mesh(
    new THREE.TorusGeometry(0.14, 0.025, 8, 16),
    matWheel
  );
  wheel.rotation.x = Math.PI / 2;
  wheel.position.y = 0.24;
  valve.add(wheel);

  return valve;
}

function createSafetySign(options, materials) {
  const signGroup = new THREE.Group();
  const tex = createSignTexture(options);

  const board = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 0.78, 0.05),
    materials.darkSteel
  );
  board.castShadow = true;
  signGroup.add(board);

  const faceMat = new THREE.MeshStandardMaterial({
    map: tex,
    roughness: 0.35,
    metalness: 0.1
  });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(1.44, 0.72), faceMat);
  face.position.z = 0.027;
  signGroup.add(face);

  return signGroup;
}

export function createFactoryUtilities(scene, materials) {
  const utilitiesGroup = new THREE.Group();
  utilitiesGroup.name = 'IndustrialUtilities';

  // 1. Cyclone Dust Separator Unit (near back-left)
  const cycloneGroup = new THREE.Group();
  cycloneGroup.position.set(-4.2, 0, -6.4);
  cycloneGroup.userData.selectable = {
    id: 'dust-cyclone',
    name: 'Unit Siklon Penangkap Debu (Dust Collector)',
    category: 'Utilitas & Filtrasi Udara',
    description:
      'Menghisap debu dan partikel halus dari ruang pencacah (Crusher) dan terowongan pemilah melalui jaringan pipa ducting galvanis.',
    specs: {
      Kapasitas: '4.500 m³/jam',
      Filter: 'Baghouse + Siklon Sentrifugal',
      Daya: '11 kW Blower'
    }
  };

  // Support legs
  for (const [lx, lz] of [
    [-0.75, -0.75],
    [0.75, -0.75],
    [-0.75, 0.75],
    [0.75, 0.75]
  ]) {
    const leg = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 3.0, 0.14),
      materials.structuralSteel
    );
    leg.position.set(lx, 1.5, lz);
    leg.castShadow = true;
    cycloneGroup.add(leg);
  }

  // Conical lower hopper
  const cone = new THREE.Mesh(
    new THREE.CylinderGeometry(0.95, 0.25, 1.8, 20),
    materials.industrialBlue
  );
  cone.position.y = 2.5;
  cone.castShadow = true;
  cycloneGroup.add(cone);

  // Dust collection drum beneath cone
  const drum = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.45, 0.95, 16),
    materials.safetyYellow
  );
  drum.position.y = 0.55;
  drum.castShadow = true;
  cycloneGroup.add(drum);

  // Upper cylindrical chamber
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.95, 0.95, 2.2, 20),
    materials.industrialBlue
  );
  body.position.y = 4.5;
  body.castShadow = true;
  cycloneGroup.add(body);

  // Flange ring & top blower
  const flange = createFlange(0.96, materials.darkSteel);
  flange.position.y = 3.4;
  cycloneGroup.add(flange);

  const exhaustPipe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.28, 2.6, 16),
    materials.galvanizedSteel
  );
  exhaustPipe.position.y = 6.7;
  exhaustPipe.castShadow = true;
  cycloneGroup.add(exhaustPipe);

  utilitiesGroup.add(cycloneGroup);

  // 2. Overhead Dust Extraction Ducting from Crusher & Sorter to Cyclone
  const ductGroup = new THREE.Group();
  ductGroup.userData.selectable = {
    id: 'industrial-piping',
    name: 'Jaringan Pipa & Ducting Industri',
    category: 'Utilitas Pabrik',
    description:
      'Sistem perpipaan terintegrasi meliputi ducting penghisap debu galvanis, jalur udara bertekanan (biru), hidrolik (kuning), dan air pendingin (hijau).',
    specs: {
      TekananUdara: '6.5 Bar (Pneumatic)',
      DiameterDuct: '360 mm Galvanized',
      Katup: 'Manual Gate & Ball Valve'
    }
  };

  // Vertical riser centered directly on Crusher world origin (-3.85, y, 0)
  const crusherRiser = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.18, 2.48, 14),
    materials.galvanizedSteel
  );
  crusherRiser.position.set(-3.85, 4.02, 0);
  crusherRiser.castShadow = true;
  ductGroup.add(crusherRiser);

  // Sealed elbow joint at top of Crusher riser
  const crusherElbow = new THREE.Mesh(
    new THREE.SphereGeometry(0.21, 14, 12),
    materials.darkSteel
  );
  crusherElbow.position.set(-3.85, 5.15, 0);
  ductGroup.add(crusherElbow);

  // Horizontal duct from Crusher center (z = 0) to cyclone header along Z
  const crusherToCyclone = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.18, 6.18, 14),
    materials.galvanizedSteel
  );
  crusherToCyclone.rotation.x = Math.PI / 2;
  crusherToCyclone.position.set(-3.85, 5.15, -2.92);
  crusherToCyclone.castShadow = true;
  ductGroup.add(crusherToCyclone);

  // Sorter plenum collar + riser connecting flush to scanner hood (y = 2.38)
  const sorterPlenum = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.34, 0.32, 14),
    materials.structuralSteel
  );
  sorterPlenum.position.set(3.4, 2.5, 0);
  ductGroup.add(sorterPlenum);

  const sorterRiser = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.16, 2.75, 14),
    materials.galvanizedSteel
  );
  sorterRiser.position.set(3.4, 3.92, 0);
  ductGroup.add(sorterRiser);

  const sorterBranchZ = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.16, 5.7, 14),
    materials.galvanizedSteel
  );
  sorterBranchZ.rotation.x = Math.PI / 2;
  sorterBranchZ.position.set(3.4, 5.15, -2.75);
  ductGroup.add(sorterBranchZ);

  const mainHeaderX = new THREE.Mesh(
    new THREE.CylinderGeometry(0.2, 0.2, 7.6, 14),
    materials.galvanizedSteel
  );
  mainHeaderX.rotation.z = Math.PI / 2;
  mainHeaderX.position.set(-0.2, 5.15, -5.65);
  ductGroup.add(mainHeaderX);

  // Tangential cyclone inlet box connecting main duct into cyclone body
  const cycloneInlet = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.44, 0.85),
    materials.industrialBlue
  );
  cycloneInlet.position.set(-3.45, 5.15, -5.95);
  ductGroup.add(cycloneInlet);

  // Duct flange joints
  for (const [fx, fy, fz, rotX, rotZ] of [
    [-3.85, 2.86, 0, 0, 0],
    [-3.85, 5.15, -1.6, Math.PI / 2, 0],
    [3.4, 2.7, 0, 0, 0],
    [0.0, 5.15, -5.65, 0, Math.PI / 2]
  ]) {
    const fl = createFlange(0.2, materials.darkSteel);
    fl.position.set(fx, fy, fz);
    if (rotX) fl.rotation.x = rotX;
    if (rotZ) fl.rotation.z = rotZ;
    ductGroup.add(fl);
  }

  // 3. Back Wall Color-Coded Utility Pipes + Valves
  const pipeSpecs = [
    { y: 2.55, mat: materials.industrialBlue },
    { y: 2.95, mat: materials.safetyYellow },
    { y: 3.35, mat: materials.recycleGreen }
  ];
  for (const p of pipeSpecs) {
    const pipe = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.08, 32, 12),
      p.mat
    );
    pipe.rotation.z = Math.PI / 2;
    pipe.position.set(0, p.y, -11.15);
    pipe.castShadow = true;
    ductGroup.add(pipe);

    // Pipe clamp brackets & valves
    for (let x = -12; x <= 12; x += 6) {
      const clamp = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 0.22, 0.28),
        materials.darkSteel
      );
      clamp.position.set(x, p.y, -11.24);
      ductGroup.add(clamp);
    }

    const valve = createPipeValve(materials.safetyOrange, materials.brushedSteel);
    valve.position.set(-7.2, p.y, -11.15);
    valve.rotation.x = Math.PI / 2;
    ductGroup.add(valve);
  }

  utilitiesGroup.add(ductGroup);

  // 4. Overhead Cable Tray from Control Panel to Machines
  const trayGroup = new THREE.Group();
  const trayBridge = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.08, 5.8),
    materials.galvanizedSteel
  );
  trayBridge.position.set(-1.0, 4.3, 2.9);
  trayGroup.add(trayBridge);

  const traySpine = new THREE.Mesh(
    new THREE.BoxGeometry(8.5, 0.08, 0.32),
    materials.galvanizedSteel
  );
  traySpine.position.set(0.0, 4.3, 0.0);
  trayGroup.add(traySpine);

  const trayPost = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 4.3, 0.12),
    materials.structuralSteel
  );
  trayPost.position.set(-1.0, 2.15, 5.4);
  trayPost.castShadow = true;
  trayGroup.add(trayPost);
  utilitiesGroup.add(trayGroup);

  // 5. K3 Safety Signage around the plant
  const signsData = [
    {
      pos: [-14.2, 2.35, -11.28],
      rotY: 0,
      opts: {
        title: 'UTAMAKAN K3',
        subtitle: 'WAJIB HELM & SEPATU SAFETY',
        bgColor: '#1d4ed8',
        textColor: '#ffffff',
        borderColor: '#f8fafc',
        badge: 'K3'
      }
    },
    {
      pos: [-3.85, 3.15, -2.0],
      rotY: 0,
      opts: {
        title: 'AWAS CRUSHER',
        subtitle: 'PISAU BERPUTAR - JANGAN SENTUH',
        bgColor: '#f59e0b',
        textColor: '#111827',
        borderColor: '#111827',
        badge: '!'
      }
    },
    {
      pos: [3.6, 3.25, -2.0],
      rotY: 0,
      opts: {
        title: 'AREA PENYORTIRAN',
        subtitle: 'SENSOR OPTIK & PNEUMATIK',
        bgColor: '#0f172a',
        textColor: '#38bdf8',
        borderColor: '#38bdf8',
        badge: 'i'
      }
    },
    {
      pos: [17.28, 2.7, 6.2],
      rotY: -Math.PI / 2,
      opts: {
        title: 'JALUR EVAKUASI',
        subtitle: 'EMERGENCY EXIT ->',
        bgColor: '#15803d',
        textColor: '#ffffff',
        borderColor: '#ffffff',
        badge: '>'
      }
    }
  ];

  for (const s of signsData) {
    const sign = createSafetySign(s.opts, materials);
    sign.position.set(...s.pos);
    sign.rotation.y = s.rotY;

    // Add stanchion post for floor-area signs
    if (s.pos[2] > -5 && s.pos[0] < 15) {
      const post = new THREE.Mesh(
        new THREE.CylinderGeometry(0.04, 0.04, s.pos[1], 8),
        materials.safetyYellow
      );
      post.position.set(0, -s.pos[1] / 2, -0.04);
      sign.add(post);

      const base = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.25, 0.06, 12),
        materials.darkSteel
      );
      base.position.set(0, -s.pos[1] + 0.03, -0.04);
      sign.add(base);
    }

    sign.userData.selectable = {
      id: `safety-sign-${s.opts.title}`,
      name: `Rambu Keselamatan: ${s.opts.title}`,
      category: 'Keselamatan Kerja (K3)',
      description: s.opts.subtitle,
      specs: {
        Standar: 'ISO 7010 Industrial Safety',
        Material: 'Plat Aluminium Reflektif'
      }
    };

    utilitiesGroup.add(sign);
  }

  scene.add(utilitiesGroup);
  return utilitiesGroup;
}
