import {
  Scene, MeshBuilder, StandardMaterial, Color3, TransformNode, Mesh,
} from "@babylonjs/core";
import { matMetal } from "./materials.js";

export interface HubBellRefs {
  pivot: TransformNode;
  bell: Mesh;
  nextTollVisualAt: number;
  tollUntil: number;
}

/** Bronze bell hung under the watchtower overhang. */
export function createHubBell(scene: Scene): HubBellRefs {
  const pivot = new TransformNode("hubBellPivot", scene);
  pivot.position.set(-5, 12.6, 35);

  const yoke = MeshBuilder.CreateCylinder("hubBellYoke", {
    height: 0.35, diameter: 0.08, tessellation: 6,
  }, scene);
  yoke.position.y = -0.15;
  yoke.parent = pivot;
  yoke.material = matMetal(scene, "hubBellYokeMat", "#5a5040", 0.15);

  const bell = MeshBuilder.CreateCylinder("hubBell", {
    height: 0.55, diameterTop: 0.22, diameterBottom: 0.48, tessellation: 12,
  }, scene);
  bell.position.y = -0.55;
  bell.parent = pivot;
  const bellMat = new StandardMaterial("hubBellMat", scene);
  bellMat.diffuseColor = Color3.FromHexString("#8a6a38");
  bellMat.emissiveColor = Color3.FromHexString("#c4a060").scale(0.12);
  bellMat.specularColor = Color3.FromHexString("#ffd080").scale(0.45);
  bellMat.specularPower = 64;
  bell.material = bellMat;

  const lip = MeshBuilder.CreateTorus("hubBellLip", {
    diameter: 0.5, thickness: 0.04, tessellation: 16,
  }, scene);
  lip.position.y = -0.8;
  lip.rotation.x = Math.PI / 2;
  lip.parent = pivot;
  lip.material = bellMat;

  const clapper = MeshBuilder.CreateSphere("hubBellClapper", {
    diameter: 0.1, segments: 6,
  }, scene);
  clapper.position.y = -0.72;
  clapper.parent = pivot;
  clapper.material = matMetal(scene, "hubBellClapperMat", "#4a4030", 0.2);

  return {
    pivot,
    bell,
    nextTollVisualAt: performance.now() + 8000,
    tollUntil: 0,
  };
}

export function updateHubBell(refs: HubBellRefs, t: number, tolling = false) {
  const now = performance.now();
  if (tolling && now >= refs.nextTollVisualAt) {
    refs.tollUntil = now + 900;
    refs.nextTollVisualAt = now + 40_000 + Math.random() * 50_000;
  }

  const idle = Math.sin(t * 0.0014) * 0.04;
  if (now < refs.tollUntil) {
    const u = 1 - (refs.tollUntil - now) / 900;
    const swing = Math.sin(u * Math.PI * 4) * 0.22 * (1 - u);
    refs.pivot.rotation.z = swing;
    refs.pivot.rotation.x = Math.cos(u * Math.PI * 3) * 0.08 * (1 - u);
    const mat = refs.bell.material as StandardMaterial;
    if (mat) {
      mat.emissiveColor = Color3.FromHexString("#c4a060").scale(0.12 + (1 - u) * 0.2);
    }
  } else {
    refs.pivot.rotation.z = idle;
    refs.pivot.rotation.x = Math.cos(t * 0.0011) * 0.02;
  }
}
