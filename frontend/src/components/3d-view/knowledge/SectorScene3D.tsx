"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

THREE.Cache.enabled = true;

type Placement = {
  path: string;
  x: number;
  y: number;
  z: number;
  ry?: number;
  scale?: number;
  tint?: string;
};

type CharacterConfig = {
  x: number;
  z: number;
  shirt: string;
  skin?: string;
};

type SectorScene = {
  bg: string;
  wall: string;
  floor: string;
  ambient: string;
  sun: string;
  fill: string;
  placements: Placement[];
  character?: CharacterConfig;
};

const DEFAULT_SLUG = "software-development";
// Tight zoom so the desk scene fills the card — was 3.6 (everything looked tiny)
const CAMERA_FRUSTUM = 1.72;

const MODEL_CACHE = new Map<string, Promise<THREE.Group | null>>();
const SPACE_KIT_TEXTURE_MODELS = new Set([
  "/models/cables.glb",
  "/models/corridor.glb",
  "/models/floorTile.glb",
  "/models/gateDoor.glb",
  "/models/roomLarge.glb",
  "/models/roomSmall.glb",
  "/models/wall.glb",
  "/models/wallWindow.glb",
]);
const INDUSTRIAL_KIT_TEXTURE_MODELS = new Set([
  "/models/buildingA.glb",
  "/models/tank.glb",
]);

function resolveKitTextureUrl(modelPath: string, requestedUrl: string) {
  const normalized = requestedUrl.replace(/\\/g, "/");
  if (
    normalized.startsWith("blob:") ||
    normalized.startsWith("data:") ||
    normalized.startsWith("http://") ||
    normalized.startsWith("https://")
  ) {
    return requestedUrl;
  }
  const filename = normalized.split("/").pop();
  if (!filename) return requestedUrl;

  let kitModelsBase: string | null = null;
  if (SPACE_KIT_TEXTURE_MODELS.has(modelPath)) {
    kitModelsBase = "/models/space-kit/Models";
  } else if (INDUSTRIAL_KIT_TEXTURE_MODELS.has(modelPath)) {
    kitModelsBase = "/models/industrial-kit/Models";
  }
  if (!kitModelsBase) return requestedUrl;
  if (filename === "colormap.png") return `${kitModelsBase}/GLB format/Textures/${filename}`;
  if (/^variation-[a-z]\.png$/i.test(filename)) return `${kitModelsBase}/Textures/${filename}`;
  return requestedUrl;
}

async function loadGLB(path: string): Promise<THREE.Group | null> {
  if (!MODEL_CACHE.has(path)) {
    const manager = new THREE.LoadingManager();
    manager.setURLModifier((url) => resolveKitTextureUrl(path, url));
    const loader = new GLTFLoader(manager);
    MODEL_CACHE.set(
      path,
      new Promise((resolve) => {
        loader.load(path, (gltf: { scene: THREE.Group }) => resolve(gltf.scene), undefined, (err: unknown) => {
          console.warn(`SectorScene3D: failed to load ${path}`, err);
          resolve(null);
        });
      }),
    );
  }
  return MODEL_CACHE.get(path)!;
}

function cloneMaterial(m: THREE.Material) { return m.clone(); }

function applyTint(material: THREE.Material, tint?: string) {
  if (!tint) return;
  const t = material as THREE.Material & { color?: THREE.Color };
  if (t.color) t.color.multiply(new THREE.Color(tint));
}

function cloneTemplateModel(template: THREE.Object3D, tint?: string) {
  const clone = template.clone(true);
  clone.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return;
    child.geometry = child.geometry.clone();
    child.castShadow = true;
    child.receiveShadow = true;
    if (Array.isArray(child.material)) {
      child.material = child.material.map((mat: THREE.Material) => {
        const c = cloneMaterial(mat); applyTint(c, tint); return c;
      });
      return;
    }
    const c = cloneMaterial(child.material); applyTint(c, tint);
    child.material = c;
  });
  return clone;
}

function disposeObject(root: THREE.Object3D) {
  root.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return;
    child.geometry.dispose();
    if (Array.isArray(child.material)) {
      child.material.forEach((m: THREE.Material) => m.dispose());
      return;
    }
    child.material.dispose();
  });
}

function addRoom(root: THREE.Group, floorColor: string, wallColor: string) {
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 10),
    new THREE.MeshStandardMaterial({ color: floorColor, roughness: 0.82, metalness: 0 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  root.add(floor);

  const wallMat = new THREE.MeshStandardMaterial({ color: wallColor, roughness: 0.88 });
  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(10, 6), wallMat.clone());
  backWall.position.set(0, 3, -4);
  backWall.receiveShadow = true;
  root.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(10, 6), wallMat.clone());
  leftWall.rotation.y = Math.PI / 2;
  leftWall.position.set(-4, 3, 0);
  leftWall.receiveShadow = true;
  root.add(leftWall);
}

// ─── Canvas face texture ──────────────────────────────────────────────────────
// Draws a face on U=0.62–0.92 (the -Z / "front" arc of the sphere) and hair
// everywhere else so the back of the head looks correct from the camera.

