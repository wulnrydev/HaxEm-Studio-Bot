
const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { exec } = require('child_process');
const ayarlar = require('../ayarlar.json');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('reload')
    .setDescription('Reload all commands and redeploy them.')
    .setDefaultMemberPermissions(0),
  async execute(interaction, client) {
    if (interaction.user.id !== ayarlar.ownerID) {
      return interaction.reply({ content: '❌ Only the bot owner can use this command.', ephemeral: true });
    }

    await interaction.reply({ content: '🔄 Reloading commands, please wait...', ephemeral: true });

    try {

      client.commands.clear();
      const fs = require('fs');
      const path = require('path');
      const commandsPath = path.join(__dirname);
      const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));

      for (const file of commandFiles) {
        delete require.cache[require.resolve(path.join(commandsPath, file))];
        const command = require(path.join(commandsPath, file));
        if (command.data && command.execute) {
          client.commands.set(command.data.name, command);
        }
      }


      exec('node deploy-commands.js', (error, stdout, stderr) => {
        if (error) {
          client.logger.errors(`Reload error: ${error.message}`);
          return interaction.followUp({ content: `❌ Failed to redeploy commands.\n\`${error.message}\`` });
        }
        if (stderr) {
          client.logger.errors(`Reload stderr: ${stderr}`);
        }
        client.logger.commands(`/reload used by ${interaction.user.tag}`);

        const embed = new EmbedBuilder()
          .setTitle('✅ Reload Successful')
          .setDescription('All commands reloaded and redeployed.')
          .setColor(client.ayarlar.renk)
          .setFooter({ text: 'HaxEm Studio | © 2025' })
          .setTimestamp();

        interaction.followUp({ embeds: [embed], ephemeral: true });
      });
    } catch (err) {
      client.logger.errors(`Reload command failed: ${err.stack}`);
      return interaction.followUp({ content: '❌ Failed to reload commands.', ephemeral: true });
    }
  }
};
