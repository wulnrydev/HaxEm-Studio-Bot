const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('clear')
    .setDescription('Delete a specified number of messages in the channel.')
    .addIntegerOption(option =>
      option
        .setName('amount')
        .setDescription('The number of messages to delete (1-100).')
        .setRequired(true)
        .setMinValue(1)
        .setMaxValue(100)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),

  async execute(interaction) {
    const amount = interaction.options.getInteger('amount');


    if (!interaction.channel.permissionsFor(interaction.client.user).has(PermissionFlagsBits.ManageMessages)) {
      return interaction.reply({
        content: '❌ I do not have permission to manage messages in this channel.',
        ephemeral: true,
      });
    }

    try {

      const deleted = await interaction.channel.bulkDelete(amount, true);


      const embed = new EmbedBuilder()
        .setColor(0x00FF00)
        .setDescription(`✅ Successfully deleted ${deleted.size} message${deleted.size === 1 ? '' : 's'}.`)
        .setTimestamp();

      await interaction.reply({
        embeds: [embed],
        ephemeral: true,
      });
    } catch (error) {
      console.error('Error deleting messages:', error);
      await interaction.reply({
        content: '❌ An error occurred while trying to delete messages. Please try again later.',
        ephemeral: true,
      });
    }
  },
};