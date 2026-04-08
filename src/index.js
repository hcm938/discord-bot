import 'dotenv/config';
import {
  Client,
  GatewayIntentBits,
  SlashCommandBuilder,
  REST,
  Routes,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ChannelType,
  PermissionFlagsBits,
  Events,
} from 'discord.js';
import crypto from 'node:crypto';

const {
  DISCORD_TOKEN,
  DISCORD_CLIENT_ID,
  DISCORD_GUILD_ID,
  VERIFICATION_ROLE_ID,
  GEMINI_API_KEY,
  MAIN_GUILD_ID,
  MAIN_NOTIFY_CHANNEL_ID,
} = process.env;

if (!DISCORD_TOKEN || !DISCORD_CLIENT_ID || !DISCORD_GUILD_ID) {
  console.error('Variables manquantes: DISCORD_TOKEN, DISCORD_CLIENT_ID, DISCORD_GUILD_ID');
  process.exit(1);
}

const CATEGORIES = {
  ai: '🤖 IA & Génération',
  moderation: '🛡️ Modération & Gestion',
  economy: '💰 Économie & Boutique',
  utility: '🛠️ Utilitaire & Info',
  games: '🎮 Jeux & Fun',
  roblox: '🎮 Roblox',
};

const COMMANDS = [
  { name: 'analyze', description: 'Analyse image/fichier de code (IA Gemini)', category: 'ai', feature: 'Analyse IA d’image/code.' },
  { name: 'ai', description: 'Pose une question et reçois une réponse IA', category: 'ai', feature: 'Assistant IA conversationnel.' },
  { name: 'debate', description: 'Argumente pour ou contre un sujet', category: 'ai', feature: 'Débat IA pour/contre.' },
  { name: 'ideas', description: 'Génère des idées Roblox/bot', category: 'ai', feature: 'Génération d’idées créatives.' },
  { name: 'imagine', description: 'Génère des images à partir d’un texte', category: 'ai', feature: 'Génération d’images avec IA.' },
  { name: 'lyrics', description: 'Récupère les paroles et infos chanson', category: 'ai', feature: 'Recherche de paroles.' },
  { name: 'scriptgenerator', description: 'Génère des scripts (Node/Python/Lua...)', category: 'ai', feature: 'Génération de scripts.' },
  { name: 'script-generator', description: 'Alias de scriptgenerator', category: 'ai', feature: 'Génération de scripts.' },
  { name: 'language', description: 'Choisir la langue FR/EN', category: 'ai', feature: 'Préférence de langue utilisateur.' },
  { name: 'social', description: 'Recherche profils sociaux et news', category: 'ai', feature: 'Recherche social/news assistée IA.' },
  { name: 'transcribe', description: 'Transcrit audio/vidéo en texte', category: 'ai', feature: 'Transcription audio/vidéo.' },
  { name: 'vibecheck', description: 'Analyse ambiance des 50 derniers messages', category: 'ai', feature: 'Analyse du ton du salon.' },
  { name: 'websearch', description: 'Recherche web IA avec résumé et liens', category: 'ai', feature: 'Recherche web enrichie IA.' },

  { name: 'moderation', description: 'Panneau ban/kick/warn/mute/timeout/logs', category: 'moderation', feature: 'Panneau de modération complet.' },
  { name: 'modifyserver', description: 'Panneau admin serveur/salons/rôles', category: 'moderation', feature: 'Panneau d’administration serveur.' },
  { name: 'logs', description: 'Affiche les logs des commandes serveur', category: 'moderation', feature: 'Consultation des logs.' },
  { name: 'report', description: 'Soumettre un signalement modération', category: 'moderation', feature: 'Système de signalement.' },
  { name: 'captcha', description: 'Système captcha de vérification membre', category: 'moderation', feature: 'Vérification anti-bot par captcha.' },
  { name: 'config-ticket', description: 'Configurer un panel de tickets', category: 'moderation', feature: 'Configuration du système de tickets.' },
  { name: 'dispatch', description: 'Créer un embed style Dispatch', category: 'moderation', feature: 'Message embed premium style Dispatch.' },
  { name: 'ban', description: 'Bannir un membre', category: 'moderation', feature: 'Action de bannissement.' },
  { name: 'kick', description: 'Expulser un membre', category: 'moderation', feature: 'Action d’expulsion.' },
  { name: 'timeout', description: 'Mettre un membre en timeout', category: 'moderation', feature: 'Sanction timeout.' },
  { name: 'unban', description: 'Débannir un utilisateur', category: 'moderation', feature: 'Retrait de bannissement.' },
  { name: 'clear', description: 'Supprimer des messages', category: 'moderation', feature: 'Nettoyage du salon.' },
  { name: 'slowmode', description: 'Changer le slowmode du salon', category: 'moderation', feature: 'Gestion slowmode.' },
  { name: 'lock', description: 'Verrouiller un salon', category: 'moderation', feature: 'Verrouillage du salon.' },
  { name: 'unlock', description: 'Déverrouiller un salon', category: 'moderation', feature: 'Déverrouillage du salon.' },
  { name: 'nuke', description: 'Réinitialiser un salon', category: 'moderation', feature: 'Nuke salon (recréation).' },

  { name: 'balance', description: 'Voir son solde de coins et ses stats', category: 'economy', feature: 'Consultation du portefeuille coins.' },
  { name: 'economy', description: 'Vol/classement/don de coins', category: 'economy', feature: 'Actions d’économie et classement.' },
  { name: 'heist', description: 'Mini-jeu à risque de vol de coins', category: 'economy', feature: 'Mini-jeu braquage de coins.' },
  { name: 'shop', description: 'Boutique de rôles avec coins', category: 'economy', feature: 'Boutique de rôles.' },
  { name: 'shopmanager', description: 'Gérer les items de la boutique (admin)', category: 'economy', feature: 'Gestion admin de la boutique.' },
  { name: 'leaderboard', description: 'Classement serveur (coins/xp)', category: 'economy', feature: 'Classement général.' },
  { name: 'daily', description: 'Réclamer une récompense quotidienne', category: 'economy', feature: 'Récompense journalière.' },

  { name: 'botinfo', description: 'Stats du bot (uptime, latence...)', category: 'utility', feature: 'Statistiques du bot.' },
  { name: 'calc', description: 'Calculatrice interactive', category: 'utility', feature: 'Calculatrice à boutons.' },
  { name: 'clonemsg', description: 'Envoyer un message en imitant un utilisateur', category: 'utility', feature: 'Clonage de message.' },
  { name: 'discorduser', description: 'Infos détaillées d’un profil Discord', category: 'utility', feature: 'Profil Discord détaillé.' },
  { name: 'embed', description: 'Créer et envoyer un embed personnalisé', category: 'utility', feature: 'Création d’embed.' },
  { name: 'help', description: 'Menu d’aide interactif', category: 'utility', feature: 'Aide par catégories.' },
  { name: 'timer', description: 'Compte à rebours dans un salon', category: 'utility', feature: 'Timer temps réel.' },
  { name: 'utcedit', description: 'Sauvegarder son fuseau UTC', category: 'utility', feature: 'Sauvegarde UTC utilisateur.' },
  { name: 'utctime', description: 'Voir l’heure locale d’un membre', category: 'utility', feature: 'Affichage heure locale membre.' },
  { name: 'mawaquit', description: 'Horaires de prière (Mawaqit)', category: 'utility', feature: 'Affiche les horaires de prière par ville.' },
  { name: 'ping', description: 'Voir la latence du bot', category: 'utility', feature: 'Diagnostic de latence.' },
  { name: 'serverinfo', description: 'Infos détaillées du serveur', category: 'utility', feature: 'Résumé serveur.' },
  { name: 'userinfo', description: 'Infos détaillées d’un membre', category: 'utility', feature: 'Résumé membre.' },
  { name: 'avatar', description: 'Afficher l’avatar d’un membre', category: 'utility', feature: 'Avatar HD utilisateur.' },
  { name: 'poll', description: 'Créer un sondage rapide', category: 'utility', feature: 'Sondage avec réactions.' },
  { name: 'remind', description: 'Créer un rappel', category: 'utility', feature: 'Système de rappel.' },
  { name: 'translate', description: 'Traduire un texte', category: 'utility', feature: 'Traduction multilingue.' },
  { name: 'quote', description: 'Créer une citation stylée', category: 'utility', feature: 'Citation formatée.' },
  { name: 'afk', description: 'Activer un statut AFK', category: 'utility', feature: 'Mode absent.' },
  { name: 'backup', description: 'Sauvegarder la config serveur', category: 'utility', feature: 'Backup de configuration.' },
  { name: 'autorole', description: 'Définir rôle auto à l’arrivée', category: 'utility', feature: 'Auto-rôle nouveaux membres.' },
  { name: 'welcome', description: 'Configurer message de bienvenue', category: 'utility', feature: 'Bienvenue personnalisée.' },
  { name: 'goodbye', description: 'Configurer message de départ', category: 'utility', feature: 'Au revoir personnalisé.' },

  { name: 'duel', description: 'Duel tour par tour avec capacités', category: 'games', feature: 'Combat PvP textuel.' },
  { name: 'fakeban', description: 'Envoyer un faux ban réaliste', category: 'games', feature: 'Blague faux ban.' },
  { name: 'ghostping', description: 'Ping et suppression instantanée', category: 'games', feature: 'Ghost ping fun.' },
  { name: 'glitch', description: 'Convertit du texte en Zalgo glitch', category: 'games', feature: 'Texte glitché.' },
  { name: 'reversetalk', description: 'Inverse les messages pendant 5 min', category: 'games', feature: 'Mode miroir temporaire.' },
  { name: 'rpg-start', description: 'Aventure fantasy textuelle IA', category: 'games', feature: 'RPG narratif IA.' },
  { name: 'scramble', description: 'Jeu de mots à déchiffrer', category: 'games', feature: 'Mini-jeu de déchiffrage.' },
  { name: 'spotify', description: 'Jouer de la musique en vocal', category: 'games', feature: 'Lecture musicale vocale.' },
  { name: 'wordbomb', description: 'Trouve un mot avec 3 lettres données', category: 'games', feature: 'Jeu wordbomb rapide.' },
  { name: 'meme', description: 'Envoie un meme aléatoire', category: 'games', feature: 'Meme fun.' },
  { name: 'snipe', description: 'Récupère le dernier message supprimé', category: 'games', feature: 'Commande snipe.' },
  { name: 'giveaway', description: 'Lancer un giveaway', category: 'games', feature: 'Giveaway interactif.' },
  { name: 'level', description: 'Voir son niveau', category: 'games', feature: 'Système de niveau.' },
  { name: 'rank', description: 'Voir son rang', category: 'games', feature: 'Rang utilisateur.' },
  { name: 'music-play', description: 'Jouer une musique', category: 'games', feature: 'Lecture audio.' },
  { name: 'music-skip', description: 'Passer la musique en cours', category: 'games', feature: 'Skip musique.' },
  { name: 'music-stop', description: 'Arrêter la musique', category: 'games', feature: 'Stop musique.' },
  { name: 'music-queue', description: 'Voir la file musique', category: 'games', feature: 'Queue musicale.' },

  { name: 'roblox', description: 'Voir le profil Roblox par ID', category: 'roblox', feature: 'Profil Roblox (avatar, followers...).' },
  { name: 'robux', description: 'Convertir des Robux en devises', category: 'roblox', feature: 'Conversion Robux vers monnaies.' },
];

