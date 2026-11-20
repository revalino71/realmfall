import { useCallback, useEffect, useState } from "react";
import { CLASS_LIST, MAX_CHARACTER_SLOTS, theme, type CharacterClass } from "@realmfall/shared";
import { GameView, type SessionSummary } from "./ui/GameView";
import {
  login,
  register,
  devLogin,
  shouldDevSkipAuth,
  waitForServer,
  checkServerHealth,
  isProductionClient,
  fetchCharacters,
  createCharacter,
  deleteCharacter,
  fetchRetentionStatus,
  claimDailyStreak,
  type CharacterSlot,
  type User,
  type RetentionStatus,
} from "./lib/api";
import { fetchShopCatalog } from "./lib/shop";

type Screen = "login" | "select" | "create" | "game";

const TOKEN_KEY = "realmfall_token";

function formatSessionDuration(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return m > 0 ? `${m}m ${s}s` : `${s}s`;
}

export default function App() {
  const [screen, setScreen] = useState<Screen>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [token, setToken] = useState(() =>
    shouldDevSkipAuth() ? "" : localStorage.getItem(TOKEN_KEY) || ""
  );
  const [user, setUser] = useState<User | null>(null);
  const [characters, setCharacters] = useState<(CharacterSlot | null)[]>(Array(MAX_CHARACTER_SLOTS).fill(null));
  const [activeSlot, setActiveSlot] = useState<number | null>(null);
  const [newName, setNewName] = useState("");
  const [newClass, setNewClass] = useState<CharacterClass>("warrior");
  const [playing, setPlaying] = useState<CharacterSlot | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [isRegister, setIsRegister] = useState(false);
  const [retention, setRetention] = useState<RetentionStatus | null>(null);
  const [showStreakModal, setShowStreakModal] = useState(false);
  const [sessionSummary, setSessionSummary] = useState<SessionSummary | null>(null);
  const [gemBalance, setGemBalance] = useState(0);
  const [statusMsg, setStatusMsg] = useState("");

  const ensureServerReady = useCallback(async () => {
    if (shouldDevSkipAuth() || !isProductionClient()) return;
    setStatusMsg("Waking game server… free hosting can take ~30 seconds");
    const ok = await waitForServer(90_000, (n) => {
      setStatusMsg(`Waking game server… (${n * 3}s)`);
    });
    setStatusMsg("");
    if (!ok) throw new Error("Game server unavailable — it may still be starting. Wait a minute and try again.");
  }, []);

  const loadChars = useCallback(async (t: string) => {
    const slots = await fetchCharacters(t);
    setCharacters(slots);
    try {
      const status = await fetchRetentionStatus(t);
      setRetention(status);
      if (status.canClaim) setShowStreakModal(true);
    } catch { /* optional */ }
    try {
      const shop = await fetchShopCatalog(t);
      setGemBalance(shop.gemBalance);
    } catch { /* optional */ }
  }, []);

  useEffect(() => {
    if (!shouldDevSkipAuth()) return;
    let cancelled = false;
    setLoading(true);
    setError("");

    (async () => {
      const maxAttempts = 20;
      for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        if (cancelled) return;
        try {
          setStatusMsg(
            attempt === 1
              ? "Entering as admin..."
              : `Waiting for local server… (${attempt}/${maxAttempts})`,
          );
          await ensureServerReady();
          // Local play: poll /health until the API is reachable (avoids sticky "Failed to fetch").
          if (!isProductionClient()) {
            let ready = await checkServerHealth();
            for (let i = 0; !ready && i < 30 && !cancelled; i++) {
              setStatusMsg(`Starting game server… (${(i + 1) * 2}s)`);
              await new Promise((r) => setTimeout(r, 2000));
              ready = await checkServerHealth();
            }
            if (!ready) throw new Error("Local server not reachable on :2567 — is `npm run play` running?");
          }
          const result = await devLogin();
          if (cancelled) return;
          localStorage.setItem(TOKEN_KEY, result.token);
          setToken(result.token);
          setUser(result.user);
          await loadChars(result.token);
          if (cancelled) return;
          setStatusMsg("");
          setScreen("select");
          return;
        } catch (e) {
          const msg = e instanceof Error ? e.message : "Dev login failed";
          const retryable = /failed to fetch|network|load failed|unreachable|unavailable/i.test(msg);
          if (!retryable || attempt === maxAttempts) {
            setError(msg);
            setStatusMsg("");
            return;
          }
          await new Promise((r) => setTimeout(r, 1500));
        }
      }
    })().finally(() => {
      if (!cancelled) setLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [loadChars, ensureServerReady]);

  useEffect(() => {
    if (shouldDevSkipAuth() || !token || screen !== "login") return;
    setLoading(true);
    loadChars(token)
      .then(() => setScreen("select"))
      .catch((e) => {
        localStorage.removeItem(TOKEN_KEY);
        setToken("");
        setError(e instanceof Error ? e.message : "Session expired — please log in again");
      })
      .finally(() => setLoading(false));
  }, [token, screen, loadChars]);

  const panel: React.CSSProperties = {
    background: theme.bg.panel,
    border: `1px solid ${theme.border.gold}`,
    padding: 24,
    maxWidth: 480,
    width: "100%",
  };
  const input: React.CSSProperties = {
    width: "100%",
    padding: "10px 12px",
    background: theme.bg.elevated,
    border: `1px solid ${theme.border.default}`,
    color: theme.text.primary,
    marginBottom: 12,
  };
  const btnPrimary: React.CSSProperties = {
    width: "100%",
    padding: 12,
    background: theme.accent.gold,
    color: "#0a0a0f",
    border: "none",
    fontWeight: 600,
    cursor: "pointer",
  };
  const icyBg: React.CSSProperties = {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: `linear-gradient(180deg, ${theme.world.sky} 0%, ${theme.bg.base} 60%)`,
    padding: 24,
  };

  const handleAuth = async () => {
    setError("");
    setLoading(true);
    try {
      await ensureServerReady();
      const result = isRegister
        ? await register(email, password)
        : await login(email, password);
      localStorage.setItem(TOKEN_KEY, result.token);
      setToken(result.token);
      setUser(result.user);
      await loadChars(result.token);
      setScreen("select");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Auth failed");
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    if (shouldDevSkipAuth()) {
      setPlaying(null);
      setScreen("select");
      return;
    }
    localStorage.removeItem(TOKEN_KEY);
    setToken("");
    setUser(null);
    setPlaying(null);
    setScreen("login");
  };

  if (screen === "game" && playing && token) {
    return (
      <GameView
        token={token}
        characterId={playing.id}
        name={playing.name}
        characterClass={playing.characterClass as CharacterClass}
        onDisconnect={(summary) => {
          setPlaying(null);
          if (summary && (summary.kills > 0 || summary.xpEarned > 0 || summary.goldEarned > 0 || (summary.questsTurnedIn ?? 0) > 0)) {
            setSessionSummary(summary);
          }
          loadChars(token);
          setScreen("select");
        }}
      />
    );
  }

  if (screen === "login") {
    if (shouldDevSkipAuth()) {
      return (
        <div style={icyBg}>
          <div style={panel}>
            <h1 style={{ fontFamily: "Cinzel, serif", color: theme.accent.gold, fontSize: 32, marginBottom: 4 }}>Realmfall</h1>
            <p style={{ color: theme.text.secondary, fontSize: 13 }}>
              {loading ? (statusMsg || "Entering as admin...") : error || "Starting dev session..."}
            </p>
          </div>
        </div>
      );
    }
    return (
      <div style={icyBg}>
        <div style={panel}>
          <h1 style={{ fontFamily: "Cinzel, serif", color: theme.accent.gold, fontSize: 32, marginBottom: 4 }}>Realmfall</h1>
          <p style={{ color: theme.text.secondary, fontSize: 13, marginBottom: 20 }}>
            When the realms collapse, only the fallen rise.
          </p>
          <input style={input} placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <input
            style={input}
            type="password"
            placeholder="Password (6+ chars)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {error && <p style={{ color: "#f87171", fontSize: 13, marginBottom: 12 }}>{error}</p>}
          {statusMsg && !error && <p style={{ color: theme.world.rift, fontSize: 13, marginBottom: 12 }}>{statusMsg}</p>}
          <button style={btnPrimary} disabled={loading} onClick={handleAuth}>
            {loading ? (statusMsg || "Connecting...") : isRegister ? "Create Account" : "Enter Realmfall"}
          </button>
          <button
            style={{ ...btnPrimary, marginTop: 8, background: "transparent", color: theme.text.secondary, border: `1px solid ${theme.border.default}` }}
            onClick={() => setIsRegister(!isRegister)}
          >
            {isRegister ? "Already have an account? Login" : "New fallen? Register"}
          </button>
        </div>
      </div>
    );
  }

  if (screen === "create" && activeSlot !== null && token) {
    return (
      <div style={icyBg}>
        <div style={{ ...panel, maxWidth: 640 }}>
          <h2 style={{ fontFamily: "Cinzel, serif", marginBottom: 16 }}>Create Your Fallen · Slot {activeSlot + 1}</h2>
          <input style={input} placeholder="Character name" value={newName} onChange={(e) => setNewName(e.target.value)} maxLength={20} />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(170px, 1fr))", gap: 10, marginBottom: 16 }}>
            {CLASS_LIST.map((c) => (
              <button
                key={c.id}
                onClick={() => setNewClass(c.id)}
                style={{
                  padding: 12,
                  textAlign: "left",
                  cursor: "pointer",
                  background: newClass === c.id ? theme.bg.elevated : theme.bg.base,
                  border: newClass === c.id ? `1px solid ${theme.class[c.id]}` : `1px solid ${theme.border.default}`,
                  color: theme.text.primary,
                }}
              >
                <div style={{ fontWeight: 600, color: theme.class[c.id] }}>{c.name}</div>
                <div style={{ fontSize: 11, color: theme.text.secondary, marginTop: 4 }}>{c.role}</div>
                <div style={{ fontSize: 10, color: theme.text.muted, marginTop: 4 }}>HP {c.hp} · ATK {c.atk}</div>
              </button>
            ))}
          </div>
          {error && <p style={{ color: "#f87171", fontSize: 13, marginBottom: 12 }}>{error}</p>}
          <button
            style={btnPrimary}
            disabled={!newName.trim() || loading}
            onClick={async () => {
              setLoading(true);
              setError("");
              try {
                const char = await createCharacter(token, activeSlot, newName.trim(), newClass);
                await loadChars(token);
                setPlaying(char);
                setScreen("game");
              } catch (e) {
                setError(e instanceof Error ? e.message : "Failed");
              } finally {
                setLoading(false);
              }
            }}
          >
            Enter the Realm
          </button>
          <button style={{ ...btnPrimary, marginTop: 8, background: theme.bg.elevated, color: theme.text.secondary }} onClick={() => setScreen("select")}>
            Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={icyBg}>
      {showStreakModal && retention && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100 }}>
          <div style={{ ...panel, maxWidth: 360, textAlign: "center" }}>
            <h3 style={{ fontFamily: "Cinzel, serif", color: theme.accent.gold, marginBottom: 8 }}>Daily Login · Day {retention.streakDay}</h3>
            <p style={{ color: theme.text.secondary, fontSize: 13, marginBottom: 16 }}>
              Claim {retention.reward.gold} gold{retention.reward.gems ? ` + ${retention.reward.gems} gems` : ""}
            </p>
            <button
              style={btnPrimary}
              onClick={async () => {
                try {
                  await claimDailyStreak(token);
                  setShowStreakModal(false);
                } catch (e) {
                  setError(e instanceof Error ? e.message : "Claim failed");
                }
              }}
            >
              Claim Reward
            </button>
            <button style={{ ...btnPrimary, marginTop: 8, background: "transparent", color: theme.text.muted, border: `1px solid ${theme.border.default}` }} onClick={() => setShowStreakModal(false)}>
              Later
            </button>
          </div>
        </div>
      )}
      {sessionSummary && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100 }}>
          <div style={{ ...panel, maxWidth: 360, textAlign: "center" }}>
            <h3 style={{ fontFamily: "Cinzel, serif", color: theme.accent.gold, marginBottom: 12 }}>Session Summary</h3>
            {sessionSummary.durationMs !== undefined && sessionSummary.durationMs > 0 && (
              <p style={{ color: theme.text.secondary, marginBottom: 10, fontSize: 13 }}>
                Time played: {formatSessionDuration(sessionSummary.durationMs)}
              </p>
            )}
            <p style={{ color: theme.text.primary, marginBottom: 6 }}>+{sessionSummary.xpEarned} XP</p>
            <p style={{ color: theme.text.primary, marginBottom: 6 }}>+{sessionSummary.goldEarned} gold</p>
            <p style={{ color: theme.text.primary, marginBottom: 6 }}>{sessionSummary.kills} kills</p>
            {(sessionSummary.questsTurnedIn ?? 0) > 0 && (
              <p style={{ color: theme.text.primary, marginBottom: 16 }}>{sessionSummary.questsTurnedIn} quest(s) turned in</p>
            )}
            {(sessionSummary.questsTurnedIn ?? 0) === 0 && <div style={{ marginBottom: 16 }} />}
            <button style={btnPrimary} onClick={() => setSessionSummary(null)}>Continue</button>
          </div>
        </div>
      )}
      <div style={{ ...panel, maxWidth: 560 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <div>
            <h2 style={{ fontFamily: "Cinzel, serif", marginBottom: 4 }}>Character Select</h2>
            <p style={{ color: theme.text.secondary, fontSize: 13 }}>{user?.email || email} · {gemBalance} Gems · The Shattered Vale{shouldDevSkipAuth() ? " · Admin" : ""}</p>
          </div>
          <button onClick={logout} style={{ fontSize: 12, color: theme.text.muted, background: "none", border: "none", cursor: "pointer" }}>
            Logout
          </button>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {characters.every((c) => !c) && (
            <p style={{ color: theme.text.secondary, fontSize: 13, marginBottom: 4 }}>
              No characters yet — pick a slot and click <strong style={{ color: theme.accent.gold }}>Create New</strong>, then <strong style={{ color: theme.accent.gold }}>Play</strong>.
            </p>
          )}
          {characters.map((char, i) => (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                padding: 14,
                background: theme.bg.elevated,
                border: `1px solid ${theme.border.default}`,
              }}
            >
              {char ? (
                <>
                  <div style={{ width: 4, height: 40, background: theme.class[char.characterClass as CharacterClass] || theme.class.warrior }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600 }}>{char.name}</div>
                    <div style={{ fontSize: 12, color: theme.text.secondary }}>
                      {char.characterClass} · Lv {char.level}
                    </div>
                  </div>
                  <button
                    style={{ padding: "8px 16px", background: theme.accent.gold, color: "#0a0a0f", border: "none", fontWeight: 600, cursor: "pointer" }}
                    onClick={() => {
                      setShowStreakModal(false);
                      setPlaying(char);
                      setScreen("game");
                    }}
                  >
                    Play
                  </button>
                  <button
                    style={{ padding: "8px 10px", background: "transparent", border: `1px solid ${theme.border.default}`, color: theme.text.muted, cursor: "pointer", fontSize: 11 }}
                    onClick={async () => {
                      if (!confirm(`Delete ${char.name}?`)) return;
                      await deleteCharacter(token, char.id);
                      await loadChars(token);
                    }}
                  >
                    Del
                  </button>
                </>
              ) : (
                <>
                  <div style={{ flex: 1, color: theme.text.muted, fontSize: 13 }}>Slot {i + 1} — Empty</div>
                  <button
                    style={{ padding: "8px 16px", background: theme.bg.base, border: `1px solid ${theme.border.gold}`, color: theme.accent.gold, cursor: "pointer" }}
                    onClick={() => {
                      setActiveSlot(i);
                      setNewName("");
                      setScreen("create");
                    }}
                  >
                    Create New
                  </button>
                </>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
