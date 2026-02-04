const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const ayarlar = require('../ayarlar.json');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('verify-reject')
    .setDescription('Reject a verification request and DM the user the reason.')
    .addUserOption(opt => opt.setName('user').setDescription('The user to notify').setRequired(true))
    .addStringOption(opt => opt.setName('reason').setDescription('The reason for rejection').setRequired(true))
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

  async execute(interaction, client) {
    const target = interaction.options.getUser('user', true);
    const reason = interaction.options.getString('reason', true);

    const dmEmbed = new EmbedBuilder()
      .setTitle('Verification Rejected')
      .setDescription('Your verification request has been **rejected**.')
      .addFields({ name: 'Reason', value: reason })
      .setFooter({ text: ayarlar.companySignature });

    try { await target.send({ embeds: [dmEmbed] }); } catch { }


    if (!interaction.replied && !interaction.deferred) {
      await interaction.reply({ content: `User ${target.tag} has been notified of rejection.`, ephemeral: true });
    } else {
      await interaction.followUp({ content: `User ${target.tag} has been notified of rejection.`, ephemeral: true });
    }


    if (ayarlar.logChannelId) {
      const logChannel = await client.channels.fetch(ayarlar.logChannelId).catch(() => null);
      if (logChannel && logChannel.send) {
        const entryEmbed = new EmbedBuilder()
          .setTitle('Verification Rejected')
          .addFields(
            { name: 'User', value: `${target.tag} (${target.id})` },
            { name: 'Reason', value: reason }
          )
          .setTimestamp()
          .setFooter({ text: ayarlar.companySignature });
        await logChannel.send({ embeds: [entryEmbed] }).catch(console.error);
      }
    }
  }
};
