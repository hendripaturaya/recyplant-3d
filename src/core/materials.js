import * as THREE from 'three';
import {
  createConcreteFloorTexture,
  createCorrugatedWallTexture,
  createHazardStripeTexture
} from './textures.js';

export function createMaterialLibrary() {
  const concreteTex = createConcreteFloorTexture();
  const corrugatedTex = createCorrugatedWallTexture();
  const hazardTex = createHazardStripeTexture(6);

  return {
    concreteFloor: new THREE.MeshStandardMaterial({
      map: concreteTex,
      roughness: 0.88,
      metalness: 0.06
    }),
    corrugatedWall: new THREE.MeshStandardMaterial({
      map: corrugatedTex,
      roughness: 0.58,
      metalness: 0.42
    }),
    structuralSteel: new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.48,
      metalness: 0.72
    }),
    darkSteel: new THREE.MeshStandardMaterial({
      color: 0x1e2530,
      roughness: 0.42,
      metalness: 0.78
    }),
    brushedSteel: new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      roughness: 0.3,
      metalness: 0.88
    }),
    chrome: new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.14,
      metalness: 0.96
    }),
    galvanizedSteel: new THREE.MeshStandardMaterial({
      color: 0x7c8798,
      roughness: 0.38,
      metalness: 0.82
    }),
    industrialBlue: new THREE.MeshStandardMaterial({
      color: 0x1e40af,
      roughness: 0.42,
      metalness: 0.35
    }),
    navyMachine: new THREE.MeshStandardMaterial({
      color: 0x1e3a5f,
      roughness: 0.44,
      metalness: 0.48
    }),
    safetyOrange: new THREE.MeshStandardMaterial({
      color: 0xea580c,
      roughness: 0.38,
      metalness: 0.25
    }),
    safetyYellow: new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      roughness: 0.38,
      metalness: 0.2
    }),
    recycleGreen: new THREE.MeshStandardMaterial({
      color: 0x15803d,
      roughness: 0.45,
      metalness: 0.25
    }),
    hazardStripe: new THREE.MeshStandardMaterial({
      map: hazardTex,
      roughness: 0.5,
      metalness: 0.15
    }),
    rubberDark: new THREE.MeshStandardMaterial({
      color: 0x181a1e,
      roughness: 0.9,
      metalness: 0.04
    }),
    plasticPET: new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      roughness: 0.14,
      metalness: 0.05,
      transmission: 0.45,
      transparent: true,
      opacity: 0.88,
      ior: 1.48
    }),
    plasticHDPE: new THREE.MeshStandardMaterial({
      color: 0x2563eb,
      roughness: 0.36,
      metalness: 0.05
    }),
    scrapMetal: new THREE.MeshStandardMaterial({
      color: 0xb0bac5,
      roughness: 0.26,
      metalness: 0.92
    }),
    copperScrap: new THREE.MeshStandardMaterial({
      color: 0xc2703d,
      roughness: 0.32,
      metalness: 0.88
    }),
    cardboard: new THREE.MeshStandardMaterial({
      color: 0xb98b58,
      roughness: 0.88,
      metalness: 0.02
    }),
    paperWhite: new THREE.MeshStandardMaterial({
      color: 0xdbe2ea,
      roughness: 0.85,
      metalness: 0.02
    }),
    glassWindow: new THREE.MeshPhysicalMaterial({
      color: 0xbae6fd,
      roughness: 0.08,
      metalness: 0.1,
      transparent: true,
      opacity: 0.32
    })
  };
}
