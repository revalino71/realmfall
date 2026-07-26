import {
  Scene, TransformNode, MeshBuilder, StandardMaterial, Color3, ShadowGenerator, Vector3,
  ParticleSystem, Texture, Color4,
} from "@babylonjs/core";
import { QUEST_GIVER, nearQuestGiver } from "@realmfall/shared";
import { upgradeWithGlb } from "./models";
import { playGlbAnimation } from "./animations";

export { QUEST_GIVER, nearQuestGiver };
export const QUEST_GIVER_X = QUEST_GIVER.x;
export const QUEST_GIVER_Z = QUEST_GIVER.z;
export const QUEST_GIVER_RANGE = QUEST_GIVER.range;

const FLARE =
  "https://raw.githubusercontent.com/BabylonJS/Babylon.js/master/Playground/textures/flare.png";

const QUEST_GIVER_CFG = {
  url: "/models/knight.glb",
  altUrls: ["/models/xbot.glb", "/models/soldier.glb", "/models/character.glb"],
  scale: 0.9,
  yOffset: 0,
  rotationY: Math.PI,
};

const QUEST_GIVER_FALLBACK = {
  url: "/models/character.glb",
  scale: 1.0,
  yOffset: 0,
  rotationY: Math.PI,
};

function createNpcBreath(scene: Scene, name: string): ParticleSystem {
  const ps = new ParticleSystem(name, 36, scene);
  ps.particleTexture = new Texture(FLARE, scene);
  ps.emitter = new Vector3(0, 1.55, 0);
  ps.minEmitBox = new Vector3(-0.04, 0, -0.04);
  ps.maxEmitBox = new Vector3(0.04, 0.04, 0.04);
  ps.color1 = new Color4(0.85, 0.92, 1, 0.4);
  ps.color2 = new Color4(0.7, 0.8, 0.9, 0);
  ps.minSize = 0.1;
  ps.maxSize = 0.28;
  ps.minLifeTime = 0.4;
  ps.maxLifeTime = 0.85;
  ps.emitRate = 0;
  ps.gravity = new Vector3(0, 0.12, 0);
  ps.direction1 = new Vector3(-0.1, 0.08, 0.15);
  ps.direction2 = new Vector3(0.1, 0.3, 0.45);
  ps.minEmitPower = 0.15;
  ps.maxEmitPower = 0.45;
  ps.blendMode = ParticleSystem.BLENDMODE_ADD;
  ps.start();
  return ps;
}

export function questGiverDialog(
  hasClaimable: boolean,
  dailyClaimable: number,
  starterClaimable: boolean,
  allStarterClaimed: boolean,
  starterUnclaimed: number,
  nextObjective?: string | null,
): string {
  if (hasClaimable) {
    const parts: string[] = [];
    if (starterClaimable) parts.push("story");
    if (dailyClaimable > 0) parts.push(`${dailyClaimable} daily`);
    return `Press E to turn in ${parts.join(" + ")} quests.`;
  }
  if (nextObjective) return `Next objective: ${nextObjective}`;
  if (allStarterClaimed) {
    return "Story complete — finish dailies and return here to claim them.";
  }
  if (starterUnclaimed > 0) return "Start with the wolves, then push north to Frostmere's ruins.";
  return "Check the quest panels — return here when objectives are complete.";
}

/** Hub quest giver — GLB with floating marker */
export async function spawnQuestGiver(scene: Scene, shadowGen: ShadowGenerator | null) {
  const root = new TransformNode("questGiverRoot", scene);
  root.position = new Vector3(QUEST_GIVER.x, 0, QUEST_GIVER.z);

  const mark = MeshBuilder.CreateTorus("questMark", { diameter: 0.55, thickness: 0.08, tessellation: 16 }, scene);
  mark.position = new Vector3(0, 2.75, 0);
  mark.rotation.x = Math.PI / 2;
  const markMat = new StandardMaterial("questMarkMat", scene);
  markMat.emissiveColor = Color3.FromHexString("#fbbf24");
  markMat.disableLighting = true;
  mark.material = markMat;
  mark.parent = root;

  const markCore = MeshBuilder.CreateSphere("questMarkCore", { diameter: 0.22, segments: 8 }, scene);
  markCore.position = new Vector3(0, 2.75, 0);
  markCore.material = markMat;
  markCore.parent = root;

  await upgradeWithGlb(root, scene, QUEST_GIVER_CFG, "questGiver", QUEST_GIVER_FALLBACK);
  playGlbAnimation(root, "idle");

  const breath = createNpcBreath(scene, "questGiverBreath");
  // Face south toward hub campfire (rotationY = Math.PI)
  const faceRot = Math.PI;

  if (shadowGen) {
    root.getChildMeshes().forEach((m) => shadowGen.addShadowCaster(m));
  }

  return {
    root,
    bobTarget: mark,
    baseY: 2.75,
    breath,
    playTurnIn() {
      playGlbAnimation(root, "emote");
    },
    tick(t: number) {
      const bob = Math.sin(t * 0.003) * 0.08;
      mark.position.y = this.baseY + bob;
      markCore.position.y = this.baseY + bob;
      mark.rotation.z = t * 0.0015;

      // Slow idle frost breath — rhythmic exhales in the cold hub air
      const pulse = 0.5 + 0.5 * Math.sin(t * 0.0028);
      const fwdX = Math.sin(faceRot) * 0.32;
      const fwdZ = Math.cos(faceRot) * 0.32;
      breath.emitter = new Vector3(
        root.position.x + fwdX,
        root.position.y + 1.55,
        root.position.z + fwdZ,
      );
      breath.emitRate = 4 + pulse * 5;
      breath.direction1 = new Vector3(fwdX * 0.4 - 0.08, 0.06, fwdZ * 0.4);
      breath.direction2 = new Vector3(fwdX * 0.9 + 0.08, 0.28, fwdZ * 0.9 + 0.1);
    },
  };
}

export type QuestGiverNpc = Awaited<ReturnType<typeof spawnQuestGiver>>;
