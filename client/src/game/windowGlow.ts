import {
  Scene, MeshBuilder, StandardMaterial, Color3, PointLight, Mesh,
} from "@babylonjs/core";

export interface WindowGlowRefs {
  panes: { mesh: Mesh; mat: StandardMaterial; phase: number; warm: boolean }[];
  lights: PointLight[];
}

/** Soft lit windows in ruins / hub — warm hearth or cold blue. */
export function createWindowGlow(scene: Scene): WindowGlowRefs {
  const panes: WindowGlowRefs["panes"] = [];
  const lights: PointLight[] = [];

  const windows: {
    x: number; y: number; z: number; rotY: number;
    w: number; h: number; warm: boolean;
  }[] = [
    // Frostmere ruin wall windows
    { x: 19.6, y: 1.4, z: 59.85, rotY: 0.35, w: 0.55, h: 0.7, warm: true },
    { x: 20.8, y: 1.35, z: 60.45, rotY: 0.35, w: 0.45, h: 0.55, warm: true },
    // Ruin side wall
    { x: 22.85, y: 1.2, z: 62.2, rotY: -0.2, w: 0.4, h: 0.5, warm: false },
    // Tower stub slit
    { x: -25.3, y: 2.0, z: 68.2, rotY: 0.4, w: 0.35, h: 0.55, warm: true },
    // Hub lean-to between crates (tiny warm glow)
    { x: -2.6, y: 0.9, z: 6.5, rotY: 0.15, w: 0.4, h: 0.35, warm: true },
    // Watchtower approach
    { x: -26.2, y: 1.7, z: 67.6, rotY: -0.3, w: 0.3, h: 0.45, warm: false },
  ];

  windows.forEach((w, i) => {
    const mat = new StandardMaterial(`windowGlowMat_${i}`, scene);
    mat.disableLighting = true;
    mat.emissiveColor = Color3.FromHexString(w.warm ? "#ffb070" : "#8ec8e8").scale(0.55);
    mat.alpha = 0.85;

    const pane = MeshBuilder.CreateBox(`windowPane_${i}`, {
      width: w.w, height: w.h, depth: 0.06,
    }, scene);
    pane.position.set(w.x, w.y, w.z);
    pane.rotation.y = w.rotY;
    pane.material = mat;
    pane.isPickable = false;
    panes.push({ mesh: pane, mat, phase: Math.random() * Math.PI * 2, warm: w.warm });

    // Thin frame
    const frameMat = new StandardMaterial(`windowFrameMat_${i}`, scene);
    frameMat.diffuseColor = Color3.FromHexString("#3a3028");
    frameMat.emissiveColor = Color3.FromHexString("#2a2420").scale(0.1);
    const frame = MeshBuilder.CreateBox(`windowFrame_${i}`, {
      width: w.w + 0.1, height: w.h + 0.1, depth: 0.04,
    }, scene);
    frame.position.set(w.x, w.y, w.z);
    frame.rotation.y = w.rotY;
    frame.material = frameMat;
    frame.isPickable = false;

    const light = new PointLight(`windowLight_${i}`, pane.position.clone(), scene);
    light.diffuse = Color3.FromHexString(w.warm ? "#ffb070" : "#9ad0f0");
    light.intensity = w.warm ? 0.45 : 0.3;
    light.range = w.warm ? 7 : 5;
    lights.push(light);
  });

  return { panes, lights };
}

export function updateWindowGlow(refs: WindowGlowRefs, t: number, playerX: number, playerZ: number) {
  refs.panes.forEach((p, i) => {
    const flicker =
      0.75
      + Math.sin(t * 0.0035 + p.phase) * 0.12
      + Math.sin(t * 0.011 + p.phase * 1.7) * 0.08;
    const hex = p.warm ? "#ffb070" : "#8ec8e8";
    p.mat.emissiveColor = Color3.FromHexString(hex).scale(0.4 + flicker * 0.35);
    const light = refs.lights[i];
    if (light) {
      const near = Math.hypot(p.mesh.position.x - playerX, p.mesh.position.z - playerZ) < 55;
      light.setEnabled(near);
      light.intensity = near ? (p.warm ? 0.35 : 0.22) * flicker : 0;
    }
  });
}
