const {
  Client, GatewayIntentBits, Partials, EmbedBuilder, ActionRowBuilder,
  ButtonBuilder, ButtonStyle, ChannelType, PermissionFlagsBits
} = require("discord.js");
const { getGuild, setGuild } = require("./store");

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers, GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent, GatewayIntentBits.GuildMessageReactions, GatewayIntentBits.GuildVoiceStates],
  partials: [Partials.Message, Partials.Channel, Partials.Reaction]
});
const joins = new Map();
const xpCooldown = new Map();

function fill(text, member) {
  return String(text || "").replaceAll("{user}", `<@${member.id}>`)
    .replaceAll("{username}", member.user.username).replaceAll("{server}", member.guild.name);
}
async function log(guild, text) {
  const c = getGuild(guild.id);
  if (!c.logs?.enabled || !c.logs.channelId) return;
  const channel = guild.channels.cache.get(c.logs.channelId);
  if (channel?.isTextBased()) channel.send({ embeds: [new EmbedBuilder().setColor(0x3285E8).setDescription(text).setTimestamp()] }).catch(() => {});
}

client.once("ready", () => console.log(`NoPixel Bot online as ${client.user.tag}`));

client.on("guildMemberAdd", async member => {
  const c = getGuild(member.guild.id);
  if (c.welcome.enabled && c.welcome.channelId) {
    const ch = member.guild.channels.cache.get(c.welcome.channelId);
    if (ch?.isTextBased()) ch.send({ embeds: [new EmbedBuilder().setColor(0x3285E8).setTitle("Welcome!").setDescription(fill(c.welcome.message, member)).setThumbnail(member.user.displayAvatarURL()).setFooter({ text: member.guild.name }).setTimestamp()] }).catch(() => {});
  }
  if (c.autoroles.enabled) for (const id of (c.autoroles.roleIds || [])) await member.roles.add(id).catch(() => {});
  const now = Date.now(), arr = (joins.get(member.guild.id) || []).filter(t => now - t < (c.antiRaid.windowSeconds || 15) * 1000);
  arr.push(now); joins.set(member.guild.id, arr);
  if (c.antiRaid.enabled && arr.length >= (c.antiRaid.joinLimit || 8)) log(member.guild, `⚠️ Anti-Raid threshold reached: ${arr.length} joins in ${c.antiRaid.windowSeconds}s.`);
  log(member.guild, `📥 ${member.user.tag} joined.`);
});
client.on("guildMemberRemove", async member => {
  const c = getGuild(member.guild.id);
  if (c.welcome.goodbyeEnabled && c.welcome.goodbyeChannelId) {
    const ch = member.guild.channels.cache.get(c.welcome.goodbyeChannelId);
    if (ch?.isTextBased()) ch.send({ embeds: [new EmbedBuilder().setColor(0x3285E8).setDescription(fill(c.welcome.goodbyeMessage, member)).setTimestamp()] }).catch(() => {});
  }
  log(member.guild, `📤 ${member.user.tag} left.`);
});
client.on("messageCreate", async message => {
  if (!message.guild || message.author.bot) return;
  const c = getGuild(message.guild.id);
  if (c.automod.enabled) {
    const content = message.content.toLowerCase();
    const bad = (c.automod.badWords || []).some(w => w && content.includes(w.toLowerCase()));
    const invite = c.automod.blockInvites && /(discord\.gg\/|discord\.com\/invite\/)/i.test(message.content);
    const mentions = message.mentions.users.size + message.mentions.roles.size;
    if (bad || invite || mentions > (c.automod.mentionLimit || 5)) {
      await message.delete().catch(() => {});
      message.channel.send(`${message.author}, your message was removed by AutoMod.`).then(m => setTimeout(() => m.delete().catch(() => {}), 5000)).catch(() => {});
      log(message.guild, `🛡️ AutoMod removed a message from ${message.author.tag}.`);
      return;
    }
  }
  if (c.autoresponder.enabled) {
    const item = (c.autoresponder.items || []).find(x => x.trigger && message.content.toLowerCase().includes(x.trigger.toLowerCase()));
    if (item) message.reply(item.response).catch(() => {});
  }
  if (c.leveling.enabled) {
    const key = `${message.guild.id}:${message.author.id}`, now = Date.now();
    if (now - (xpCooldown.get(key) || 0) > 60000) {
      xpCooldown.set(key, now);
      const xp = Math.floor(Math.random() * ((c.leveling.xpMax || 20) - (c.leveling.xpMin || 10) + 1)) + (c.leveling.xpMin || 10);
      const all = require("./store");
      const cfg = getGuild(message.guild.id);
      cfg._xp = cfg._xp || {}; cfg._xp[message.author.id] = (cfg._xp[message.author.id] || 0) + xp; setGuild(message.guild.id, cfg);
    }
  }
});
client.on("messageReactionAdd", async (reaction, user) => {
  if (user.bot) return;
  if (reaction.partial) await reaction.fetch().catch(() => {});
  const c = getGuild(reaction.message.guildId);
  if (!c.starboard.enabled || reaction.emoji.name !== "⭐") return;
  const count = reaction.count || 0;
  if (count >= (c.starboard.threshold || 3) && c.starboard.channelId) {
    const channel = reaction.message.guild.channels.cache.get(c.starboard.channelId);
    if (channel?.isTextBased()) channel.send({ embeds: [new EmbedBuilder().setColor(0x3285E8).setAuthor({ name: reaction.message.author.tag, iconURL: reaction.message.author.displayAvatarURL() }).setDescription(reaction.message.content || "(attachment)").addFields({ name: "Source", value: `[Jump to message](${reaction.message.url})` }).setTimestamp(reaction.message.createdAt)] }).catch(() => {});
  }
});
client.on("voiceStateUpdate", async (oldState, newState) => {
  const c = getGuild(newState.guild.id);
  if (!c.tempChannels.enabled || !c.tempChannels.lobbyVoiceId || newState.channelId !== c.tempChannels.lobbyVoiceId) return;
  const guild = newState.guild;
  const channel = await guild.channels.create({
    name: `${newState.member.user.username}'s room`, type: ChannelType.GuildVoice,
    parent: c.tempChannels.categoryId || undefined,
    permissionOverwrites: [{ id: newState.member.id, allow: [PermissionFlagsBits.ManageChannels, PermissionFlagsBits.MoveMembers] }]
  }).catch(() => null);
  if (channel) await newState.member.voice.setChannel(channel).catch(() => {});
});
client.on("channelDelete", async channel => { if (channel.guild) log(channel.guild, `🗑️ Channel deleted: ${channel.name}`); });

