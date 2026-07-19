import { Scene, TransformNode, MeshBuilder, StandardMaterial, Color3 } from "@babylonjs/core";
import { theme } from "@realmfall/shared";
import { matIce } from "./materials";

/** Procedural frost horns + crown so the behemoth reads unique beyond scaled robot GLB */
export function attachBossExtras(scene: Scene, root: TransformNode) {
  const glbRoot = root.metadata?.glbRoot as TransformNode | undefined;
  if (!glbRoot || root.metadata?.bossExtras) return;

  const frost = matIce(scene, "bossHornMat", "#8ad4e8", 0.7);
  const spikeMat = new StandardMaterial("bossSpikeMat", scene);
  spikeMat.emissiveColor = Color3.FromHexString(theme.world.rift).scale(0.85);
  spikeMat.diffuseColor = Color3.FromHexString("#5a8090");

  for (const [side, x, rz] of [["L", -0.55, 0.25], ["R", 0.55, -0.25]] as const) {
    const horn = MeshBuilder.CreateCylinder(`bossHorn_${side}`, {
      height: 0.9,
      diameterTop: 0.02,
      diameterBottom: 0.18,
      tessellation: 6,
    }, scene);
    horn.parent = glbRoot;
    horn.position.set(x, 1.65, 0.15);
    horn.rotation.z = rz;
    horn.material = frost;
  }

  const crown = MeshBuilder.CreateTorus("bossCrown", { diameter: 0.95, thickness: 0.1, tessellation: 24 }, scene);
  crown.parent = glbRoot;
  crown.position.y = 1.95;
  crown.rotation.x = Math.PI / 2;
  crown.material = spikeMat;

  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    const spike = MeshBuilder.CreateCylinder(`bossSpike_${i}`, {
      height: 0.35,
      diameterTop: 0.02,
      diameterBottom: 0.1,
      tessellation: 4,
    }, scene);
    spike.parent = glbRoot;
    spike.position.set(Math.cos(angle) * 0.55, 1.35, Math.sin(angle) * 0.55);
    spike.material = frost;
  }

  root.metadata = { ...root.metadata, bossExtras: true };
}
