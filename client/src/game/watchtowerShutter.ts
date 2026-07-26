import {
  Scene, MeshBuilder, StandardMaterial, Color3, TransformNode, Mesh,
} from "@babylonjs/core";

/** Vale Watchtower / hub tower shutter anchors. */
export const SHUTTER_SITES: { x: number; y: number; z: number; rotY: number }[] = [
  // Hub stone tower (GameEngine tower)
  { x: -2.1, y: 9.2, z: 37.2, rotY: 0.2 },
  { x: -7.8, y: 8.6, z: 33.5, rotY: -0.9 },
  // Northern watchtower approach ruin slits
  { x: -25.0, y: 2.15, z: 68.5, rotY: 0.4 },
  { x: -26.5, y: 1.85, z: 67.4, rotY: -0.3 },
];

export interface WatchtowerShutterRefs {
  shutters: {
    pivot: TransformNode;
    panel: Mesh;
    phase: number;
    nextBangAt: number;
    bangUntil: number;
    openAngle: number;
  }[];
}

/** Distance to nearest shutter site. */
export function shutterProximity(playerX: number, playerZ: number): number {
  let best = Infinity;
  for (const s of SHUTTER_SITES) {
    const d = Math.hypot(playerX - s.x, playerZ - s.z);
    if (d < best) best = d;
  }
  return best;
}

/** Wooden shutters that occasionally slam in the wind. */
export function createWatchtowerShutters(scene: Scene): WatchtowerShutterRefs {
  const wood = new StandardMaterial("shutterWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#4a3828");
  wood.emissiveColor = Color3.FromHexString("#2a2018").scale(0.1);
  wood.specularColor = Color3.FromHexString("#6a5038").scale(0.15);

  const shutters: WatchtowerShutterRefs["shutters"] = [];
  SHUTTER_SITES.forEach((s, i) => {
    const pivot = new TransformNode(`shutterPivot_${i}`, scene);
    pivot.position.set(s.x, s.y, s.z);
    pivot.rotation.y = s.rotY;

    const panel = MeshBuilder.CreateBox(`shutterPanel_${i}`, {
      width: 0.42, height: 0.55, depth: 0.05,
    }, scene);
    panel.parent = pivot;
    panel.position.x = 0.21; // hinge on left
    panel.material = wood;
    panel.isPickable = false;

    // Slats
    for (let sl = 0; sl < 3; sl++) {
      const slat = MeshBuilder.CreateBox(`shutterSlat_${i}_${sl}`, {
        width: 0.38, height: 0.04, depth: 0.02,
      }, scene);
      slat.parent = panel;
      slat.position.set(0, -0.15 + sl * 0.15, 0.04);
      slat.material = wood;
      slat.isPickable = false;
    }

    const openAngle = -0.85 - Math.random() * 0.35;
    pivot.rotation.y = s.rotY;
    panel.rotation.y = openAngle;

    shutters.push({
      pivot,
      panel,
      phase: Math.random() * Math.PI * 2,
      nextBangAt: performance.now() + 5000 + Math.random() * 12000 + i * 2000,
      bangUntil: 0,
      openAngle,
    });
  });

  return { shutters };
}

/** Returns true when a nearby shutter just slammed. */
export function updateWatchtowerShutters(
  refs: WatchtowerShutterRefs,
  t: number,
  playerX: number,
  playerZ: number,
  gust = 1,
): boolean {
  let banged = false;
  const now = performance.now();

  for (const s of refs.shutters) {
    const dist = Math.hypot(s.pivot.position.x - playerX, s.pivot.position.z - playerZ);
    const near = dist < 50;

    if (near && now >= s.nextBangAt) {
      s.bangUntil = now + 320;
      s.nextBangAt = now + (gust > 1.3 ? 6000 : 12000) + Math.random() * 18000;
      if (dist < 22) banged = true;
    }

    if (now < s.bangUntil) {
      const u = 1 - (s.bangUntil - now) / 320;
      // Slam shut then bounce slightly open
      if (u < 0.45) {
        const slam = u / 0.45;
        s.panel.rotation.y = s.openAngle * (1 - slam);
      } else {
        const bounce = (u - 0.45) / 0.55;
        s.panel.rotation.y = -0.08 * Math.sin(bounce * Math.PI) * (1 - bounce);
      }
    } else {
      const flutter = Math.sin(t * 0.0022 + s.phase) * 0.06 * gust;
      s.panel.rotation.y = s.openAngle + flutter;
    }
  }

  return banged;
}
