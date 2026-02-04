
const { SlashCommandBuilder, EmbedBuilder, time } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('roleinfo')
    .setDescription('Get detailed information about a role.')
    .addRoleOption(option =>
      option.setName('role')
        .setDescription('Select a role')
        .setRequired(true)),

  async execute(interaction, client) {
    const role = interaction.options.getRole('role');
    if (!role) return interaction.reply({ content: '❌ Role not found.', ephemeral: true });

    const membersWithRole = role.members.map(m => m.user.tag).join(', ') || 'No members';

    const embed = new EmbedBuilder()
      .setTitle(`🛡 Role Info: ${role.name}`)
      .setColor(role.color || client.ayarlar.renk)
      .addFields(
        { name: 'Role ID', value: role.id, inline: true },
        { name: 'Hex Color', value: role.hexColor, inline: true },
        { name: 'Position', value: role.position.toString(), inline: true },
        { name: 'Mentionable?', value: role.mentionable ? 'Yes' : 'No', inline: true },
        { name: 'Managed?', value: role.managed ? 'Yes' : 'No', inline: true },
        { name: 'Members with this role', value: `${membersWithRole}`, inline: false }
      )
      .setFooter({ text: 'HaxEm Studio | © 2025' })
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
    client.logger.commands(`${interaction.user.tag} used **roleinfo** command.`)
  }
};
