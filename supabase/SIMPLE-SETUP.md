# Supabase — simple setup (non-coder friendly)

Your Supabase project: **lfnhkfazjqumnkkmirkh**  
Your game website (already live): **https://realmfall.pages.dev**

You only need **one password** to finish setup.

---

## Step 1 — Get your database password

**If you remember the password** you typed when you created the Supabase project → skip to Step 2.

**If you forgot:**

1. Open: https://supabase.com/dashboard/project/lfnhkfazjqumnkkmirkh/database/settings  
2. Find **Database password**  
3. Click **Reset database password**  
4. Copy the **new password** somewhere safe (Notes app)

---

## Step 2 — Deploy the game server

Open **Terminal** on your Mac and paste these two lines (one at a time):

```bash
cd ~/Projects/realmfall
./scripts/easy-deploy-server.sh
```

When it asks for a password, paste your Supabase database password and press Enter.

Wait ~2–3 minutes. When it says “Deployment complete”, open:

**https://realmfall.pages.dev**

Create an account and play.

---

## That’s it

| What | Where | Cost |
|------|--------|------|
| Game website | Cloudflare | Free |
| Player saves | Supabase | Free |
| Multiplayer server | Fly.io | Free / cheap |

---

## Or: paste password in chat

If you want the AI to run deploy for you, reply with **only your Supabase database password**.  
It will not be saved in the code — only sent to Fly.io as a secret.

Do **not** share your Supabase account login — only the **database password**.