const captchaStore = new Map();
const captchaAttempts = new Map();
const ticketConfigByGuild = new Map();
const languagePrefs = new Map();
const CAPTCHA_MAX_ATTEMPTS = 5;
const CAPTCHA_LOCK_MS = 10 * 60 * 1000;
const CAPTCHA_TTL_MS = 5 * 60 * 1000;
const AI_TIMEOUT_MS = 15_000;
const AI_MAX_QUESTION_LENGTH = 700;
const KEEP_ROOTS = new Set([
  'help',
  'language',
  'ai',
  'captcha',
  'config-ticket',
  'dispatch',
  'roblox',
  'robux',
  'mawaquit',
]);

const GROUPED_ROOTS = {
  'ai-tools': ['analyze', 'debate', 'ideas', 'imagine', 'lyrics', 'scriptgenerator', 'script-generator', 'social', 'transcribe', 'vibecheck', 'websearch'],
  moderation: ['moderation', 'modifyserver', 'logs', 'report', 'ban', 'kick', 'timeout', 'unban', 'clear', 'slowmode', 'lock', 'unlock', 'nuke'],
  economy: ['balance', 'economy', 'heist', 'shop', 'shopmanager', 'leaderboard', 'daily'],
  utility: ['botinfo', 'calc', 'clonemsg', 'discorduser', 'embed', 'timer', 'utcedit', 'utctime', 'ping', 'serverinfo', 'userinfo', 'avatar', 'poll', 'remind', 'translate', 'quote', 'afk', 'backup', 'autorole', 'welcome', 'goodbye'],
  games: ['duel', 'fakeban', 'ghostping', 'glitch', 'reversetalk', 'rpg-start', 'scramble', 'spotify', 'wordbomb', 'meme', 'snipe', 'giveaway', 'level', 'rank', 'music-play', 'music-skip', 'music-stop', 'music-queue'],
};

