require("dotenv").config();
const { client } = require("./bot");
const { registerCommands } = require("./commands");
const { dashboard } = require("./dashboard");

async function main() {
  if (!process.env.DISCORD_TOKEN || !process.env.DISCORD_CLIENT_ID) {
    console.error("Missing DISCORD_TOKEN or DISCORD_CLIENT_ID. Copy .env.example to .env and fill it in.");
    process.exit(1);
  }
  await registerCommands(process.env.DISCORD_CLIENT_ID, process.env.DISCORD_TOKEN);
  dashboard(client);
  await client.login(process.env.DISCORD_TOKEN);
}
main().catch(err => { console.error(err); process.exit(1); });
