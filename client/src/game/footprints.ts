import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3,
} from "@babylonjs/core";
import { inFrozenLake } from "@realmfall/shared";
import { groundHeightAt } from "./environment.js";
import { onFrostCrust } from "./puddleFreeze.js";

interface FootprintEntry {
  mesh: Mesh;
  mat: StandardMaterial;
  born: number;
  life: number;
}

interface TrackState {
  x: number;
  z: number;
  foot: number;
}

const MAX_PRINTS = 96;
const STEP_DIST = 0.52;
const LIFE_SNOW_MS = 22_000;
const LIFE_ICE_MS = 5_500;

export class FootprintTrail {
  private prints: FootprintEntry[] = [];
  private tracks = new Map<string, TrackState>();

  track(
    scene: Scene,
    id: string,
    x: number,
    z: number,
    rotY: number,
    moving: boolean,
    now: number,
    colorHex = "#8899aa",
  ) {
    if (!moving) {
      this.tracks.delete(id);
      return;
    }

    const prev = this.tracks.get(id);
    if (prev && Math.hypot(x - prev.x, z - prev.z) < STEP_DIST) return;

    const foot = prev ? 1 - prev.foot : 0;
    const side = foot === 0 ? -1 : 1;
    const ox = Math.cos(rotY) * side * 0.14;
    const oz = -Math.sin(rotY) * side * 0.14;
    const px = x + ox;
    const pz = z + oz;

    this.tracks.set(id, { x, z, foot });

    const onIce = inFrozenLake(px, pz);
    const onFrost = !onIce && onFrostCrust(px, pz);
    const mat = new StandardMaterial(`footMat_${id}_${now}`, scene);
    mat.diffuseColor = Color3.FromHexString(onIce || onFrost ? "#c8e4f4" : "#c8d4e0");
    mat.emissiveColor = Color3.FromHexString(onIce || onFrost ? "#a8d8f0" : colorHex)
      .scale(onIce ? 0.18 : onFrost ? 0.14 : 0.08);
    mat.specularColor = Color3.FromHexString("#ffffff").scale(onIce ? 0.45 : onFrost ? 0.35 : 0.15);
    mat.alpha = onIce ? 0.65 : onFrost ? 0.6 : 0.55;

    const print = MeshBuilder.CreateDisc(`foot_${id}_${now}`, {
      radius: onIce ? 0.13 : onFrost ? 0.12 : 0.11,
      tessellation: 12,
    }, scene);
    print.rotation.x = Math.PI / 2;
    print.rotation.y = rotY + (foot === 0 ? -0.15 : 0.15);
    print.position = new Vector3(px, groundHeightAt(px, pz) + (onIce ? 0.09 : onFrost ? 0.06 : 0.03), pz);
    print.scaling.set(0.55, 1, 0.85);
    print.material = mat;
    print.receiveShadows = false;

    this.prints.push({
      mesh: print,
      mat,
      born: now,
      life: onIce ? LIFE_ICE_MS : onFrost ? 10_000 : LIFE_SNOW_MS,
    });
    if (this.prints.length > MAX_PRINTS) {
      const old = this.prints.shift();
      old?.mesh.dispose();
      old?.mat.dispose();
    }
  }

  tick(now: number) {
    this.prints = this.prints.filter(({ mesh, mat, born, life }) => {
      const age = now - born;
      if (age >= life) {
        mesh.dispose();
        mat.dispose();
        return false;
      }
      const u = age / life;
      // Ice prints shrink + fade (melt); snow just fades
      mat.alpha = (life <= LIFE_ICE_MS ? 0.65 : 0.55) * (1 - u);
      if (life <= LIFE_ICE_MS) {
        const s = 1 - u * 0.55;
        mesh.scaling.set(0.55 * s, 1, 0.85 * s);
      }
      return true;
    });
  }

  dispose() {
    this.prints.forEach((p) => {
      p.mesh.dispose();
      p.mat.dispose();
    });
    this.prints = [];
    this.tracks.clear();
  }
}