function userLangKey(guildId, userId) {
  return `${guildId}:${userId}`;
}

function getUserLang(guildId, userId) {
  return languagePrefs.get(userLangKey(guildId, userId)) ?? 'fr';
}

function setUserLang(guildId, userId, lang) {
  languagePrefs.set(userLangKey(guildId, userId), lang);
}

function t(lang, fr, en) {
  return lang === 'en' ? en : fr;
}

function captchaKey(guildId, userId) {
  return `${guildId}:${userId}`;
}

function generateCaptchaCode(length = 6) {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < length; i += 1) {
    code += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return code;
}

function hashCaptcha(code, secret) {
  return crypto.createHash('sha256').update(`${code}:${secret}`).digest('hex');
}

function getCaptchaAttemptState(key) {
  const current = captchaAttempts.get(key);
  if (!current) return { count: 0, lockedUntil: 0 };
  if (current.lockedUntil && Date.now() > current.lockedUntil) {
    captchaAttempts.delete(key);
    return { count: 0, lockedUntil: 0 };
  }
  return current;
}

function buildCommands() {
  const rootBuilders = [];

  for (const entry of COMMANDS) {
    if (!KEEP_ROOTS.has(entry.name)) continue;
    const slash = new SlashCommandBuilder().setName(entry.name).setDescription(entry.description);

    if (entry.name === 'roblox') {
      slash.addStringOption((option) =>
        option.setName('id').setDescription('ID Roblox numérique').setRequired(true),
      );
    }

    if (entry.name === 'robux') {
      slash
        .addNumberOption((option) =>
          option.setName('amount').setDescription('Montant Robux').setRequired(true),
        )
        .addStringOption((option) =>
          option
            .setName('currency')
            .setDescription('Devise cible')
            .setRequired(true)
            .addChoices(
              { name: 'USD', value: 'USD' },
              { name: 'EUR', value: 'EUR' },
              { name: 'GBP', value: 'GBP' },
            ),
        );
    }

    if (entry.name === 'captcha') {
      slash
        .addSubcommand((sub) =>
          sub.setName('create').setDescription('Génère un captcha personnel'),
        )
        .addSubcommand((sub) =>
          sub
            .setName('verify')
            .setDescription('Valide ton captcha')
            .addStringOption((option) =>
              option
                .setName('code')
                .setDescription('Code captcha reçu')
                .setRequired(true),
            ),
        );
    }

    if (entry.name === 'ai') {
      slash.addStringOption((option) =>
        option
          .setName('question')
          .setDescription('Ta question pour l’IA')
          .setRequired(true),
      );
    }

    if (entry.name === 'config-ticket') {
      slash
        .addChannelOption((option) =>
          option
            .setName('panel_channel')
            .setDescription('Salon où envoyer le panel ticket')
            .addChannelTypes(ChannelType.GuildText)
            .setRequired(true),
        )
        .addChannelOption((option) =>
          option
            .setName('category')
            .setDescription('Catégorie où créer les tickets (optionnel)')
            .addChannelTypes(ChannelType.GuildCategory)
            .setRequired(false),
        )
        .addRoleOption((option) =>
          option
            .setName('support_role')
            .setDescription('Rôle support ayant accès aux tickets (optionnel)')
            .setRequired(false),
        );
    }

    if (entry.name === 'dispatch') {
      slash
        .addStringOption((option) =>
          option
            .setName('title')
            .setDescription('Titre de l’embed')
            .setRequired(true),
        )
        .addStringOption((option) =>
          option
            .setName('description')
            .setDescription('Description de l’embed')
            .setRequired(true),
        )
        .addStringOption((option) =>
          option
            .setName('color')
            .setDescription('Couleur hex (ex: #5865F2)')
            .setRequired(false),
        );
    }

    if (entry.name === 'language') {
      slash.addStringOption((option) =>
        option
          .setName('lang')
          .setDescription('Langue / Language')
          .setRequired(true)
          .addChoices(
            { name: 'Français', value: 'fr' },
            { name: 'English', value: 'en' },
          ),
      );
    }

    if (entry.name === 'mawaquit') {
      slash
        .addStringOption((option) =>
          option
            .setName('ville')
            .setDescription('Ville (ex: Paris)')
            .setRequired(true),
        )
        .addStringOption((option) =>
          option
            .setName('pays')
            .setDescription('Pays (ex: France)')
            .setRequired(true),
        )
        .addIntegerOption((option) =>
          option
            .setName('methode')
            .setDescription('Méthode de calcul (optionnel, défaut 2)')
            .setRequired(false),
        );
    }

    rootBuilders.push(slash.toJSON());
  }

  for (const [rootName, subcommands] of Object.entries(GROUPED_ROOTS)) {
    const root = new SlashCommandBuilder()
      .setName(rootName)
      .setDescription(`Pack de commandes ${rootName}`);

    for (const commandName of subcommands) {
      const details = COMMANDS.find((c) => c.name === commandName);
      if (!details) continue;
      root.addSubcommand((sub) =>
        sub
          .setName(commandName.replace(/-/g, '_'))
          .setDescription(details.description.slice(0, 100)),
      );
    }

    rootBuilders.push(root.toJSON());
  }

  return rootBuilders;
}

