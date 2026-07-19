import { icyGradient, tokens, type Rarity } from "../theme/realmfall-tokens";
import type { CSSProperties, ReactNode } from "react";

export function IcyBackdrop({ children }: { children: ReactNode }) {
  return (
    <div style={{
      background: icyGradient,
      border: `1px solid ${tokens.border.gold}`,
      padding: 24,
      borderRadius: 2,
    }}>
      {children}
    </div>
  );
}

export function Panel({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return (
    <div style={{
      background: tokens.bg.panel,
      border: `1px solid ${tokens.border.gold}`,
      padding: 20,
      ...style,
    }}>
      {children}
    </div>
  );
}

export function Title({ children }: { children: ReactNode }) {
  return (
    <h1 style={{ fontFamily: tokens.font.display, fontSize: 28, color: tokens.accent.gold, letterSpacing: 2 }}>
      {children}
    </h1>
  );
}

export function Heading({ children }: { children: ReactNode }) {
  return (
    <h2 style={{ fontFamily: tokens.font.display, fontSize: 20, color: tokens.text.primary, marginBottom: 8 }}>
      {children}
    </h2>
  );
}

export function Sub({ children }: { children: ReactNode }) {
  return <p style={{ color: tokens.text.secondary, fontSize: 14, lineHeight: 1.5 }}>{children}</p>;
}

export function Btn({
  children,
  primary,
  onClick,
  href,
}: {
  children: ReactNode;
  primary?: boolean;
  onClick?: () => void;
  /** Real link — use for Play so Chrome/Safari always navigate (no JS-only click). */
  href?: string;
}) {
  const style: CSSProperties = {
    padding: "10px 18px",
    background: primary ? tokens.accent.gold : tokens.bg.elevated,
    color: primary ? "#0a0a0f" : tokens.text.primary,
    border: primary ? "none" : `1px solid ${tokens.border.default}`,
    fontWeight: 600,
    fontSize: 13,
    cursor: "pointer",
    textDecoration: "none",
    display: "inline-block",
  };
  if (href) {
    return (
      <a href={href} style={style}>
        {children}
      </a>
    );
  }
  return (
    <button type="button" onClick={onClick} style={style}>
      {children}
    </button>
  );
}

export function ProgressBar({ label, value, max, color }: { label: string; value: number; max: number; color: string }) {
  const pct = Math.min(100, (value / max) * 100);
  return (
    <div style={{ marginBottom: 8 }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: tokens.text.muted, marginBottom: 4 }}>
        <span>{label}</span>
        <span>{value}/{max}</span>
      </div>
      <div style={{ height: 8, background: tokens.bg.elevated, border: `1px solid ${tokens.border.default}` }}>
        <div style={{ width: `${pct}%`, height: "100%", background: color }} />
      </div>
    </div>
  );
}

export function RarityBadge({ rarity, label }: { rarity: Rarity; label?: string }) {
  return (
    <span style={{
      display: "inline-block",
      padding: "2px 8px",
      fontSize: 11,
      fontWeight: 600,
      color: tokens.rarity[rarity],
      border: `1px solid ${tokens.rarity[rarity]}55`,
      textTransform: "uppercase",
      letterSpacing: 1,
    }}>
      {label ?? rarity}
    </span>
  );
}

export function Viewport({ children }: { children?: ReactNode }) {
  return (
    <div style={{
      minHeight: 240,
      background: `linear-gradient(180deg, ${tokens.world.sky} 0%, ${tokens.bg.viewport} 100%)`,
      border: `1px solid ${tokens.border.default}`,
      position: "relative",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      overflow: "hidden",
    }}>
      <div style={{
        position: "absolute",
        inset: 0,
        background: `radial-gradient(ellipse at 50% 80%, ${tokens.world.ice}22 0%, transparent 60%)`,
        pointerEvents: "none",
      }} />
      {children ?? <span style={{ color: tokens.text.muted, fontSize: 13 }}>The Shattered Vale · icy 3D viewport</span>}
    </div>
  );
}

export function InputMock({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ padding: "10px 12px", border: `1px solid ${tokens.border.default}`, background: tokens.bg.elevated, marginBottom: 8 }}>
      <div style={{ fontSize: 11, color: tokens.text.muted, marginBottom: 4 }}>{label}</div>
      <div style={{ fontSize: 14 }}>{value}</div>
    </div>
  );
}

export function StatBox({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div style={{ padding: 16, background: tokens.bg.elevated, border: `1px solid ${tokens.border.default}`, textAlign: "center" }}>
      <div style={{ fontSize: 11, color: tokens.text.muted, marginBottom: 6, textTransform: "uppercase", letterSpacing: 1 }}>{label}</div>
      <div style={{ fontSize: 24, fontWeight: 600, color: color ?? tokens.text.primary }}>{value}</div>
    </div>
  );
}

export function Grid2({ children }: { children: ReactNode }) {
  return <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>{children}</div>;
}

export function Grid3({ children }: { children: ReactNode }) {
  return <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>{children}</div>;
}

export function ClassGrid({ children }: { children: ReactNode }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(170px, 1fr))", gap: 10 }}>
      {children}
    </div>
  );
}
