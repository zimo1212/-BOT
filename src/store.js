const fs = require("node:fs");
const path = require("node:path");

const DATA_DIR = path.join(__dirname, "..", "data");
const FILE = path.join(DATA_DIR, "guilds.json");
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
if (!fs.existsSync(FILE)) fs.writeFileSync(FILE, "{}");

function readAll() {
  try { return JSON.parse(fs.readFileSync(FILE, "utf8")); }
  catch { return {}; }
}
function writeAll(data) {
  fs.writeFileSync(FILE, JSON.stringify(data, null, 2));
}
function defaults() {
  return {
    language: "en",
    welcome: { enabled: false, channelId: "", message: "Welcome {user} to **{server}**!", goodbyeEnabled: false, goodbyeChannelId: "", goodbyeMessage: "Goodbye {username}!" },
    autoroles: { enabled: false, roleIds: [] },
    automod: { enabled: false, blockInvites: true, mentionLimit: 5, badWords: [] },
    logs: { enabled: false, channelId: "" },
    tickets: { enabled: false, categoryId: "", supportRoleId: "", welcomeMessage: "Thanks for contacting support. A team member will be with you shortly." },
    leveling: { enabled: false, announceChannelId: "", xpMin: 10, xpMax: 20 },
    autoresponder: { enabled: false, items: [] },
    starboard: { enabled: false, channelId: "", threshold: 3 },
    tempChannels: { enabled: false, lobbyVoiceId: "", categoryId: "" },
    tempLinks: { enabled: false, maxAge: 86400 },
    notifications: { twitch: false, youtube: false, kick: false, reddit: false },
    antiRaid: { enabled: false, joinLimit: 8, windowSeconds: 15 },
    vipProtection: { enabled: false, roleIds: [] },
    colors: { enabled: false, roleIds: [] },
    selfRoles: { enabled: false, channelId: "", roleIds: [] }
  };
}
function getGuild(id) {
  const all = readAll();
  if (!all[id]) { all[id] = defaults(); writeAll(all); }
  return all[id];
}
function setGuild(id, config) {
  const all = readAll(); all[id] = config; writeAll(all); return config;
}
module.exports = { getGuild, setGuild, defaults };