async function askAI(question) {
  if (!GEMINI_API_KEY) {
    return 'La commande /ai est activée, mais GEMINI_API_KEY n’est pas configurée côté serveur.';
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), AI_TIMEOUT_MS);
  let response;

  try {
    response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: 'Tu es un assistant Discord utile, clair et concis. Réponds en français.' }],
          },
          contents: [
            {
              role: 'user',
              parts: [{ text: question }],
            },
          ],
          generationConfig: {
            maxOutputTokens: 400,
          },
        }),
        signal: controller.signal,
      },
    );
  } catch (error) {
    if (error.name === 'AbortError') {
      return 'Timeout IA: la requête a pris trop de temps.';
    }
    return 'Erreur réseau IA: service indisponible.';
  } finally {
    clearTimeout(timeout);
  }

  if (!response.ok) {
    return 'Erreur IA: impossible de générer une réponse pour le moment.';
  }

  const data = await response.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text?.trim()
    || 'Je n’ai pas pu générer de réponse.';
}

async function registerCommands() {
  const rest = new REST({ version: '10' }).setToken(DISCORD_TOKEN);
  const built = buildCommands();
  await rest.put(Routes.applicationGuildCommands(DISCORD_CLIENT_ID, DISCORD_GUILD_ID), {
    body: built,
  });
  console.log(`Commandes racines enregistrées: ${built.length}`);
}

