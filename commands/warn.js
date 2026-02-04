
const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const fs = require('fs');
const path = require('path');
const ayarlar = require('../ayarlar.json');

const warnsPath = path.join(__dirname, '..', 'warns.json');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('warn')
    .setDescription('Warn a member in the server.')
    .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers)
    .addUserOption(option =>
      option.setName('user')
        .setDescription('The user to warn')
        .setRequired(true))
    .addStringOption(option =>
      option.setName('reason')
        .setDescription('Reason for the warning')
        .setRequired(false)),

  async execute(interaction, client) {
    const target = interaction.options.getUser('user');
    const reason = interaction.options.getString('reason') || 'No reason provided.';
    const member = await interaction.guild.members.fetch(target.id).catch(() => null);

    if (!member) {
      return interaction.reply({ content: '❌ User not found in this server.', ephemeral: true });
    }

    if (!interaction.member.permissions.has(PermissionFlagsBits.KickMembers)) {
      return interaction.reply({ content: '❌ You do not have permission to warn members.', ephemeral: true });
    }


    try {
      await target.send(`You have received a warning in **${interaction.guild.name}**.\nReason: ${reason}`);
    } catch {
      client.logger.errors(`Could not DM ${target.tag} for warning.`);
    }


    let warnsData = {};
    if (fs.existsSync(warnsPath)) {
      warnsData = JSON.parse(fs.readFileSync(warnsPath, 'utf-8'));
    }

    if (!warnsData[interaction.guild.id]) warnsData[interaction.guild.id] = {};
    if (!warnsData[interaction.guild.id][target.id]) warnsData[interaction.guild.id][target.id] = [];

    warnsData[interaction.guild.id][target.id].push({
      reason,
      moderator: interaction.user.tag,
      timestamp: new Date().toISOString()
    });

    fs.writeFileSync(warnsPath, JSON.stringify(warnsData, null, 2));


    const replyEmbed = new EmbedBuilder()
      .setTitle('⚠️ User Warned')
      .setDescription(`**${target.tag}** has been warned.`)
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
          .setTitle('⚠️ Warn Action')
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


    client.logger.commands(`${interaction.user.tag} warned ${target.tag} | Reason: ${reason}`);
  }
};
