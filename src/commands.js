const { SlashCommandBuilder, PermissionFlagsBits, ChannelType, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require("discord.js");

const commands = [
  new SlashCommandBuilder().setName("ping").setDescription("Check bot latency"),
  new SlashCommandBuilder().setName("server").setDescription("Show server information"),
  new SlashCommandBuilder().setName("user").setDescription("Show member information").addUserOption(o => o.setName("member").setDescription("Member to inspect")),
  new SlashCommandBuilder().setName("ban").setDescription("Ban a member").setDefaultMemberPermissions(PermissionFlagsBits.BanMembers).addUserOption(o => o.setName("member").setDescription("Member").setRequired(true)).addStringOption(o => o.setName("reason").setDescription("Reason")),
  new SlashCommandBuilder().setName("kick").setDescription("Kick a member").setDefaultMemberPermissions(PermissionFlagsBits.KickMembers).addUserOption(o => o.setName("member").setDescription("Member").setRequired(true)).addStringOption(o => o.setName("reason").setDescription("Reason")),
  new SlashCommandBuilder().setName("timeout").setDescription("Timeout a member").setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers).addUserOption(o => o.setName("member").setDescription("Member").setRequired(true)).addIntegerOption(o => o.setName("minutes").setDescription("Duration in minutes").setRequired(true).setMinValue(1).setMaxValue(40320)),
  new SlashCommandBuilder().setName("warn").setDescription("Warn a member").setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers).addUserOption(o => o.setName("member").setDescription("Member").setRequired(true)).addStringOption(o => o.setName("reason").setDescription("Reason").setRequired(true)),
  new SlashCommandBuilder().setName("clear").setDescription("Delete recent messages").setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages).addIntegerOption(o => o.setName("amount").setDescription("1 to 100").setRequired(true).setMinValue(1).setMaxValue(100)),
  new SlashCommandBuilder().setName("ticket").setDescription("Open a support ticket"),
  new SlashCommandBuilder().setName("suggest").setDescription("Submit a suggestion").addStringOption(o => o.setName("text").setDescription("Your suggestion").setRequired(true)),
  new SlashCommandBuilder().setName("leaderboard").setDescription("Show the XP leaderboard"),
  new SlashCommandBuilder().setName("giveaway").setDescription("Create a simple giveaway").setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild).addStringOption(o => o.setName("prize").setDescription("Prize").setRequired(true))
].map(c => c.toJSON());

async function registerCommands(clientId, token) {
  const { REST, Routes } = require("discord.js");
  const rest = new REST({ version: "10" }).setToken(token);
  await rest.put(Routes.applicationCommands(clientId), { body: commands });
}
module.exports = { registerCommands };