async function lookupRoblox(userId) {
  if (!/^\d+$/.test(userId)) {
    return {
      title: 'Profil Roblox',
      description: 'L’ID Roblox doit être numérique. Exemple: `261`.',
      color: 0xff0000,
    };
  }

  const response = await fetch(`https://users.roblox.com/v1/users/${userId}`);
  if (!response.ok) {
    return {
      title: 'Profil Roblox',
      description: `Aucun profil Roblox trouvé pour l’ID **${userId}**.`,
      color: 0xff0000,
    };
  }

  const data = await response.json();
  return {
    title: 'Profil Roblox',
    description: [
      `**Nom affiché:** ${data.displayName ?? 'N/A'}`,
      `**Nom utilisateur:** ${data.name ?? 'N/A'}`,
      `**ID:** ${data.id ?? userId}`,
      `[Ouvrir le profil](https://www.roblox.com/users/${userId}/profile)`,
    ].join('\n'),
    color: 0x00a2ff,
  };
}

async function fetchPrayerTimes(city, country, method = 2) {
  const url = new URL('https://api.aladhan.com/v1/timingsByCity');
  url.searchParams.set('city', city);
  url.searchParams.set('country', country);
  url.searchParams.set('method', String(method));

  const response = await fetch(url);
  if (!response.ok) return null;
  const data = await response.json();
  return data?.data ?? null;
}

function robuxToUsd(robux) {
  return robux / 80;
}

function convertFromUsd(usd, currency) {
  const rates = { USD: 1, EUR: 0.92, GBP: 0.79 };
  return usd * rates[currency];
}

function buildHelpEmbed(lang) {
  const groups = Object.entries(CATEGORIES).map(([key, label]) => {
    const names = COMMANDS.filter((c) => c.category === key).map((c) => `/${c.name}`).join(', ');
    return `**${label}**\n${names}`;
  });

  return new EmbedBuilder()
    .setTitle(t(lang, 'Menu des commandes', 'Command Menu'))
    .setDescription([
      groups.join('\n\n'),
      '',
      t(
        lang,
        `Packs anti-limite: /ai-tools, /moderation, /economy, /utility, /games`,
        `Limit-friendly packs: /ai-tools, /moderation, /economy, /utility, /games`,
      ),
    ].join('\n'))
    .setColor(0x2ecc71)
    .setFooter({ text: t(lang, `Total logique: ${COMMANDS.length} commandes`, `Logical total: ${COMMANDS.length} commands`) });
}

function parseHexColor(colorInput, fallback = 0x5865f2) {
  if (!colorInput) return fallback;
  const normalized = colorInput.trim().replace('#', '');
  if (!/^[0-9a-fA-F]{6}$/.test(normalized)) return fallback;
  return parseInt(normalized, 16);
}

function buildStyledEmbed({ title, description, color = 0x5865f2 }) {
  return new EmbedBuilder()
    .setTitle(title)
    .setDescription(description)
    .setColor(color)
    .setThumbnail('https://cdn.discordapp.com/embed/avatars/0.png')
    .setFooter({ text: 'Dispatch-style embed • Bot IA' })
    .setTimestamp();
}

function buildGenericFeatureEmbed(commandName, lang) {
  const command = COMMANDS.find((c) => c.name === commandName);
  return buildStyledEmbed({
    title: `/${command.name}`,
    description: `${t(lang, command.feature, command.feature)}\n\n${t(lang, 'Catégorie', 'Category')}: ${CATEGORIES[command.category]}`,
    color: 0x5865f2,
  });
}

function findCommandByGroupedSub(rootName, subName) {
  const commandName = subName.replace(/_/g, '-');
  const inGroup = GROUPED_ROOTS[rootName] ?? [];
  if (!inGroup.includes(commandName)) return null;
  return COMMANDS.find((c) => c.name === commandName) ?? null;
}

