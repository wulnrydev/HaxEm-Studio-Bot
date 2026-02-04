
const { SlashCommandBuilder, EmbedBuilder, time } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('userinfo')
    .setDescription('Get detailed information about a user.')
    .addUserOption(option =>
      option.setName('user')
        .setDescription('Select a user')
        .setRequired(false)),

  async execute(interaction, client) {
    const target = interaction.options.getUser('user') || interaction.user;
    const member = await interaction.guild.members.fetch(target.id).catch(() => null);

    if (!member) return interaction.reply({ content: '❌ User not found.', ephemeral: true });

    const roles = member.roles.cache
      .filter(r => r.id !== interaction.guild.id)
      .sort((a, b) => b.position - a.position)
      .map(r => r.toString())
      .join(', ') || 'No Roles';

    const embed = new EmbedBuilder()
      .setTitle(`👤 User Info: ${target.tag}`)
      .setThumbnail(target.displayAvatarURL({ dynamic: true, size: 1024 }))
      .setColor(client.ayarlar.renk)
      .addFields(
        { name: 'User ID', value: target.id, inline: true },
        { name: 'Nickname', value: member.nickname || 'None', inline: true },
        { name: 'Account Created', value: time(target.createdAt, 'F'), inline: true },
        { name: 'Joined Server', value: member.joinedAt ? time(member.joinedAt, 'F') : 'Unknown', inline: true },
        { name: 'Roles', value: roles, inline: false },
        { name: 'Bot?', value: target.bot ? 'Yes' : 'No', inline: true }
      )
      .setFooter({ text: 'HaxEm Studio | © 2025' })
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });


    client.logger.commands(`${interaction.user.tag} used **userinfo** command.`)
  }
};