function createHeadTexture(skinHex: string): THREE.CanvasTexture {
  const W = 512, H = 256;
  const canvas = document.createElement("canvas");
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext("2d")!;

  // Full hair background
  ctx.fillStyle = "#1a0800";
  ctx.fillRect(0, 0, W, H);

  // Skin sides (U=0.88–1.0 and U=0–0.12)
  for (const [sx, sw] of [[0, Math.round(W * 0.12)], [Math.round(W * 0.88), Math.round(W * 0.12)]] as [number,number][]) {
    ctx.fillStyle = skinHex;
    ctx.fillRect(sx, 0, sw, H);
  }

  // ── Face region U=0.62 to 0.90 — facing -Z ──
  const fL = Math.round(W * 0.62);
  const fR = Math.round(W * 0.90);
  const fW = fR - fL;
  const cx = fL + Math.round(fW * 0.5);  // horizontal center of face region

  // Skin base
  ctx.fillStyle = skinHex;
  ctx.fillRect(fL, 0, fW, H);

  // Soft face shading
  const radGrad = ctx.createRadialGradient(cx, H * 0.44, 0, cx, H * 0.44, fW * 0.55);
  radGrad.addColorStop(0,   "rgba(255,255,255,0.12)");
  radGrad.addColorStop(0.7, "rgba(0,0,0,0)");
  radGrad.addColorStop(1,   "rgba(0,0,0,0.22)");
  ctx.fillStyle = radGrad;
  ctx.fillRect(fL, 0, fW, H);

  // Eyebrows
  ctx.fillStyle = "#2c1000";
  const bY = Math.round(H * 0.33);
  const bW = 24, bH = 5;
  ctx.beginPath(); (ctx as CanvasRenderingContext2D).roundRect(cx - 44, bY, bW, bH, 3); ctx.fill();
  ctx.beginPath(); (ctx as CanvasRenderingContext2D).roundRect(cx + 20, bY, bW, bH, 3); ctx.fill();

  // Eye whites
  const eY = Math.round(H * 0.44);
  ctx.fillStyle = "#f4f2ed";
  ctx.beginPath(); ctx.ellipse(cx - 30, eY, 17, 12, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx + 30, eY, 17, 12, 0, 0, Math.PI * 2); ctx.fill();

  // Irises
  ctx.fillStyle = "#3b2000";
  ctx.beginPath(); ctx.arc(cx - 30, eY, 10, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(cx + 30, eY, 10, 0, Math.PI * 2); ctx.fill();

  // Pupils
  ctx.fillStyle = "#060010";
  ctx.beginPath(); ctx.arc(cx - 30, eY, 5.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(cx + 30, eY, 5.5, 0, Math.PI * 2); ctx.fill();

  // Eye highlights
  ctx.fillStyle = "rgba(255,255,255,0.88)";
  ctx.beginPath(); ctx.arc(cx - 33, eY - 3, 2.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(cx + 27, eY - 3, 2.5, 0, Math.PI * 2); ctx.fill();

  // Nose
  const nY = Math.round(H * 0.59);
  ctx.strokeStyle = "rgba(0,0,0,0.18)";
  ctx.lineWidth = 2.5; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(cx, nY - 6); ctx.quadraticCurveTo(cx - 5, nY + 5, cx - 9, nY + 9); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx, nY - 6); ctx.quadraticCurveTo(cx + 5, nY + 5, cx + 9, nY + 9); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx - 9, nY + 9); ctx.quadraticCurveTo(cx, nY + 15, cx + 9, nY + 9); ctx.stroke();

  // Mouth
  const mY = Math.round(H * 0.73);
  ctx.strokeStyle = "rgba(80,15,0,0.48)";
  ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.moveTo(cx - 18, mY); ctx.quadraticCurveTo(cx, mY + 10, cx + 18, mY); ctx.stroke();

  return new THREE.CanvasTexture(canvas);
}

// ─── Screen glow helper ───────────────────────────────────────────────────────

function addScreenGlow(
  world: THREE.Group,
  x: number,
  y: number,
  z: number,
  color: string,
) {
  // Emissive screen surface flush against the monitor face
  const mat = new THREE.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: 1.4,
    roughness: 0.3,
    metalness: 0,
  });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.32), mat);
  // Screens face +z (toward viewer/character); z-0.02 puts it right on the monitor face
  screen.position.set(x, y + 0.22, z - 0.02);
  world.add(screen);

  // Soft point light between screen and character's face
  const light = new THREE.PointLight(color, 0.55, 1.6);
  light.position.set(x, y + 0.28, z + 0.45);
  world.add(light);
}

// ─── Procedural animated engineer character ───────────────────────────────────

