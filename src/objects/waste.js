import * as THREE from 'three';

let wasteCounter = 1;
let sharedGeos = null;

function getSharedGeometries() {
  if (sharedGeos) return sharedGeos;

  sharedGeos = {
    // Plastic fragments (flat jagged flakes, thin curved strips, cap ring chips)
    plasticFlake: new THREE.BoxGeometry(0.11, 0.022, 0.085),
    plasticShard: new THREE.TetrahedronGeometry(0.068, 0),
    plasticRing: new THREE.CylinderGeometry(0.042, 0.046, 0.026, 8),

    // Metal fragments (crumpled nuggets, sheared plates, flange/pipe scraps)
    metalChunk: new THREE.DodecahedronGeometry(0.056, 0),
    metalStrip: new THREE.BoxGeometry(0.12, 0.026, 0.058),
    metalRing: new THREE.TorusGeometry(0.042, 0.015, 6, 10),

    // Paper & cardboard fragments (torn strips, square scraps, crumpled wads)
    paperStrip: new THREE.BoxGeometry(0.14, 0.016, 0.078),
    paperSquare: new THREE.BoxGeometry(0.095, 0.018, 0.092),
    paperWad: new THREE.IcosahedronGeometry(0.052, 0),

    // Micro-burst debris particle
    particleChip: new THREE.OctahedronGeometry(0.024, 0)
  };

  return sharedGeos;
}

function createPlasticBottle(materials) {
  const g = new THREE.Group();

  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.11, 0.34, 14),
    materials.plasticPET
  );
  body.position.y = 0.17;
  body.castShadow = true;
  g.add(body);

  const label = new THREE.Mesh(
    new THREE.CylinderGeometry(0.113, 0.113, 0.14, 14),
    materials.paperWhite
  );
  label.position.y = 0.16;
  g.add(label);

  const shoulder = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.11, 0.08, 14),
    materials.plasticPET
  );
  shoulder.position.y = 0.38;
  g.add(shoulder);

  const cap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.048, 0.048, 0.045, 12),
    materials.plasticHDPE
  );
  cap.position.y = 0.44;
  g.add(cap);

  g.rotation.z = Math.PI / 2 - 0.15;
  g.position.y = 0.11;
  return g;
}

function createPlasticJerrycan(materials) {
  const g = new THREE.Group();

  const tank = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.32, 0.2),
    materials.plasticHDPE
  );
  tank.position.y = 0.16;
  tank.castShadow = true;
  g.add(tank);

  const handle = new THREE.Mesh(
    new THREE.TorusGeometry(0.06, 0.022, 8, 12, Math.PI),
    materials.plasticHDPE
  );
  handle.position.set(-0.04, 0.32, 0);
  g.add(handle);

  const cap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.042, 0.042, 0.05, 12),
    materials.safetyOrange
  );
  cap.position.set(0.08, 0.345, 0);
  g.add(cap);

  return g;
}

function createMetalCan(materials) {
  const g = new THREE.Group();

  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.105, 0.105, 0.28, 16),
    materials.scrapMetal
  );
  body.position.y = 0.14;
  body.castShadow = true;
  g.add(body);

  for (const ry of [0.02, 0.26]) {
    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(0.102, 0.014, 8, 16),
      materials.chrome
    );
    rim.rotation.x = Math.PI / 2;
    rim.position.y = ry;
    g.add(rim);
  }

  const band = new THREE.Mesh(
    new THREE.CylinderGeometry(0.107, 0.107, 0.09, 16),
    materials.safetyOrange
  );
  band.position.y = 0.15;
  g.add(band);

  return g;
}

function createMetalFlangeScrap(materials) {
  const g = new THREE.Group();

  const pipe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.075, 0.075, 0.32, 14),
    materials.scrapMetal
  );
  pipe.rotation.z = Math.PI / 2;
  pipe.position.y = 0.12;
  pipe.castShadow = true;
  g.add(pipe);

  for (const fx of [-0.14, 0.14]) {
    const flange = new THREE.Mesh(
      new THREE.CylinderGeometry(0.125, 0.125, 0.04, 14),
      materials.brushedSteel
    );
    flange.rotation.z = Math.PI / 2;
    flange.position.set(fx, 0.12, 0);
    flange.castShadow = true;
    g.add(flange);
  }

  const copperRing = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09, 0.09, 0.07, 14),
    materials.copperScrap
  );
  copperRing.rotation.z = Math.PI / 2;
  copperRing.position.y = 0.12;
  g.add(copperRing);

  return g;
}

