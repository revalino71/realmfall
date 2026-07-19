import { Scene, MeshBuilder, StandardMaterial, Color3, Mesh, TransformNode } from "@babylonjs/core";
import { theme } from "@realmfall/shared";

/** Attack telegraph ring + persistent enrage frost aura for the world boss */
export class BossTelegraph {
  private ring: Mesh | null = null;
  private mat: StandardMaterial | null = null;
  private aura: Mesh | null = null;
  private auraMat: StandardMaterial | null = null;

  update(scene: Scene, bossRoot: TransformNode | undefined, attacking: boolean, t: number, hpPct = 1) {
    if (!bossRoot) {
      this.hide();
      return;
    }

    const enraged = hpPct <= 0.25;
    this.updateEnrageAura(scene, bossRoot, t, enraged);

    if (!attacking) {
      this.hideAttackRing();
      return;
    }

    const color = enraged ? "#f97316" : "#ef4444";

    if (!this.ring) {
      this.ring = MeshBuilder.CreateTorus("bossTelegraph", { diameter: enraged ? 6.2 : 5.5, thickness: 0.14, tessellation: 40 }, scene);
      this.ring.rotation.x = Math.PI / 2;
      this.mat = new StandardMaterial("bossTelegraphMat", scene);
      this.mat.emissiveColor = Color3.FromHexString(color).scale(0.95);
      this.mat.alpha = 0.65;
      this.mat.disableLighting = true;
      this.ring.material = this.mat;
    }

    const pulseSpeed = enraged ? 0.028 : 0.018;
    const pulse = 0.55 + Math.sin(t * pulseSpeed) * (enraged ? 0.45 : 0.35);
    if (this.mat) this.mat.emissiveColor = Color3.FromHexString(color).scale(pulse);
    this.ring.position.set(bossRoot.position.x, 0.1, bossRoot.position.z);
    this.ring.scaling.setAll((enraged ? 0.95 : 0.85) + Math.sin(t * (enraged ? 0.02 : 0.012)) * (enraged ? 0.18 : 0.12));
    this.ring.rotation.z = t * (enraged ? 0.004 : 0.002);
  }

  private updateEnrageAura(scene: Scene, bossRoot: TransformNode, t: number, enraged: boolean) {
    if (!enraged) {
      this.hideEnrageAura();
      return;
    }
    if (!this.aura) {
      this.aura = MeshBuilder.CreateTorus("bossEnrageAura", { diameter: 7.5, thickness: 0.22, tessellation: 48 }, scene);
      this.aura.rotation.x = Math.PI / 2;
      this.auraMat = new StandardMaterial("bossEnrageAuraMat", scene);
      this.auraMat.emissiveColor = Color3.FromHexString(theme.world.rift).scale(0.75);
      this.auraMat.alpha = 0.42;
      this.auraMat.disableLighting = true;
      this.aura.material = this.auraMat;
    }
    const pulse = 0.65 + Math.sin(t * 0.014) * 0.35;
    if (this.auraMat) this.auraMat.emissiveColor = Color3.FromHexString("#f97316").scale(pulse * 0.85);
    this.aura.position.set(bossRoot.position.x, 0.08, bossRoot.position.z);
    this.aura.scaling.setAll(1 + Math.sin(t * 0.009) * 0.12);
    this.aura.rotation.z = -t * 0.003;
  }

  private hideAttackRing() {
    this.ring?.dispose();
    this.ring = null;
    this.mat = null;
  }

  private hideEnrageAura() {
    this.aura?.dispose();
    this.aura = null;
    this.auraMat = null;
  }

  hide() {
    this.hideAttackRing();
    this.hideEnrageAura();
  }

  dispose() {
    this.hide();
  }
}
