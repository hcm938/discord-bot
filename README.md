# Discord bot multi-commandes (FR)

Ce bot Discord en Node.js expose **79 fonctionnalités** regroupées en **14 commandes slash racines** (anti-limite Discord).

## Installation

```bash
npm install
cp .env.example .env
```

Variables requises:

- `DISCORD_TOKEN`
- `DISCORD_CLIENT_ID`
- `DISCORD_GUILD_ID`
- `VERIFICATION_ROLE_ID` (optionnel, rôle donné après captcha validé)
- `GEMINI_API_KEY` (optionnel, requis pour `/ai`)
- `MAIN_GUILD_ID` + `MAIN_NOTIFY_CHANNEL_ID` (optionnel, notif quand le bot rejoint un nouveau serveur)

## Démarrage

```bash
npm start
```

## Commandes ajoutées

### ✅ Mode anti-limite (recommandé)
Commandes racines utilisées:
`/help` `/language` `/ai` `/captcha` `/config-ticket` `/dispatch` `/roblox` `/robux` `/mawaquit` `/ai-tools` `/moderation` `/economy` `/utility` `/games`

### 🤖 IA & Génération
`/analyze` `/ai` `/language` `/debate` `/ideas` `/imagine` `/lyrics` `/scriptgenerator` `/script-generator` `/social` `/transcribe` `/vibecheck` `/websearch`

### 🛡️ Modération & Gestion
`/moderation` `/modifyserver` `/logs` `/report` `/captcha` `/config-ticket` `/dispatch` `/ban` `/kick` `/timeout` `/unban` `/clear` `/slowmode` `/lock` `/unlock` `/nuke`

### 💰 Économie & Boutique
`/balance` `/economy` `/heist` `/shop` `/shopmanager` `/leaderboard` `/daily`

### 🛠️ Utilitaire & Info
`/botinfo` `/calc` `/clonemsg` `/discorduser` `/embed` `/help` `/timer` `/utcedit` `/utctime` `/mawaquit` `/ping` `/serverinfo` `/userinfo` `/avatar` `/poll` `/remind` `/translate` `/quote` `/afk` `/backup` `/autorole` `/welcome` `/goodbye`

### 🎮 Jeux & Fun
`/duel` `/fakeban` `/ghostping` `/glitch` `/reversetalk` `/rpg-start` `/scramble` `/spotify` `/wordbomb` `/meme` `/snipe` `/giveaway` `/level` `/rank` `/music-play` `/music-skip` `/music-stop` `/music-queue`

### 🎮 Roblox
`/roblox` (lookup profil par ID) et `/robux` (conversion Robux -> USD/EUR/GBP)

---

## Notes

- `/help` affiche un menu par catégorie.
- `/roblox` interroge l’API publique Roblox.
- `/robux` applique un taux simplifié: `80 Robux ≈ 1 USD` puis convertit en EUR/GBP.
- `/captcha` propose `create` (génération d’un code 6 caractères, 5 min) et `verify` (validation du code). Si `VERIFICATION_ROLE_ID` est défini, le rôle est attribué automatiquement.
- `/config-ticket` crée un panel avec bouton. Quand un membre clique, un salon ticket privé est créé automatiquement.
- `/dispatch` permet de créer un embed premium “style Dispatch” (titre, description, couleur hex).
- `/mawaquit` récupère les horaires de prière (Fajr, Dhuhr, Asr, Maghrib, Isha...) par ville/pays.
- `/ai` répond à des questions en français via l’API Gemini (`GEMINI_API_KEY` requis).
- Quand un membre rejoint le serveur, le bot propose un choix **Français / English** avec boutons.
- La préférence de langue est aussi modifiable avec `/language`.
- Les réponses commandes génériques et menu d’aide sont envoyées en **éphémère** et adaptées selon la langue choisie.
- Pour contourner la limite de commandes racines, les fonctionnalités sont regroupées en packs avec sous-commandes (`/ai-tools`, `/moderation`, `/economy`, `/utility`, `/games`).
- Sécurité ajoutée: captcha hashé côté serveur, anti brute-force captcha (5 essais puis blocage 10 min), nettoyage des caractères de contrôle sur `/ai`, limitation de longueur question et timeout réseau IA.
- Event `guildCreate`: quand le bot rejoint un nouveau serveur, une notification est envoyée dans le salon du serveur principal configuré (`MAIN_GUILD_ID` + `MAIN_NOTIFY_CHANNEL_ID`).
- Les autres commandes sont initialisées avec une réponse "feature embed" prête à être branchée à des APIs/services réels.