function createCardboardBox(materials) {
  const g = new THREE.Group();

  const box = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.25, 0.28),
    materials.cardboard
  );
  box.position.y = 0.125;
  box.castShadow = true;
  box.receiveShadow = true;
  g.add(box);

  const tape = new THREE.Mesh(
    new THREE.BoxGeometry(0.365, 0.015, 0.06),
    materials.safetyYellow
  );
  tape.position.y = 0.252;
  g.add(tape);

  const label = new THREE.Mesh(
    new THREE.PlaneGeometry(0.12, 0.08),
    materials.paperWhite
  );
  label.position.set(0.06, 0.14, 0.142);
  g.add(label);

  return g;
}

function createPaperBundle(materials) {
  const g = new THREE.Group();

  for (let i = 0; i < 4; i++) {
    const sheet = new THREE.Mesh(
      new THREE.BoxGeometry(0.34, 0.042, 0.24),
      i % 2 === 0 ? materials.paperWhite : materials.cardboard
    );
    sheet.position.y = 0.025 + i * 0.044;
    sheet.rotation.y = (i - 1.5) * 0.04;
    sheet.castShadow = true;
    g.add(sheet);
  }

  for (const sx of [-0.09, 0.09]) {
    const strap = new THREE.Mesh(
      new THREE.BoxGeometry(0.022, 0.19, 0.255),
      materials.recycleGreen
    );
    strap.position.set(sx, 0.095, 0);
    g.add(strap);
  }

  return g;
}

const CATEGORY_META = {
  plastic: {
    label: 'Plastik (PET / HDPE)',
    weight: '0.45 kg',
    route: 'Jalur 1 — Kontainer Plastik (Biru)'
  },
  metal: {
    label: 'Logam (Aluminium / Baja)',
    weight: '1.25 kg',
    route: 'Jalur 2 — Kontainer Logam (Oranye)'
  },
  paper: {
    label: 'Kertas & Kardus (OCC)',
    weight: '0.80 kg',
    route: 'Jalur 3 — Kontainer Kertas (Hijau)'
  }
};

export function createWasteMesh(category, materials) {
  const idNum = wasteCounter++;
  const variant = Math.random() < 0.5 ? 0 : 1;

  let inner;
  let variantName;

  if (category === 'plastic') {
    if (variant === 0) {
      inner = createPlasticBottle(materials);
      variantName = 'Botol PET Daur Ulang';
    } else {
      inner = createPlasticJerrycan(materials);
      variantName = 'Jerigen HDPE Industri';
    }
  } else if (category === 'metal') {
    if (variant === 0) {
      inner = createMetalCan(materials);
      variantName = 'Kaleng Aluminium';
    } else {
      inner = createMetalFlangeScrap(materials);
      variantName = 'Scrap Pipa & Flensa Baja';
    }
  } else {
    if (variant === 0) {
      inner = createCardboardBox(materials);
      variantName = 'Kardus Bergelombang (OCC)';
    } else {
      inner = createPaperBundle(materials);
      variantName = 'Bundel Kertas Terikat';
    }
  }

  const root = new THREE.Group();
  root.add(inner);

  const meta = CATEGORY_META[category];
  root.userData.wasteId = idNum;
  root.userData.variantName = variantName;
  root.userData.selectable = {
    id: `waste-${idNum}`,
    name: `${variantName} #${idNum}`,
    category: `Sampah ${meta.label}`,
    description: `Material masuk menuju proses pencacahan dan pemilahan otomatis menuju ${meta.route}.`,
    specs: {
      Kategori: meta.label,
      EstimasiMassa: meta.weight,
      TargetJalur: meta.route,
      Status: 'Utuh (Menunggu Crusher)'
    }
  };

  return root;
}