function buildCharacter(
  world: THREE.Group,
  cfg: CharacterConfig,
): (elapsed: number) => void {
  const group = new THREE.Group();
  group.position.set(cfg.x, 0, cfg.z);
  world.add(group);

  const skinHex = cfg.skin ?? "#e8c5a0";

  const mSkin  = new THREE.MeshStandardMaterial({ color: skinHex,   roughness: 0.60, metalness: 0 });
  const mShirt = new THREE.MeshStandardMaterial({ color: cfg.shirt, roughness: 0.68, metalness: 0 });
  const mPants = new THREE.MeshStandardMaterial({ color: "#1c1c2e", roughness: 0.86, metalness: 0 });
  const mShoe  = new THREE.MeshStandardMaterial({ color: "#111111", roughness: 0.88, metalness: 0.06 });

  // Helper: cylinder between two 3-D points
  function seg(
    mat: THREE.Material,
    ax: number, ay: number, az: number,
    bx: number, by: number, bz: number,
    r = 0.040,
  ): THREE.Mesh {
    const A = new THREE.Vector3(ax, ay, az);
    const B = new THREE.Vector3(bx, by, bz);
    const dir = B.clone().sub(A);
    const len = dir.length();
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 10), mat);
    mesh.position.copy(A.clone().add(B).multiplyScalar(0.5));
    if (len > 0.0001) mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.divideScalar(len));
    mesh.castShadow = true;
    group.add(mesh);
    return mesh;
  }

  // ── Legs: thighs horizontal (-z), calves vertical ──
  seg(mPants.clone(), -0.078, 0.50, 0.00, -0.078, 0.50, -0.22, 0.055);
  seg(mPants.clone(),  0.078, 0.50, 0.00,  0.078, 0.50, -0.22, 0.055);
  seg(mPants.clone(), -0.078, 0.50, -0.22, -0.078, 0.27, -0.22, 0.044);
  seg(mPants.clone(),  0.078, 0.50, -0.22,  0.078, 0.27, -0.22, 0.044);

  // Shoes
  const shoeGeo = new THREE.BoxGeometry(0.075, 0.048, 0.110);
  for (const sx of [-0.078, 0.078]) {
    const shoe = new THREE.Mesh(shoeGeo, mShoe.clone());
    shoe.position.set(sx, 0.242, -0.258);
    shoe.castShadow = true;
    group.add(shoe);
  }

  // ── Torso ──
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.32, 0.15), mShirt.clone());
  torso.position.set(0, 0.77, 0);
  torso.castShadow = true;
  group.add(torso);

  // Shirt collar (small trapezoid at neck)
  const collarMat = new THREE.MeshStandardMaterial({ color: "#f5f5f0", roughness: 0.7 });
  const collar = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.04, 0.04), collarMat);
  collar.position.set(0, 0.925, -0.04);
  group.add(collar);

  // ── Neck ──
  seg(mSkin.clone(), 0, 0.910, 0.00, 0, 0.978, -0.010, 0.034);

  // ── Shoulder joint spheres ──
  const sjGeo = new THREE.SphereGeometry(0.046, 10, 8);
  const lSj = new THREE.Mesh(sjGeo, mShirt.clone());
  lSj.position.set(-0.128, 0.905, 0.00);
  lSj.castShadow = true;
  group.add(lSj);
  const rSj = new THREE.Mesh(sjGeo, mShirt.clone());
  rSj.position.set(0.128, 0.905, 0.00);
  rSj.castShadow = true;
  group.add(rSj);

  // ── Upper arms ──
  seg(mShirt.clone(), -0.128, 0.905, 0.00, -0.190, 0.778, -0.165, 0.040);
  seg(mShirt.clone(),  0.128, 0.905, 0.00,  0.190, 0.778, -0.165, 0.040);

  // ── Elbow joint spheres ──
  const ejGeo = new THREE.SphereGeometry(0.036, 10, 8);
  const lEj = new THREE.Mesh(ejGeo, mSkin.clone());
  lEj.position.set(-0.190, 0.778, -0.165);
  group.add(lEj);
  const rEj = new THREE.Mesh(ejGeo, mSkin.clone());
  rEj.position.set(0.190, 0.778, -0.165);
  group.add(rEj);

  // ── Forearms (reach toward keyboard at local z ≈ -0.68) ──
  const lForearm = seg(mSkin.clone(), -0.190, 0.778, -0.165, -0.108, 0.740, -0.67, 0.031);
  const rForearm = seg(mSkin.clone(),  0.190, 0.778, -0.165,  0.108, 0.740, -0.67, 0.031);
  const lForearmBaseY = lForearm.position.y;
  const rForearmBaseY = rForearm.position.y;

  // ── Hands (wrist, just above keyboard) ──
  const handGeo = new THREE.SphereGeometry(0.036, 10, 8);
  const lHand = new THREE.Mesh(handGeo, mSkin.clone());
  lHand.position.set(-0.108, 0.740, -0.67);
  lHand.castShadow = true;
  group.add(lHand);
  const rHand = new THREE.Mesh(handGeo, mSkin.clone());
  rHand.position.set(0.108, 0.740, -0.67);
  rHand.castShadow = true;
  group.add(rHand);

  // Finger stubs (4 tiny boxes per hand)
  const fingerGeo = new THREE.BoxGeometry(0.013, 0.010, 0.028);
  for (const [hx, hy, hz] of [[-0.108, 0.740, -0.67], [0.108, 0.740, -0.67]] as [number,number,number][]) {
    for (let i = 0; i < 4; i++) {
      const f = new THREE.Mesh(fingerGeo, mSkin.clone());
      f.position.set(hx - 0.019 + i * 0.013, hy, hz - 0.025);
      group.add(f);
    }
  }

  // ── Head — uses composite hair+face canvas texture ──
  const headTex = createHeadTexture(skinHex);
  const headMat = new THREE.MeshStandardMaterial({
    map: headTex,
    roughness: 0.62,
    metalness: 0,
  });
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.115, 16, 12), headMat);
  head.position.set(0, 1.085, -0.025);
  head.castShadow = true;
  group.add(head);

  // Hair cap (top hemisphere for volume)
  const hairMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.122, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.56),
    new THREE.MeshStandardMaterial({ color: "#1a0800", roughness: 0.84, metalness: 0 }),
  );
  hairMesh.position.copy(head.position);
  group.add(hairMesh);

  // Ears
  const earGeo = new THREE.SphereGeometry(0.028, 8, 6);
  const lEar = new THREE.Mesh(earGeo, mSkin.clone());
  lEar.position.set(-0.112, 1.080, -0.025);
  group.add(lEar);
  const rEar = new THREE.Mesh(earGeo, mSkin.clone());
  rEar.position.set(0.112, 1.080, -0.025);
  group.add(rEar);

  // ── Per-frame animation ──
  return function animateCharacter(t: number) {
    // Typing: alternate hand bounce
    const lt = Math.sin(t * 7.4) * 0.022;
    const rt = Math.sin(t * 7.4 + Math.PI) * 0.022;
    lHand.position.y = 0.740 + lt;
    rHand.position.y = 0.740 + rt;
    lForearm.position.y = lForearmBaseY + lt * 0.44;
    rForearm.position.y = rForearmBaseY + rt * 0.44;
    lEj.position.y = 0.778 + lt * 0.20;
    rEj.position.y = 0.778 + rt * 0.20;

    // Head: look between screens + subtle nod
    head.rotation.y = Math.sin(t * 0.24) * 0.22;
    head.rotation.x = -0.08 + Math.sin(t * 0.31) * 0.055;
    hairMesh.rotation.y = head.rotation.y;
    hairMesh.rotation.x = head.rotation.x;
    lEar.rotation.y = head.rotation.y;
    rEar.rotation.y = head.rotation.y;

    // Breathing
    torso.scale.y = 1 + Math.sin(t * 1.42) * 0.010;
  };
}

