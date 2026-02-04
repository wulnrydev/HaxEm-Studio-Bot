
const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('kick')
    .setDescription('Kick a member from the server.')
    .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers)
    .addUserOption(option =>
      option.setName('user')
        .setDescription('The user to kick')
        .setRequired(true))
    .addStringOption(option =>
      option.setName('reason')
        .setDescription('Reason for the kick')
        .setRequired(false)),

  async execute(interaction, client) {
    const target = interaction.options.getUser('user');
    const reason = interaction.options.getString('reason') || 'No reason provided.';
    const member = await interaction.guild.members.fetch(target.id).catch(() => null);

    if (!member) {
      return interaction.reply({ content: '❌ User not found in this server.', ephemeral: true });
    }

    if (!member.kickable) {
      return interaction.reply({ content: '❌ I cannot kick this user. Check my role hierarchy.', ephemeral: true });
    }


    try {
      await target.send(`You have been kicked from **${interaction.guild.name}**.\nReason: ${reason}`);
    } catch {
      client.logger.errors(`Could not DM ${target.tag} before kick.`);
    }


    await member.kick(reason);


    const replyEmbed = new EmbedBuilder()
      .setTitle('✅ User Kicked')
      .setDescription(`**${target.tag}** was kicked.`)
      .addFields(
        { name: 'Reason', value: reason },
        { name: 'Moderator', value: interaction.user.tag }
      )
      .setColor(client.ayarlar.renk)
      .setFooter({ text: 'HaxEm Studio | © 2025' })
      .setTimestamp();

    await interaction.reply({ embeds: [replyEmbed] });


    if (client.ayarlar.modLogChannelID) {
      const logChannel = await client.channels.fetch(client.ayarlar.modLogChannelID).catch(() => null);
      if (logChannel) {
        const logEmbed = new EmbedBuilder()
          .setTitle('👢 Kick Action')
          .addFields(
            { name: 'User', value: `${target.tag} (${target.id})` },
            { name: 'Reason', value: reason },
            { name: 'Moderator', value: `${interaction.user.tag} (${interaction.user.id})` }
          )
          .setColor(client.ayarlar.renk)
          .setFooter({ text: 'HaxEm Studio | © 2025' })
          .setTimestamp();
        await logChannel.send({ embeds: [logEmbed] });
      }
    }


    client.logger.commands(`${interaction.user.tag} kicked ${target.tag} | Reason: ${reason}`);
  }
};