export function createShreddedWasteCluster(category, materials, wasteId = 0, variantName = '') {
  const geos = getSharedGeometries();
  const root = new THREE.Group();

  let palette;
  if (category === 'plastic') {
    palette = [
      { geo: geos.plasticFlake, mat: materials.plasticPET },
      { geo: geos.plasticShard, mat: materials.plasticHDPE },
      { geo: geos.plasticFlake, mat: materials.plasticHDPE },
      { geo: geos.plasticRing, mat: materials.plasticPET },
      { geo: geos.plasticShard, mat: materials.paperWhite }
    ];
  } else if (category === 'metal') {
    palette = [
      { geo: geos.metalChunk, mat: materials.scrapMetal },
      { geo: geos.metalStrip, mat: materials.chrome },
      { geo: geos.metalStrip, mat: materials.safetyOrange },
      { geo: geos.metalRing, mat: materials.brushedSteel },
      { geo: geos.metalChunk, mat: materials.copperScrap }
    ];
  } else {
    palette = [
      { geo: geos.paperStrip, mat: materials.cardboard },
      { geo: geos.paperSquare, mat: materials.paperWhite },
      { geo: geos.paperWad, mat: materials.cardboard },
      { geo: geos.paperStrip, mat: materials.paperWhite },
      { geo: geos.paperSquare, mat: materials.recycleGreen }
    ];
  }

  const fragmentCount = 8;
  const fragments = [];

  for (let i = 0; i < fragmentCount; i++) {
    const pick = palette[i % palette.length];
    const mesh = new THREE.Mesh(pick.geo, pick.mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    // Varied scale per piece so fragments look naturally irregular
    const s = 0.72 + Math.random() * 0.58;
    mesh.scale.set(
      s * (0.85 + Math.random() * 0.35),
      s * (0.65 + Math.random() * 0.45),
      s * (0.85 + Math.random() * 0.35)
    );

    // Start tightly packed inside the crusher outlet, then burst outward onto belt
    const angle = (i / fragmentCount) * Math.PI * 2 + Math.random() * 0.4;
    const spreadR = 0.14 + Math.random() * 0.18;

    mesh.position.set(
      (Math.random() - 0.5) * 0.12,
      0.08 + Math.random() * 0.14,
      (Math.random() - 0.5) * 0.14
    );
    mesh.rotation.set(
      Math.random() * Math.PI,
      Math.random() * Math.PI,
      Math.random() * Math.PI
    );

    root.add(mesh);

    fragments.push({
      mesh,
      vx: Math.cos(angle) * spreadR * 1.6 + (Math.random() - 0.5) * 0.35,
      vy: 0.45 + Math.random() * 0.75,
      vz: Math.sin(angle) * spreadR * 2.1,
      rotX: (Math.random() - 0.5) * 9.0,
      rotY: (Math.random() - 0.5) * 9.0,
      rotZ: (Math.random() - 0.5) * 9.0,
      restY: 0.028 + (i % 3) * 0.012,
      settled: false,
      dropDelay: (i / fragmentCount) * 0.22
    });
  }

  const meta = CATEGORY_META[category];
  root.userData.selectable = {
    id: `waste-shredded-${wasteId}`,
    name: `Serpihan ${variantName || meta.label} #${wasteId}`,
    category: `Hasil Cacahan — ${meta.label}`,
    description: `Sampah telah dicacah oleh Dual-Shaft Crusher menjadi ${fragmentCount} fragmen kecil dan sedang menuju ${meta.route}.`,
    specs: {
      Kategori: meta.label,
      JumlahFragmen: `${fragmentCount} potongan`,
      EstimasiMassa: meta.weight,
      TargetJalur: meta.route,
      Status: 'Tercacah (Shredded)'
    }
  };

  return { root, fragments };
}

export function createDebrisParticle(category, materials) {
  const geos = getSharedGeometries();
  let mat = materials.paperWhite;
  if (category === 'plastic') mat = materials.plasticPET;
  else if (category === 'metal') mat = materials.chrome;
  else if (category === 'paper') mat = materials.cardboard;

  const mesh = new THREE.Mesh(geos.particleChip, mat);
  return mesh;
}

export function disposeWasteObject(root) {
  if (!root) return;
  const sharedSet = sharedGeos ? new Set(Object.values(sharedGeos)) : null;
  root.traverse((obj) => {
    if (obj.isMesh && obj.geometry) {
      if (!sharedSet || !sharedSet.has(obj.geometry)) {
        obj.geometry.dispose();
      }
    }
  });
}