client.on("interactionCreate", async interaction => {
  if (interaction.isButton() && interaction.customId === "np_ticket_open") {
    const c = getGuild(interaction.guildId);
    if (!c.tickets.enabled) return interaction.reply({ content: "Tickets are currently disabled.", ephemeral: true });
    const existing = interaction.guild.channels.cache.find(ch => ch.name === `ticket-${interaction.user.id}`);
    if (existing) return interaction.reply({ content: `You already have a ticket: ${existing}`, ephemeral: true });
    const perms = [{ id: interaction.guild.id, deny: [PermissionFlagsBits.ViewChannel] }, { id: interaction.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory] }];
    if (c.tickets.supportRoleId) perms.push({ id: c.tickets.supportRoleId, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory] });
    const ch = await interaction.guild.channels.create({ name: `ticket-${interaction.user.id}`, type: ChannelType.GuildText, parent: c.tickets.categoryId || undefined, permissionOverwrites: perms }).catch(() => null);
    if (!ch) return interaction.reply({ content: "Could not create ticket. Check bot permissions.", ephemeral: true });
    const row = new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId("np_ticket_close").setLabel("Close ticket").setStyle(ButtonStyle.Danger));
    await ch.send({ content: `${interaction.user} ${c.tickets.welcomeMessage}`, components: [row] });
    return interaction.reply({ content: `Ticket created: ${ch}`, ephemeral: true });
  }
  if (interaction.isButton() && interaction.customId === "np_ticket_close") {
    if (!interaction.memberPermissions?.has(PermissionFlagsBits.ManageChannels) && !interaction.channel.name.includes(interaction.user.id)) return interaction.reply({ content: "You cannot close this ticket.", ephemeral: true });
    await interaction.reply("Ticket will close in 5 seconds.");
    setTimeout(() => interaction.channel.delete().catch(() => {}), 5000);
    return;
  }
  if (!interaction.isChatInputCommand()) return;
  const { commandName, guild } = interaction;
  try {
    if (commandName === "ping") return interaction.reply({ content: `🏓 Pong: ${client.ws.ping}ms`, ephemeral: true });
    if (commandName === "server") return interaction.reply({ embeds: [new EmbedBuilder().setColor(0x3285E8).setTitle(guild.name).setThumbnail(guild.iconURL()).addFields({ name: "Members", value: `${guild.memberCount}`, inline: true }, { name: "Created", value: `<t:${Math.floor(guild.createdTimestamp/1000)}:D>`, inline: true })] });
    if (commandName === "user") { const u = interaction.options.getUser("member") || interaction.user; return interaction.reply({ embeds: [new EmbedBuilder().setColor(0x3285E8).setTitle(u.tag).setThumbnail(u.displayAvatarURL()).setDescription(`ID: ${u.id}`)] }); }
    if (commandName === "ban" || commandName === "kick") {
      const u = interaction.options.getUser("member"), reason = interaction.options.getString("reason") || "No reason provided";
      const m = await guild.members.fetch(u.id);
      if (commandName === "ban") await m.ban({ reason }); else await m.kick(reason);
      await log(guild, `🔨 ${u.tag} was ${commandName}ned by ${interaction.user.tag}. Reason: ${reason}`);
      return interaction.reply({ content: `${u.tag} ${commandName}ned.`, ephemeral: true });
    }
    if (commandName === "timeout") { const u = interaction.options.getUser("member"), mins = interaction.options.getInteger("minutes"), m = await guild.members.fetch(u.id); await m.timeout(mins*60000); return interaction.reply({ content: `${u.tag} timed out for ${mins} minutes.`, ephemeral: true }); }
    if (commandName === "warn") { const u = interaction.options.getUser("member"), reason = interaction.options.getString("reason"); await log(guild, `⚠️ ${u.tag} warned by ${interaction.user.tag}: ${reason}`); return interaction.reply({ content: `Warning recorded for ${u.tag}.`, ephemeral: true }); }
    if (commandName === "clear") { const n = interaction.options.getInteger("amount"); await interaction.channel.bulkDelete(n, true); return interaction.reply({ content: `Deleted ${n} messages.`, ephemeral: true }); }
    if (commandName === "ticket") { const row = new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId("np_ticket_open").setLabel("Open a ticket").setStyle(ButtonStyle.Primary)); return interaction.reply({ content: "Need help? Open a private ticket below.", components: [row] }); }
    if (commandName === "suggest") { const text = interaction.options.getString("text"); return interaction.reply({ embeds: [new EmbedBuilder().setColor(0x3285E8).setTitle("New suggestion").setDescription(text).setFooter({ text: `By ${interaction.user.tag}` })] }); }
    if (commandName === "leaderboard") { const xp = getGuild(guild.id)._xp || {}; const top = Object.entries(xp).sort((a,b)=>b[1]-a[1]).slice(0,10); return interaction.reply({ embeds: [new EmbedBuilder().setColor(0x3285E8).setTitle("XP Leaderboard").setDescription(top.length ? top.map((x,i)=>`${i+1}. <@${x[0]}> — ${x[1]} XP`).join("\n") : "No XP data yet.")] }); }
    if (commandName === "giveaway") { const prize = interaction.options.getString("prize"); const msg = await interaction.reply({ content: `🎉 Giveaway: **${prize}**\nReact with 🎉 to enter!`, fetchReply: true }); await msg.react("🎉"); }
  } catch (e) {
    console.error(e);
    const payload = { content: "Action failed. Check bot permissions and role hierarchy.", ephemeral: true };
    if (interaction.replied || interaction.deferred) interaction.followUp(payload).catch(()=>{}); else interaction.reply(payload).catch(()=>{});
  }
});
module.exports = { client };
