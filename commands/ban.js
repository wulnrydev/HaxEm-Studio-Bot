const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ban')
    .setDescription('Ban a member from the server.')
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
    .addUserOption(option =>
      option.setName('user')
        .setDescription('The user to ban')
        .setRequired(true))
    .addStringOption(option =>
      option.setName('reason')
        .setDescription('Reason for the ban')
        .setRequired(false)),

  async execute(interaction, client) {
    const target = interaction.options.getUser('user');
    const reason = interaction.options.getString('reason') || 'No reason provided.';
    const member = await interaction.guild.members.fetch(target.id).catch(() => null);

    if (!member) {
      return interaction.reply({ content: '❌ User not found in this server.', ephemeral: true });
    }

    if (!member.bannable) {
      return interaction.reply({ content: '❌ I cannot ban this user. Check my role hierarchy.', ephemeral: true });
    }

    try {
      await target.send(`You have been **banned** from **${interaction.guild.name}**.\nReason: ${reason}`);
    } catch (err) {
      client.logger.errors(`Failed to send DM to ${target.tag} before ban: ${err}`);
    }

    await member.ban({ reason });

    const replyEmbed = new EmbedBuilder()
      .setTitle('✅ User Banned')
      .setDescription(`**${target.tag}** has been banned.`)
      .addFields(
        { name: 'Reason', value: reason, inline: true },
        { name: 'Moderator', value: interaction.user.tag, inline: true }
      )
      .setColor(client.ayarlar?.renk || '#0057da')
      .setFooter({ text: 'HaxEm Studio | © 2025' })
      .setTimestamp();

    await interaction.reply({ embeds: [replyEmbed], ephemeral: false });

    if (client.ayarlar.modLogChannelID) {
      const logChannel = await client.channels.fetch(client.ayarlar.modLogChannelID).catch(() => null);
      if (logChannel) {
        const logEmbed = new EmbedBuilder()
          .setTitle('🔨 User Banned')
          .addFields(
            { name: 'User', value: `${target.tag} (${target.id})` },
            { name: 'Reason', value: reason },
            { name: 'Moderator', value: `${interaction.user.tag} (${interaction.user.id})` }
          )
          .setColor(client.ayarlar?.renk || '#0057da')
          .setFooter({ text: 'HaxEm Studio | © 2025' })
          .setTimestamp();

        await logChannel.send({ embeds: [logEmbed] });
      } else {
        client.logger.errors(`Mod log channel not found (ID: ${client.ayarlar.modLogChannelID})`);
      }
    }

    client.logger.commands(`${interaction.user.tag} banned ${target.tag} in ${interaction.guild.id} | Reason: ${reason}`);
  }
};
