import { Scene, MeshBuilder, StandardMaterial, Color3, Mesh, TransformNode } from "@babylonjs/core";
import { theme } from "@realmfall/shared";

/** Gold ring under the Tab-selected mob */
export class TargetRing {
  private ring: Mesh | null = null;
  private mat: StandardMaterial | null = null;
  private mobId: string | null = null;

  update(
    scene: Scene,
    mobId: string | null,
    root: TransformNode | undefined,
    mobType: string | undefined,
    t: number,
  ) {
    if (!mobId || !root) {
      this.hide();
      return;
    }

    if (this.mobId !== mobId || !this.ring) {
      this.dispose();
      this.mobId = mobId;
      const radius = mobType === "frostbound_behemoth" ? 2.2 : mobType === "ice_wolf" ? 0.9 : 1.1;
      this.ring = MeshBuilder.CreateTorus(`targetRing_${mobId}`, {
        diameter: radius * 2,
        thickness: 0.06,
        tessellation: 32,
      }, scene);
      this.ring.rotation.x = Math.PI / 2;
      this.mat = new StandardMaterial(`targetRingMat_${mobId}`, scene);
      this.mat.emissiveColor = Color3.FromHexString(theme.accent.gold).scale(0.85);
      this.mat.alpha = 0.75;
      this.mat.disableLighting = true;
      this.ring.material = this.mat;
    }

    const pulse = 0.7 + Math.sin(t * 0.006) * 0.25;
    if (this.mat) this.mat.emissiveColor = Color3.FromHexString(theme.accent.gold).scale(pulse);
    this.ring!.position.set(root.position.x, 0.08, root.position.z);
    this.ring!.rotation.y = t * 0.001;
  }

  hide() {
    this.mobId = null;
    this.dispose();
  }

  dispose() {
    this.ring?.dispose();
    this.ring = null;
    this.mat = null;
  }
}
