import { tokens } from "../theme/realmfall-tokens";
import { Btn, Grid2, Heading, IcyBackdrop, InputMock, Sub, Viewport } from "../components/ui";

export function LoginScreen() {
  return (
    <IcyBackdrop>
      <Grid2>
        <div>
          <Heading>Enter Realmfall</Heading>
          <Sub>Sign in to enter The Shattered Vale — free to play forever.</Sub>
          <div style={{ marginTop: 20 }}>
            <InputMock label="Email" value="hero@realmfall.game" />
            <InputMock label="Password" value="••••••••" />
            <Btn primary href="http://localhost:5173/">
              Enter Real Game →
            </Btn>
            <p style={{ color: tokens.text.secondary, fontSize: 14, marginTop: 12, lineHeight: 1.5 }}>
              No account? Create one — 3 character slots per account.
            </p>
          </div>
        </div>
        <Viewport>
          <span style={{ color: tokens.world.ice, fontSize: 13, textAlign: "center", padding: 16 }}>
            Frost rift skyline · snow fields · Shattered Vale hub
          </span>
        </Viewport>
      </Grid2>
    </IcyBackdrop>
  );
}
