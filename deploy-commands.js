
const { REST, Routes } = require('discord.js');
const fs = require('fs');
const path = require('path');
const ayarlar = require('./ayarlar.json');

const commands = [];
const commandsPath = path.join(__dirname, 'commands');
const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));


for (const file of commandFiles) {
  const command = require(path.join(commandsPath, file));
  if (command.data && typeof command.data.toJSON === 'function') {
    if (!commands.some(c => c.name === command.data.name)) {
      commands.push(command.data.toJSON());
    } else {
      console.log(`⚠️ Duplicate command skipped: ${command.data.name}`);
    }
  }
}

const rest = new REST({ version: '10' }).setToken(ayarlar.token);

(async () => {
  try {
    console.log(`🔄 Clearing existing guild commands for ${ayarlar.guildID}...`);


    await rest.put(
      Routes.applicationGuildCommands(ayarlar.clientID, ayarlar.guildID),
      { body: [] }
    );

    console.log(`🔄 Deploying ${commands.length} new guild commands...`);
    await rest.put(
      Routes.applicationGuildCommands(ayarlar.clientID, ayarlar.guildID),
      { body: commands }
    );

    console.log('✅ Successfully reloaded guild slash commands.');
  } catch (error) {
    console.error(error);
  }
})();
