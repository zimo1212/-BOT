const express = require("express");
const session = require("express-session");
const path = require("node:path");
const { getGuild, setGuild } = require("./store");

function dashboard(client) {
  const app = express();
  app.use(express.urlencoded({ extended: true }));
  app.use(express.json());
  app.use(session({ secret: process.env.SESSION_SECRET || "replace-me", resave: false, saveUninitialized: false, cookie: { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: 86400000 } }));
  app.use(express.static(path.join(__dirname, "..", "public")));

  const oauthReady = process.env.DISCORD_CLIENT_ID && process.env.DISCORD_CLIENT_SECRET && process.env.DISCORD_REDIRECT_URI;
  app.get("/auth/login", (req, res) => {
    if (!oauthReady) return res.status(503).send("Set Discord OAuth values in .env first.");
    const p = new URLSearchParams({ client_id: process.env.DISCORD_CLIENT_ID, redirect_uri: process.env.DISCORD_REDIRECT_URI, response_type: "code", scope: "identify guilds" });
    res.redirect(`https://discord.com/oauth2/authorize?${p}`);
  });
  app.get("/auth/callback", async (req, res) => {
    try {
      const tokenRes = await fetch("https://discord.com/api/oauth2/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ client_id: process.env.DISCORD_CLIENT_ID, client_secret: process.env.DISCORD_CLIENT_SECRET, grant_type: "authorization_code", code: req.query.code, redirect_uri: process.env.DISCORD_REDIRECT_URI }) });
      const token = await tokenRes.json();
      if (!token.access_token) return res.status(400).send("Discord login failed.");
      const user = await fetch("https://discord.com/api/users/@me", { headers: { Authorization: `Bearer ${token.access_token}` } }).then(r=>r.json());
      const guilds = await fetch("https://discord.com/api/users/@me/guilds", { headers: { Authorization: `Bearer ${token.access_token}` } }).then(r=>r.json());
      req.session.user = user;
      req.session.guilds = guilds.filter(g => (BigInt(g.permissions) & 0x8n) === 0x8n || (BigInt(g.permissions) & 0x20n) === 0x20n);
      res.redirect("/");
    } catch { res.status(500).send("OAuth error."); }
  });
  app.post("/auth/logout", (req,res)=>req.session.destroy(()=>res.redirect("/")));

  function auth(req,res,next) { if (!req.session.user) return res.status(401).json({ error: "Login required" }); next(); }
  function canManage(req, guildId) { return (req.session.guilds || []).some(g => g.id === guildId); }
  app.get("/api/me", (req,res) => res.json({ user: req.session.user || null, guilds: req.session.guilds || [] }));
  app.get("/api/guild/:id/config", auth, (req,res) => {
    if (!canManage(req, req.params.id)) return res.status(403).json({ error: "No Manage Server permission" });
    const guild = client.guilds.cache.get(req.params.id);
    if (!guild) return res.status(404).json({ error: "Bot is not in this server" });
    res.json({ config: getGuild(req.params.id), channels: guild.channels.cache.map(c=>({id:c.id,name:c.name,type:c.type})), roles: guild.roles.cache.map(r=>({id:r.id,name:r.name})) });
  });
  app.put("/api/guild/:id/config", auth, (req,res) => {
    if (!canManage(req, req.params.id)) return res.status(403).json({ error: "No Manage Server permission" });
    if (!client.guilds.cache.has(req.params.id)) return res.status(404).json({ error: "Bot is not in this server" });
    const current = getGuild(req.params.id), incoming = req.body || {};
    const allowed = ["language","welcome","autoroles","automod","logs","tickets","leveling","autoresponder","starboard","tempChannels","tempLinks","notifications","antiRaid","vipProtection","colors","selfRoles"];
    for (const key of allowed) if (incoming[key] && typeof incoming[key] === "object") current[key] = { ...current[key], ...incoming[key] };
    if (incoming.language) current.language = incoming.language;
    setGuild(req.params.id, current);
    res.json({ ok: true, config: current });
  });
  app.listen(process.env.PORT || 3000, () => console.log(`Dashboard: http://localhost:${process.env.PORT || 3000}`));
}
module.exports = { dashboard };
