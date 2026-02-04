
const { SlashCommandBuilder, EmbedBuilder, time } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('serverinfo')
    .setDescription('Get detailed information about this server.'),

  async execute(interaction, client) {
    const guild = interaction.guild;

    const embed = new EmbedBuilder()
      .setTitle(`🏰 Server Info: ${guild.name}`)
      .setThumbnail(guild.iconURL({ dynamic: true, size: 1024 }))
      .setColor(client.ayarlar.renk)
      .addFields(
        { name: 'Server ID', value: guild.id, inline: true },
        { name: 'Owner', value: `<@${guild.ownerId}>`, inline: true },
        { name: 'Region', value: guild.preferredLocale, inline: true },
        { name: 'Members', value: `${guild.memberCount}`, inline: true },
        { name: 'Humans / Bots', value: `${guild.members.cache.filter(m => !m.user.bot).size} / ${guild.members.cache.filter(m => m.user.bot).size}`, inline: true },
        { name: 'Channels', value: `${guild.channels.cache.size}`, inline: true },
        { name: 'Roles', value: `${guild.roles.cache.size}`, inline: true },
        { name: 'Created At', value: time(guild.createdAt, 'F'), inline: true }
      )
      .setFooter({ text: 'HaxEm Studio | © 2025' })
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
    client.logger.commands(`${interaction.user.tag} used **serverinfo** command.`)
  }
};