// ─── Sector definitions ───────────────────────────────────────────────────────

const SECTORS: Record<string, SectorScene> = {
  "software-development": {
    bg: "#0d0a20",
    wall: "#16123a",
    floor: "#1e1940",
    ambient: "#5030b0",
    sun: "#d8c8ff",
    fill: "#7c3aed",
    character: { x: 0, z: 0.88, shirt: "#5b21b6" },
    placements: [
      { path: "/models/desk.glb",              x:  0,    y: 0,    z:  0,     scale: 1.0 },
      { path: "/models/computerScreen.glb",    x:  0,    y: 0.72, z: -0.15,  scale: 1.0 },
      { path: "/models/computerKeyboard.glb",  x:  0,    y: 0.72, z:  0.20,  scale: 1.0 },
      { path: "/models/computerMouse.glb",     x:  0.50, y: 0.72, z:  0.20,  scale: 1.0 },
      { path: "/models/chairDesk.glb",         x:  0,    y: 0,    z:  1.0,   ry: Math.PI, scale: 1.0 },
      { path: "/models/speakerSmall.glb",      x: -0.65, y: 0.72, z: -0.12,  scale: 0.8 },
      { path: "/models/speakerSmall.glb",      x:  0.65, y: 0.72, z: -0.12,  scale: 0.8 },
      { path: "/models/bookcaseClosed.glb",    x: -1.55, y: 0,    z: -0.35,  scale: 1.0 },
      { path: "/models/books.glb",             x: -1.55, y: 1.0,  z: -0.35,  scale: 0.9 },
      { path: "/models/plant.glb",             x:  1.55, y: 0,    z:  0.45,  scale: 1.0 },
    ],
  },
  "web-app-development": {
    bg: "#04101e",
    wall: "#081c30",
    floor: "#0c2442",
    ambient: "#1050a0",
    sun: "#90d8ff",
    fill: "#0284c7",
    character: { x: 0, z: 0.88, shirt: "#0e5888" },
    placements: [
      { path: "/models/deskCorner.glb",        x:  0,    y: 0,    z:  0,     scale: 1.0 },
      { path: "/models/computerScreen.glb",    x: -0.48, y: 0.72, z: -0.15,  scale: 1.0 },
      { path: "/models/computerScreen.glb",    x:  0.48, y: 0.72, z: -0.15,  scale: 1.0, ry: 0.28 },
      { path: "/models/computerKeyboard.glb",  x:  0,    y: 0.72, z:  0.20,  scale: 1.0 },
      { path: "/models/laptop.glb",            x:  1.30, y: 0.72, z:  0.20,  scale: 1.0 },
      { path: "/models/chairDesk.glb",         x:  0,    y: 0,    z:  1.0,   ry: Math.PI, scale: 1.0 },
      { path: "/models/plant.glb",             x: -1.60, y: 0,    z:  0.45,  scale: 1.1 },
      { path: "/models/tableCoffee.glb",       x:  1.60, y: 0,    z:  0.80,  scale: 1.0 },
    ],
  },
  cybersecurity: {
    bg: "#0a0416",
    wall: "#140828",
    floor: "#1a0c32",
    ambient: "#400880",
    sun: "#c8b0ff",
    fill: "#7c3aed",
    character: { x: 0, z: 0.88, shirt: "#3b0764", skin: "#c8a882" },
    placements: [
      { path: "/models/desk.glb",              x:  0,    y: 0,    z:  0,     scale: 1.0 },
      { path: "/models/computerScreen.glb",    x: -0.38, y: 0.72, z: -0.15,  scale: 1.0 },
      { path: "/models/computerScreen.glb",    x:  0.38, y: 0.72, z: -0.15,  scale: 1.0 },
      { path: "/models/computerScreen.glb",    x:  1.10, y: 0.72, z: -0.15,  scale: 1.0, ry: -0.38 },
      { path: "/models/computerKeyboard.glb",  x:  0,    y: 0.72, z:  0.20,  scale: 1.0 },
      { path: "/models/chairDesk.glb",         x:  0,    y: 0,    z:  1.0,   ry: Math.PI, scale: 1.0 },
      { path: "/models/cables.glb",            x:  1.60, y: 0,    z: -0.50,  scale: 1.0 },
    ],
  },
  "cloud-computing": {
    bg: "#020e0a",
    wall: "#041a10",
    floor: "#062418",
    ambient: "#0a4030",
    sun: "#60eed8",
    fill: "#0d9488",
    placements: [
      { path: "/models/roomSmall.glb",  x:  0,    y: 0, z:  0,    scale: 1.4 },
      { path: "/models/cables.glb",     x:  0,    y: 0, z:  0,    scale: 1.0 },
      { path: "/models/cables.glb",     x: -0.48, y: 0, z:  0.28, scale: 0.9, ry: 0.5 },
      { path: "/models/corridor.glb",   x:  1.80, y: 0, z:  0,    scale: 1.1 },
      { path: "/models/gateDoor.glb",   x: -1.80, y: 0, z: -0.35, scale: 1.0 },
      { path: "/models/plant.glb",      x:  1.80, y: 0, z:  0.75, scale: 1.0 },
      { path: "/models/box.glb",        x: -1.60, y: 0, z:  0.75, scale: 1.1 },
    ],
  },
  "data-science-analytics": {
    bg: "#0e0800",
    wall: "#1c1000",
    floor: "#261800",
    ambient: "#602c00",
    sun: "#ffe090",
    fill: "#d97706",
    character: { x: 0, z: 0.88, shirt: "#92400e", skin: "#d4a574" },
    placements: [
      { path: "/models/deskCorner.glb",        x:  0,    y: 0,    z:  0,     scale: 1.0 },
      { path: "/models/computerScreen.glb",    x: -0.48, y: 0.72, z: -0.15,  scale: 1.0 },
      { path: "/models/computerScreen.glb",    x:  0.48, y: 0.72, z: -0.15,  scale: 1.0 },
      { path: "/models/laptop.glb",            x:  0,    y: 0.72, z:  0.25,  scale: 1.0 },
      { path: "/models/chairDesk.glb",         x:  0,    y: 0,    z:  1.0,   ry: Math.PI, scale: 1.0 },
      { path: "/models/books.glb",             x:  1.50, y: 0,    z:  0.20,  scale: 1.0 },
      { path: "/models/bookcaseOpen.glb",      x: -1.60, y: 0,    z: -0.35,  scale: 1.0 },
    ],
  },
  "artificial-intelligence-ml": {
    bg: "#0e0400",
    wall: "#1a0800",
    floor: "#241000",
    ambient: "#601800",
    sun: "#ffd0a0",
    fill: "#ea580c",
    character: { x: 0, z: 0.88, shirt: "#7c2d12", skin: "#f0c080" },
    placements: [
      { path: "/models/desk.glb",              x:  0,    y: 0,    z:  0,     scale: 1.0 },
      { path: "/models/computerScreen.glb",    x: -0.38, y: 0.72, z: -0.15,  scale: 1.0 },
      { path: "/models/computerScreen.glb",    x:  0.48, y: 0.72, z: -0.15,  scale: 1.0 },
      { path: "/models/laptop.glb",            x: -0.48, y: 0.72, z:  0.20,  scale: 1.0 },
      { path: "/models/chairDesk.glb",         x:  0,    y: 0,    z:  1.0,   ry: Math.PI, scale: 1.0 },
      { path: "/models/cables.glb",            x:  1.60, y: 0,    z:  0,     scale: 0.9 },
      { path: "/models/books.glb",             x: -1.60, y: 0,    z:  0.20,  scale: 1.0 },
      { path: "/models/plant.glb",             x:  1.60, y: 0,    z:  0.75,  scale: 1.0 },
    ],
  },
  "blockchain-web3": {
    bg: "#0c0210",
    wall: "#160518",
    floor: "#1e0824",
    ambient: "#50081c",
    sun: "#e8d0ff",
    fill: "#9333ea",
    character: { x: 0, z: 0.88, shirt: "#581c87" },
    placements: [
      { path: "/models/desk.glb",              x:  0,    y: 0,    z:  0,     scale: 1.0 },
      { path: "/models/computerScreen.glb",    x:  0,    y: 0.72, z: -0.15,  scale: 1.0 },
      { path: "/models/computerScreen.glb",    x:  0.76, y: 0.72, z: -0.12,  scale: 1.0, ry: -0.28 },
      { path: "/models/computerKeyboard.glb",  x:  0,    y: 0.72, z:  0.20,  scale: 1.0 },
      { path: "/models/chairDesk.glb",         x:  0,    y: 0,    z:  1.0,   ry: Math.PI, scale: 1.0 },
      { path: "/models/lamp.glb",              x:  1.60, y: 0,    z:  0.75,  scale: 1.0 },
    ],
  },
  "it-infrastructure-networking": {
    bg: "#020810",
    wall: "#04101c",
    floor: "#06162a",
    ambient: "#0c1e48",
    sun: "#c0dcff",
    fill: "#3b82f6",
    placements: [
      { path: "/models/roomLarge.glb",  x:  0,    y: 0, z:  0,    scale: 1.3 },
      { path: "/models/cables.glb",     x:  0,    y: 0, z:  0,    scale: 1.0 },
      { path: "/models/cables.glb",     x:  0.75, y: 0, z:  0.38, scale: 0.9, ry: 1.0 },
      { path: "/models/corridor.glb",   x: -1.90, y: 0, z:  0,    scale: 1.1 },
      { path: "/models/corridor.glb",   x:  1.90, y: 0, z:  0,    scale: 1.1, ry: Math.PI },
      { path: "/models/gateDoor.glb",   x:  0,    y: 0, z: -1.60, scale: 1.0 },
      { path: "/models/box.glb",        x:  1.60, y: 0, z:  0.85, scale: 1.0 },
    ],
  },
  "devops-sre": {
    bg: "#02080a",
    wall: "#041210",
    floor: "#061c16",
    ambient: "#0c2010",
    sun: "#b8ffd8",
    fill: "#16a34a",
    character: { x: 0, z: 0.88, shirt: "#14532d", skin: "#c8b096" },
    placements: [
      { path: "/models/deskCorner.glb",        x:  0,    y: 0,    z:  0,     scale: 1.0 },
      { path: "/models/computerScreen.glb",    x: -0.48, y: 0.72, z: -0.15,  scale: 1.0 },
      { path: "/models/computerScreen.glb",    x:  0.38, y: 0.72, z: -0.15,  scale: 1.0 },
      { path: "/models/computerScreen.glb",    x:  1.10, y: 0.72, z: -0.12,  scale: 1.0, ry: -0.48 },
      { path: "/models/computerKeyboard.glb",  x:  0,    y: 0.72, z:  0.20,  scale: 1.0 },
      { path: "/models/chairDesk.glb",         x:  0,    y: 0,    z:  1.0,   ry: Math.PI, scale: 1.0 },
      { path: "/models/cables.glb",            x:  1.70, y: 0,    z:  0,     scale: 0.9 },
      { path: "/models/plant.glb",             x: -1.70, y: 0,    z:  0.75,  scale: 1.0 },
    ],
  },
  "embedded-systems": {
    bg: "#080600",
    wall: "#100c00",
    floor: "#181400",
    ambient: "#381c00",
    sun: "#fff8c0",
    fill: "#ca8a04",
    character: { x: 0, z: 0.88, shirt: "#713f12" },
    placements: [
      { path: "/models/desk.glb",              x:  0,    y: 0,    z:  0,     scale: 1.2 },
      { path: "/models/laptop.glb",            x: -0.38, y: 0.72, z:  0.10,  scale: 1.0 },
      { path: "/models/computerScreen.glb",    x:  0.38, y: 0.72, z: -0.15,  scale: 1.0 },
      { path: "/models/computerKeyboard.glb",  x:  0.38, y: 0.72, z:  0.20,  scale: 1.0 },
      { path: "/models/box.glb",               x:  1.50, y: 0,    z:  0.28,  scale: 0.7 },
      { path: "/models/box.glb",               x:  1.70, y: 0,    z:  0.28,  scale: 0.5 },
      { path: "/models/chair.glb",             x:  0,    y: 0,    z:  1.0,   ry: Math.PI, scale: 1.0 },
      { path: "/models/cables.glb",            x: -1.60, y: 0,    z:  0,     scale: 0.9 },
    ],
  },
  "game-development": {
    bg: "#080214",
    wall: "#0e051e",
    floor: "#140830",
    ambient: "#22083c",
    sun: "#ddd8ff",
    fill: "#7c3aed",
    character: { x: 0, z: 0.88, shirt: "#3b0764", skin: "#e0b896" },
    placements: [
      { path: "/models/deskCorner.glb",        x:  0,    y: 0,    z:  0,     scale: 1.0 },
      { path: "/models/computerScreen.glb",    x: -0.58, y: 0.72, z: -0.15,  scale: 1.1 },
      { path: "/models/computerScreen.glb",    x:  0.48, y: 0.72, z: -0.15,  scale: 1.1 },
      { path: "/models/computerKeyboard.glb",  x:  0,    y: 0.72, z:  0.20,  scale: 1.0 },
      { path: "/models/chairDesk.glb",         x:  0,    y: 0,    z:  1.0,   ry: Math.PI, scale: 1.0 },
      { path: "/models/speaker.glb",           x: -1.70, y: 0,    z:  0.28,  scale: 1.0 },
      { path: "/models/speaker.glb",           x:  1.70, y: 0,    z:  0.28,  scale: 1.0, ry: Math.PI },
      { path: "/models/plant.glb",             x:  1.70, y: 0,    z:  0.85,  scale: 1.0 },
    ],
  },
  "ar-vr-xr": {
    bg: "#0c0214",
    wall: "#14041e",
    floor: "#1c0630",
    ambient: "#38083a",
    sun: "#fae0ff",
    fill: "#a21caf",
    character: { x: -0.5, z: 1.10, shirt: "#701a75" },
    placements: [
      { path: "/models/roomSmall.glb",  x:  0,    y: 0,    z:  0,    scale: 1.5 },
      { path: "/models/desk.glb",       x: -0.48, y: 0,    z:  0.48, scale: 0.85 },
      { path: "/models/laptop.glb",     x: -0.48, y: 0.62, z:  0.38, scale: 0.85 },
      { path: "/models/chairDesk.glb",  x: -0.48, y: 0,    z:  1.18, ry: Math.PI, scale: 0.85 },
      { path: "/models/cables.glb",     x:  1.30, y: 0,    z:  0,    scale: 1.0 },
      { path: "/models/plant.glb",      x:  1.60, y: 0,    z:  0.85, scale: 1.0 },
    ],
  },
  "database-administration": {
    bg: "#020a06",
    wall: "#04140a",
    floor: "#061a10",
    ambient: "#0a3016",
    sun: "#b8ffd0",
    fill: "#059669",
    character: { x: 0.50, z: 1.22, shirt: "#064e3b", skin: "#d4a060" },
    placements: [
      { path: "/models/desk.glb",              x:  0.50, y: 0,    z:  0.50,  scale: 1.0 },
      { path: "/models/computerScreen.glb",    x:  0.50, y: 0.72, z:  0.35,  scale: 1.0 },
      { path: "/models/computerKeyboard.glb",  x:  0.50, y: 0.72, z:  0.70,  scale: 1.0 },
      { path: "/models/chairDesk.glb",         x:  0.50, y: 0,    z:  1.30,  ry: Math.PI, scale: 1.0 },
      { path: "/models/roomSmall.glb",         x: -0.75, y: 0,    z: -0.20,  scale: 1.2 },
      { path: "/models/cables.glb",            x:  0,    y: 0,    z: -0.28,  scale: 1.0 },
      { path: "/models/bookcaseClosed.glb",    x:  1.80, y: 0,    z:  0,     scale: 1.0 },
    ],
  },
  "technical-support": {
    bg: "#0c0600",
    wall: "#180c00",
    floor: "#201200",
    ambient: "#4a1c00",
    sun: "#ffd0a0",
    fill: "#d97706",
    character: { x: 0, z: 0.88, shirt: "#92400e", skin: "#f5c896" },
    placements: [
      { path: "/models/desk.glb",              x:  0,    y: 0,    z:  0,     scale: 1.1 },
      { path: "/models/computerScreen.glb",    x: -0.28, y: 0.72, z: -0.15,  scale: 1.0 },
      { path: "/models/computerScreen.glb",    x:  0.68, y: 0.72, z: -0.15,  scale: 1.0 },
      { path: "/models/computerKeyboard.glb",  x:  0,    y: 0.72, z:  0.20,  scale: 1.0 },
      { path: "/models/computerMouse.glb",     x:  0.58, y: 0.72, z:  0.20,  scale: 1.0 },
      { path: "/models/chairDesk.glb",         x:  0,    y: 0,    z:  1.0,   ry: Math.PI, scale: 1.0 },
      { path: "/models/plant.glb",             x:  1.60, y: 0,    z:  0.55,  scale: 1.0 },
      { path: "/models/box.glb",               x: -1.60, y: 0,    z:  0.48,  scale: 0.9 },
    ],
  },
};

