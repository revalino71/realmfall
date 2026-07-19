import { StandardMaterial, Color3, DynamicTexture, Scene } from "@babylonjs/core";

export function matFabric(scene: Scene, name: string, color: string, emissive = 0.08): StandardMaterial {
  const m = new StandardMaterial(name, scene);
  const c = Color3.FromHexString(color);
  m.diffuseColor = c;
  m.specularColor = Color3.FromHexString("#333344").scale(0.3);
  m.emissiveColor = c.scale(emissive);
  return m;
}

export function matMetal(scene: Scene, name: string, color: string, emissive = 0.12): StandardMaterial {
  const m = new StandardMaterial(name, scene);
  const c = Color3.FromHexString(color);
  m.diffuseColor = c;
  m.specularColor = Color3.FromHexString("#ddeeff");
  m.specularPower = 96;
  m.emissiveColor = c.scale(emissive);
  return m;
}

export function matIce(scene: Scene, name: string, color = "#b8d4f0", glow = 0.35): StandardMaterial {
  const m = new StandardMaterial(name, scene);
  const c = Color3.FromHexString(color);
  m.diffuseColor = c;
  m.specularColor = Color3.White();
  m.specularPower = 128;
  m.alpha = 0.92;
  m.emissiveColor = Color3.FromHexString("#4dd0e1").scale(glow);
  return m;
}

export function matSkin(scene: Scene, name: string, color: string): StandardMaterial {
  const m = new StandardMaterial(name, scene);
  const c = Color3.FromHexString(color);
  m.diffuseColor = c;
  m.specularColor = Color3.FromHexString("#ffeedd").scale(0.15);
  m.emissiveColor = c.scale(0.04);
  return m;
}

/** Crack / packed-ice bump for Frozen Lake surface */
export function createPackedIceTexture(scene: Scene, size = 256): DynamicTexture {
  const tex = new DynamicTexture("packedIceBump", size, scene, false);
  const ctx = tex.getContext();
  ctx.fillStyle = "#787878";
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 900; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const v = 90 + Math.floor(Math.random() * 90);
    ctx.fillStyle = `rgb(${v},${v + 4},${v + 10})`;
    ctx.fillRect(x, y, 1 + Math.random() * 2, 1 + Math.random() * 2);
  }
  ctx.strokeStyle = "rgba(40,55,70,0.55)";
  ctx.lineWidth = 1;
  for (let i = 0; i < 28; i++) {
    ctx.beginPath();
    let x = Math.random() * size;
    let y = Math.random() * size;
    ctx.moveTo(x, y);
    const segs = 3 + Math.floor(Math.random() * 5);
    for (let s = 0; s < segs; s++) {
      x += (Math.random() - 0.5) * 40;
      y += (Math.random() - 0.5) * 40;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  tex.update();
  return tex;
}

/** Subtle bump for snow sparkle under moonlight */
export function createSnowBumpTexture(scene: Scene, size = 256): DynamicTexture {
  const tex = new DynamicTexture("snowBump", size, scene, false);
  const ctx = tex.getContext();
  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 4000; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const v = 110 + Math.floor(Math.random() * 80);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(x, y, 1, 1);
  }
  tex.update();
  return tex;
}

/** Procedural snow ground texture — breaks up flat white */
export function createSnowGroundTexture(scene: Scene, size = 512): DynamicTexture {
  const tex = new DynamicTexture("snowGround", size, scene, false);
  const ctx = tex.getContext();
  ctx.fillStyle = "#e8eef4";
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 8000; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const g = 210 + Math.floor(Math.random() * 35);
    ctx.fillStyle = `rgb(${g},${g + 4},${g + 8})`;
    ctx.fillRect(x, y, 1 + Math.random() * 2, 1 + Math.random() * 2);
  }
  for (let i = 0; i < 120; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = 4 + Math.random() * 18;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, "rgba(180,200,220,0.25)");
    g.addColorStop(1, "rgba(180,200,220,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  tex.update();
  return tex;
}

/** Procedural roughness — bright = powdery snow, dark = packed/icy patches */
export function createSnowRoughnessTexture(scene: Scene, size = 512): DynamicTexture {
  const tex = new DynamicTexture("snowRough", size, scene, false);
  const ctx = tex.getContext();
  ctx.fillStyle = "#e8e8e8";
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 6000; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const v = 180 + Math.floor(Math.random() * 60);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(x, y, 1 + Math.random() * 2, 1 + Math.random() * 2);
  }
  for (let i = 0; i < 80; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = 6 + Math.random() * 20;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, "rgba(90,110,130,0.35)");
    g.addColorStop(1, "rgba(90,110,130,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  tex.update();
  return tex;
}

/** Cobble hub platform */
export function createStoneTexture(scene: Scene, size = 256): DynamicTexture {
  const tex = new DynamicTexture("stoneGround", size, scene, false);
  const ctx = tex.getContext();
  ctx.fillStyle = "#5a6578";
  ctx.fillRect(0, 0, size, size);
  const cols = 8;
  const cell = size / cols;
  for (let row = 0; row < cols; row++) {
    for (let col = 0; col < cols; col++) {
      const shade = 70 + Math.floor(Math.random() * 30);
      ctx.fillStyle = `rgb(${shade},${shade + 5},${shade + 12})`;
      const pad = 2;
      ctx.fillRect(col * cell + pad, row * cell + pad, cell - pad * 2, cell - pad * 2);
    }
  }
  tex.update();
  return tex;
}