async function main() {
  await registerCommands();

  const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers] });

  client.once('ready', () => {
    console.log(`Bot connecté en tant que ${client.user.tag}`);
  });

  client.on(Events.GuildMemberAdd, async (member) => {
    const channel = member.guild.systemChannel;
    if (!channel || !channel.isTextBased()) return;

    const embed = buildStyledEmbed({
      title: '🌍 Language / Langue',
      description: [
        `Bienvenue ${member.user} ! Choisis ta langue:`,
        'Welcome! Choose your language:',
      ].join('\n'),
      color: 0x3498db,
    });

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId(`lang:fr:${member.id}`).setLabel('Français').setStyle(ButtonStyle.Primary),
      new ButtonBuilder().setCustomId(`lang:en:${member.id}`).setLabel('English').setStyle(ButtonStyle.Secondary),
    );

    try {
      await channel.send({ embeds: [embed], components: [row] });
    } catch (error) {
      console.error('Impossible d’envoyer le sélecteur de langue:', error);
    }
  });

  client.on('interactionCreate', async (interaction) => {
    if (!interaction.isChatInputCommand()) return;

    const commandName = interaction.commandName;
    const lang = getUserLang(interaction.guildId, interaction.user.id);

    if (commandName === 'help') {
      await interaction.reply({ embeds: [buildHelpEmbed(lang)], ephemeral: true });
      return;
    }

    if (commandName === 'language') {
      const selected = interaction.options.getString('lang', true);
      setUserLang(interaction.guildId, interaction.user.id, selected);
      await interaction.reply({
        content: t(
          selected,
          '✅ Langue enregistrée: Français',
          '✅ Language saved: English',
        ),
        ephemeral: true,
      });
      return;
    }

    if (commandName === 'roblox') {
      await interaction.deferReply();
      const id = interaction.options.getString('id', true).trim();
      const profile = await lookupRoblox(id);
      const embed = new EmbedBuilder()
        .setTitle(profile.title)
        .setDescription(profile.description)
        .setColor(profile.color)
        .setTimestamp();
      await interaction.editReply({ embeds: [embed] });
      return;
    }

    if (commandName === 'robux') {
      const amount = interaction.options.getNumber('amount', true);
      const currency = interaction.options.getString('currency', true);
      const usd = robuxToUsd(amount);
      const converted = convertFromUsd(usd, currency);

      const embed = new EmbedBuilder()
        .setTitle('/robux')
        .setDescription([
          `**Robux:** ${amount.toLocaleString('fr-FR')}`,
          `**Taux utilisé:** 80 Robux ≈ 1 USD`,
          `**Résultat (${currency}):** ${converted.toFixed(2)} ${currency}`,
        ].join('\n'))
        .setColor(0xf1c40f)
        .setTimestamp();

      await interaction.reply({ embeds: [embed], ephemeral: true });
      return;
    }

    if (commandName === 'captcha') {
      const subcommand = interaction.options.getSubcommand(true);
      const key = captchaKey(interaction.guildId, interaction.user.id);
      const attemptState = getCaptchaAttemptState(key);

      if (attemptState.lockedUntil && Date.now() < attemptState.lockedUntil) {
        const waitSeconds = Math.ceil((attemptState.lockedUntil - Date.now()) / 1000);
        await interaction.reply({
          content: `Trop de tentatives captcha. Réessaie dans ${waitSeconds}s.`,
          ephemeral: true,
        });
        return;
      }

      if (subcommand === 'create') {
        const code = generateCaptchaCode(6);
        const secret = crypto.randomBytes(16).toString('hex');
        captchaStore.set(key, {
          codeHash: hashCaptcha(code, secret),
          secret,
          expiresAt: Date.now() + CAPTCHA_TTL_MS,
        });
        captchaAttempts.delete(key);

        const embed = new EmbedBuilder()
          .setTitle('Captcha généré')
          .setDescription([
            `Ton code captcha: **${code}**`,
            'Utilise `/captcha verify code:<code>` pour valider.',
            'Le code expire dans 5 minutes.',
          ].join('\n'))
          .setColor(0x3498db)
          .setTimestamp();

        await interaction.reply({ embeds: [embed], ephemeral: true });
        return;
      }

      const enteredCode = interaction.options.getString('code', true).trim().toUpperCase();
      const saved = captchaStore.get(key);

      if (!saved) {
        await interaction.reply({
          content: 'Aucun captcha actif. Lance d’abord `/captcha create`.',
          ephemeral: true,
        });
        return;
      }

      if (Date.now() > saved.expiresAt) {
        captchaStore.delete(key);
        await interaction.reply({
          content: 'Ton captcha a expiré. Relance `/captcha create`.',
          ephemeral: true,
        });
        return;
      }

      if (hashCaptcha(enteredCode, saved.secret) !== saved.codeHash) {
        const nextCount = (attemptState.count ?? 0) + 1;
        const lock = nextCount >= CAPTCHA_MAX_ATTEMPTS;
        captchaAttempts.set(key, {
          count: lock ? 0 : nextCount,
          lockedUntil: lock ? Date.now() + CAPTCHA_LOCK_MS : 0,
        });
        await interaction.reply({
          content: lock
            ? 'Trop d’essais invalides. Captcha bloqué 10 minutes.'
            : `Code invalide. Il te reste ${CAPTCHA_MAX_ATTEMPTS - nextCount} essai(s).`,
          ephemeral: true,
        });
        return;
      }

      captchaStore.delete(key);
      captchaAttempts.delete(key);

      if (VERIFICATION_ROLE_ID && interaction.member?.roles?.add) {
        try {
          await interaction.member.roles.add(VERIFICATION_ROLE_ID);
        } catch (error) {
          console.error('Impossible d’ajouter le rôle de vérification:', error);
        }
      }

      await interaction.reply({
        content: '✅ Captcha validé, vérification réussie.',
        ephemeral: true,
      });
      return;
    }

    if (commandName === 'ai') {
      await interaction.deferReply();
      const rawQuestion = interaction.options.getString('question', true).trim();
      const question = rawQuestion.replace(/[\u0000-\u001F\u007F]/g, '').slice(0, AI_MAX_QUESTION_LENGTH);

      if (!question) {
        await interaction.editReply('Question invalide après nettoyage de sécurité.');
        return;
      }

      const answer = await askAI(question);

      const embed = new EmbedBuilder()
        .setTitle('/ai')
        .setDescription([
          `**Question:** ${question}`,
          '',
          `**Réponse:** ${answer}`,
        ].join('\n'))
        .setColor(0x9b59b6)
        .setTimestamp();

      await interaction.editReply({ embeds: [embed] });
      return;
    }

    if (commandName === 'config-ticket') {
      if (!interaction.memberPermissions?.has(PermissionFlagsBits.ManageChannels)) {
        await interaction.reply({
          content: t(
            lang,
            'Tu dois avoir la permission **Gérer les salons** pour configurer les tickets.',
            'You need the **Manage Channels** permission to configure tickets.',
          ),
          ephemeral: true,
        });
        return;
      }

      const panelChannel = interaction.options.getChannel('panel_channel', true);
      const category = interaction.options.getChannel('category', false);
      const supportRole = interaction.options.getRole('support_role', false);

      ticketConfigByGuild.set(interaction.guildId, {
        panelChannelId: panelChannel.id,
        categoryId: category?.id ?? null,
        supportRoleId: supportRole?.id ?? null,
      });

      const panelEmbed = new EmbedBuilder()
        .setTitle('🎫 Support Ticket')
        .setDescription('Clique sur le bouton ci-dessous pour créer ton ticket.')
        .setColor(0x3498db)
        .setTimestamp();

      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId('ticket:create')
          .setLabel('Créer un ticket')
          .setStyle(ButtonStyle.Primary),
      );

      await panelChannel.send({ embeds: [panelEmbed], components: [row] });
      await interaction.reply({
        content: `Panel ticket envoyé dans <#${panelChannel.id}>.`,
        ephemeral: true,
      });
      return;
    }

    if (commandName === 'dispatch') {
      const title = interaction.options.getString('title', true).slice(0, 256);
      const description = interaction.options.getString('description', true).slice(0, 4000);
      const color = parseHexColor(interaction.options.getString('color', false));

      const embed = buildStyledEmbed({ title, description, color });
      await interaction.reply({ embeds: [embed], ephemeral: true });
      return;
    }

    if (commandName === 'mawaquit') {
      await interaction.deferReply({ ephemeral: true });
      const city = interaction.options.getString('ville', true).trim();
      const country = interaction.options.getString('pays', true).trim();
      const method = interaction.options.getInteger('methode', false) ?? 2;

      const prayerData = await fetchPrayerTimes(city, country, method);
      if (!prayerData?.timings) {
        await interaction.editReply({
          content: t(
            lang,
            'Impossible de récupérer les horaires de prière pour cette ville/pays.',
            'Unable to fetch prayer times for this city/country.',
          ),
        });
        return;
      }

      const timings = prayerData.timings;
      const embed = buildStyledEmbed({
        title: `🕌 Mawaqit • ${city}, ${country}`,
        description: [
          `**Fajr:** ${timings.Fajr}`,
          `**Sunrise:** ${timings.Sunrise}`,
          `**Dhuhr:** ${timings.Dhuhr}`,
          `**Asr:** ${timings.Asr}`,
          `**Maghrib:** ${timings.Maghrib}`,
          `**Isha:** ${timings.Isha}`,
          '',
          `Date: ${prayerData.date?.readable ?? 'N/A'}`,
          `Timezone: ${prayerData.meta?.timezone ?? 'N/A'}`,
        ].join('\n'),
        color: 0x27ae60,
      });

      await interaction.editReply({ embeds: [embed] });
      return;
    }

    if (Object.keys(GROUPED_ROOTS).includes(commandName)) {
      const sub = interaction.options.getSubcommand(true);
      const command = findCommandByGroupedSub(commandName, sub);
      if (!command) {
        await interaction.reply({
          content: t(lang, 'Commande introuvable dans ce pack.', 'Command not found in this pack.'),
          ephemeral: true,
        });
        return;
      }
      const embed = buildGenericFeatureEmbed(command.name, lang);
      await interaction.reply({ embeds: [embed], ephemeral: true });
      return;
    }

    const exists = COMMANDS.some((c) => c.name === commandName);
    if (!exists) return;

    await interaction.reply({ embeds: [buildGenericFeatureEmbed(commandName, lang)], ephemeral: true });
  });

  client.on('interactionCreate', async (interaction) => {
    if (!interaction.isButton()) return;

    if (interaction.customId.startsWith('lang:')) {
      const [, selectedLang, targetUserId] = interaction.customId.split(':');
      if (interaction.user.id !== targetUserId) {
        await interaction.reply({
          content: 'Ce choix de langue n’est pas pour toi / This language choice is not for you.',
          ephemeral: true,
        });
        return;
      }
      setUserLang(interaction.guildId, interaction.user.id, selectedLang === 'en' ? 'en' : 'fr');
      const lang = getUserLang(interaction.guildId, interaction.user.id);
      await interaction.reply({
        content: t(lang, '✅ Langue définie sur Français.', '✅ Language set to English.'),
        ephemeral: true,
      });
      return;
    }

    if (interaction.customId !== 'ticket:create') return;

    const guild = interaction.guild;
    if (!guild) {
      await interaction.reply({ content: 'Serveur introuvable.', ephemeral: true });
      return;
    }

    const settings = ticketConfigByGuild.get(guild.id);
    if (!settings) {
      await interaction.reply({
        content: 'Le système ticket n’est pas configuré. Utilise `/config-ticket`.',
        ephemeral: true,
      });
      return;
    }

    const existing = guild.channels.cache.find(
      (c) =>
        c.type === ChannelType.GuildText &&
        c.name === `ticket-${interaction.user.id}` &&
        c.parentId === settings.categoryId,
    );

    if (existing) {
      await interaction.reply({
        content: `Tu as déjà un ticket ouvert: <#${existing.id}>`,
        ephemeral: true,
      });
      return;
    }

    const overwrites = [
      {
        id: guild.roles.everyone.id,
        deny: [PermissionFlagsBits.ViewChannel],
      },
      {
        id: interaction.user.id,
        allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory],
      },
    ];

    if (settings.supportRoleId) {
      overwrites.push({
        id: settings.supportRoleId,
        allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory],
      });
    }

    const ticketChannel = await guild.channels.create({
      name: `ticket-${interaction.user.id}`,
      type: ChannelType.GuildText,
      parent: settings.categoryId ?? undefined,
      permissionOverwrites: overwrites,
      reason: `Ticket créé pour ${interaction.user.tag}`,
    });

    const welcome = new EmbedBuilder()
      .setTitle('Ticket créé')
      .setDescription(`Bonjour ${interaction.user}, un membre du staff va te répondre bientôt.`)
      .setColor(0x2ecc71);

    await ticketChannel.send({ embeds: [welcome] });
    await interaction.reply({
      content: `✅ Ticket créé: <#${ticketChannel.id}>`,
      ephemeral: true,
    });
  });

  client.on('guildCreate', async (guild) => {
    if (!MAIN_GUILD_ID || !MAIN_NOTIFY_CHANNEL_ID) return;

    try {
      const mainGuild = await client.guilds.fetch(MAIN_GUILD_ID);
      const channel = await mainGuild.channels.fetch(MAIN_NOTIFY_CHANNEL_ID);
      if (!channel || !channel.isTextBased()) return;

      const embed = buildStyledEmbed({
        title: '🚀 Bot ajouté sur un nouveau serveur',
        description: [
          `**Serveur:** ${guild.name}`,
          `**ID:** ${guild.id}`,
          `**Membres estimés:** ${guild.memberCount ?? 'N/A'}`,
          `**Propriétaire ID:** ${guild.ownerId ?? 'N/A'}`,
        ].join('\n'),
        color: 0x2ecc71,
      });

      await channel.send({ embeds: [embed] });
    } catch (error) {
      console.error('Erreur notification guildCreate:', error);
    }
  });

  await client.login(DISCORD_TOKEN);
}

main().catch((error) => {
  console.error('Erreur fatale:', error);
  process.exit(1);
});