function updateCamera(
  camera: THREE.OrthographicCamera,
  renderer: THREE.WebGLRenderer,
  container: HTMLDivElement,
) {
  const width  = Math.max(container.clientWidth,  1);
  const height = Math.max(container.clientHeight, 1);
  const aspect = width / height;

  camera.left   = -CAMERA_FRUSTUM * aspect;
  camera.right  =  CAMERA_FRUSTUM * aspect;
  camera.top    =  CAMERA_FRUSTUM;
  camera.bottom = -CAMERA_FRUSTUM;
  camera.updateProjectionMatrix();

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height, false);
}

export default function SectorScene3D({ slug }: { slug: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const definition   = SECTORS[slug] ?? SECTORS[DEFAULT_SLUG];

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const def = SECTORS[slug] ?? SECTORS[DEFAULT_SLUG];

    // ── Scene ──
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(def.bg);
    scene.fog = new THREE.Fog(def.bg, 12, 20);

    const world = new THREE.Group();
    scene.add(world);

    // ── Camera — tighter zoom, centered on character+desk ──
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 200);
    camera.position.set(7, 7, 7);
    camera.lookAt(0, 0.70, 0.30);

    // ── Renderer ──
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.outputColorSpace    = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled   = true;
    renderer.shadowMap.type      = THREE.PCFSoftShadowMap;
    renderer.toneMapping         = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.65;
    renderer.domElement.style.cssText = "display:block;width:100%;height:100%;";
    container.appendChild(renderer.domElement);

    addRoom(world, def.floor, def.wall);

    // ── Lighting ──
    scene.add(new THREE.AmbientLight(def.ambient, 2.0));

    const sun = new THREE.DirectionalLight(def.sun, 3.8);
    sun.position.set(7, 11, 7);
    sun.castShadow = true;
    sun.shadow.mapSize.setScalar(2048);
    sun.shadow.camera.near   =  0.5;
    sun.shadow.camera.far    = 60;
    sun.shadow.camera.left   = -7;
    sun.shadow.camera.right  =  7;
    sun.shadow.camera.top    =  7;
    sun.shadow.camera.bottom = -7;
    sun.shadow.bias = -0.0008;
    scene.add(sun);

    const fill = new THREE.DirectionalLight(def.fill, 1.5);
    fill.position.set(-5, 4, -5);
    scene.add(fill);

    const rim = new THREE.DirectionalLight("#ffffff", 0.5);
    rim.position.set(0, 5, -8);
    scene.add(rim);

    updateCamera(camera, renderer, container);

    const resizeObserver = new ResizeObserver(() => updateCamera(camera, renderer, container));
    resizeObserver.observe(container);

    // ── Character (appears immediately, no async loading) ──
    let characterAnimator: ((t: number) => void) | null = null;
    if (def.character) characterAnimator = buildCharacter(world, def.character);

    // ── State ──
    let frameId  = 0;
    let disposed = false;
    let elapsed  = 0;
    let lastTime = performance.now();
    const sceneObjects: THREE.Object3D[] = [];

    const loadModels = async () => {
      const uniquePaths = [...new Set(def.placements.map((p) => p.path))];
      const templates   = new Map<string, THREE.Object3D | null>();

      await Promise.all(
        uniquePaths.map(async (path) => {
          templates.set(path, await loadGLB(path));
        }),
      );

      if (disposed) return;

      def.placements.forEach((p) => {
        const template = templates.get(p.path);
        if (!template) return;
        const model = cloneTemplateModel(template, p.tint);
        model.position.set(p.x, p.y, p.z);
        model.rotation.y = p.ry ?? 0;
        model.scale.setScalar(p.scale ?? 1);
        world.add(model);
        sceneObjects.push(model);

        // Add emissive glow + point light for any monitor/laptop placement
        if (p.path.toLowerCase().includes("screen") || p.path.toLowerCase().includes("laptop")) {
          addScreenGlow(world, p.x, p.y, p.z, def.sun);
        }
      });
    };

    void loadModels();

    // ── Render loop ──
    const animate = () => {
      if (disposed) return;
      frameId = window.requestAnimationFrame(animate);

      const now   = performance.now();
      elapsed    += Math.min((now - lastTime) / 1000, 0.1);
      lastTime    = now;

      if (characterAnimator) characterAnimator(elapsed);
      world.rotation.y = Math.sin(elapsed * 0.14) * 0.10;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      disposed = true;
      resizeObserver.disconnect();
      window.cancelAnimationFrame(frameId);
      sceneObjects.forEach((o) => { world.remove(o); disposeObject(o); });
      disposeObject(world);
      renderer.dispose();
      if (container.contains(renderer.domElement)) container.removeChild(renderer.domElement);
    };
  }, [slug]);

  return (
    <div
      ref={containerRef}
      style={{ width: "100%", height: "100%", background: definition.bg }}
    />
  );
}
