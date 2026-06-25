# Realmfall — 2-Day Build Sprint

**Goal:** Push the MVP as far as possible — playable, feel-good, shippable.

## Day 1 — Core feel ✅

- [x] Fix weapon cosmetic equip slot (`weapon_skin`)
- [x] Quest XP → level recalc on claim
- [x] Class combat: ranger range, mage dmg, warrior reduction, rogue faster attacks
- [x] Inventory sell (slot + sell junk)
- [x] Boss co-op rewards (all damagers get XP/gold)
- [x] Dead boss removed from world
- [x] Starter quest chain (3 quests)
- [x] Levels 1–20
- [x] +4 mob spawn points (+ outskirts zone)
- [x] Chat rate limit + basic profanity filter
- [x] Tutorial overlay (first session)
- [x] Cooldown HUD (attack + class ability)
- [x] Battle pass mini-HUD in game

## Day 2 — Content + ship

- [x] Hub quest giver marker / NPC prop
- [x] Mount cosmetic (+speed + wolf mesh)
- [x] Victory emote hotkey (V)
- [x] Mobile touch controls (joystick + attack + ability FABs)
- [x] Smoke test script (`npm run smoke`)
- [x] Rift Outskirts zone (sign + spawns + story quest)
- [x] Class Q abilities (all 5 classes)
- [x] Fantasy GLB models (soldier/robot + per-class mapping)
- [ ] **Ship:** game server live (Fly or Render) + client redeploy

### Deploy (pick one)

**Fly (logged in as mibanimations@gmail.com — needs credit card on org):**
```bash
npm run deploy:server
# prompts for Supabase password only
npm run deploy:client:prod -- https://realmfall.fly.dev
```

**Render (no credit card):**
```bash
./scripts/prepare-github.sh   # init git + push to GitHub
# Render dashboard → Blueprint → render.yaml → set DATABASE_URL
npm run deploy:client:prod -- https://YOUR-APP.onrender.com
```

## Play locally

```bash
cd ~/Projects/realmfall
npm run play
npm run smoke   # after server is up
npm run download:models   # refresh GLBs
```

## Class abilities (Q)

| Class | Ability |
|-------|---------|
| Warrior | Shield Bash |
| Mage | Frost Nova |
| Rogue | Shadow Strike |
| Healer | Renew |
| Ranger | Power Shot |
