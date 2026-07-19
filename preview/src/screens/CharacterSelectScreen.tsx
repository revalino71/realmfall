import { tokens } from "../theme/realmfall-tokens";
import { PREVIEW_CLASSES, MAX_CHARACTER_SLOTS } from "../theme/classes";
import { Btn, Heading, IcyBackdrop, Panel, Sub } from "../components/ui";

const SLOTS = [
  { name: "Ashwalker", classId: "warrior" as const, level: 7 },
  null,
  null,
] satisfies ({ name: string; classId: keyof typeof tokens.class; level: number } | null)[];

export function CharacterSelectScreen() {
  return (
    <IcyBackdrop>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 }}>
        <div>
          <Heading>Character Select</Heading>
          <Sub>hero@realmfall.game · 340 Gems · The Shattered Vale</Sub>
        </div>
        <Btn>Logout</Btn>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {SLOTS.map((char, i) => (
          <Panel
            key={i}
            style={{
              padding: 14,
              display: "flex",
              alignItems: "center",
              gap: 12,
              background: tokens.bg.elevated,
            }}
          >
            {char ? (
              <>
                <div style={{ width: 4, height: 40, background: tokens.class[char.classId] }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600 }}>{char.name}</div>
                  <div style={{ fontSize: 12, color: tokens.text.secondary }}>
                    {char.classId} · Lv {char.level}
                  </div>
                </div>
                <Btn primary href="http://localhost:5173/">
                  Play Real Game →
                </Btn>
                <Btn>Del</Btn>
              </>
            ) : (
              <>
                <div style={{ flex: 1, color: tokens.text.muted, fontSize: 13 }}>Slot {i + 1} — Empty</div>
                <Btn>Create New</Btn>
              </>
            )}
          </Panel>
        ))}
      </div>
      <p style={{ color: tokens.text.muted, fontSize: 14, marginTop: 16, lineHeight: 1.5 }}>
        {MAX_CHARACTER_SLOTS} slots max · {PREVIEW_CLASSES.length} classes · pick a slot, create, then Play
      </p>
    </IcyBackdrop>
  );
}
