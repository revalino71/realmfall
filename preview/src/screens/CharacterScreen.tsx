import { useState } from "react";
import { tokens } from "../theme/realmfall-tokens";
import { PREVIEW_CLASSES } from "../theme/classes";
import { Btn, ClassGrid, Heading, IcyBackdrop, InputMock, Panel } from "../components/ui";

export function CharacterScreen() {
  const [selected, setSelected] = useState("warrior");

  return (
    <IcyBackdrop>
      <Heading>Create Your Fallen · Slot 2</Heading>
      <div style={{ maxWidth: 320, marginTop: 16 }}>
        <InputMock label="Character Name" value="Ashwalker" />
      </div>
      <ClassGrid>
        {PREVIEW_CLASSES.map((c) => (
          <Panel
            key={c.id}
            style={{
              padding: 12,
              border: selected === c.id ? `1px solid ${c.color}` : `1px solid ${tokens.border.default}`,
              background: selected === c.id ? tokens.bg.elevated : tokens.bg.panel,
              cursor: "pointer",
            }}
          >
            <div onClick={() => setSelected(c.id)}>
              <div style={{ fontWeight: 600, color: c.color, marginBottom: 4 }}>{c.name}</div>
              <div style={{ fontSize: 11, color: tokens.text.secondary, marginBottom: 4 }}>{c.role}</div>
              <div style={{ fontSize: 10, color: tokens.text.muted }}>HP {c.hp} · ATK {c.atk}</div>
              <div style={{ fontSize: 10, color: tokens.text.muted, marginTop: 4 }}>{c.signature}</div>
            </div>
          </Panel>
        ))}
      </ClassGrid>
      <div style={{ marginTop: 20, display: "flex", gap: 10 }}>
        <Btn primary href="http://localhost:5173/">
          Enter Real Game →
        </Btn>
        <Btn>Back to Select</Btn>
      </div>
    </IcyBackdrop>
  );
}
