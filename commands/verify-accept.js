const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const ayarlar = require('../ayarlar.json');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('verify-accept')
    .setDescription('Assign the Customer role to a user and DM them that they were verified.')
    .addUserOption(opt => opt.setName('user').setDescription('The user to verify').setRequired(true))
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

  async execute(interaction, client) {
    const target = interaction.options.getUser('user', true);
    const guild = interaction.guild;
    const member = await guild.members.fetch(target.id).catch(() => null);

    if (!member) {
      return interaction.reply({ content: 'That user is not a member of this server.', ephemeral: true });
    }


    let role = null;
    if (ayarlar.customerRoleId) role = guild.roles.cache.get(ayarlar.customerRoleId);
    if (!role) role = guild.roles.cache.find(r => r.name === (ayarlar.customerRoleName || 'Customer'));
    if (!role) {
      return interaction.reply({ content: 'Customer role not found. Please configure `customerRoleId` or ensure a role named "Customer" exists.', ephemeral: true });
    }

    await member.roles.add(role).catch(err => console.error('Failed to add role:', err));


    const dmEmbed = new EmbedBuilder()
      .setTitle('Verification Accepted')
      .setDescription(`Congratulations! You have been verified and the **${role.name}** role has been granted.`)
      .setFooter({ text: ayarlar.companySignature });

    try { await target.send({ embeds: [dmEmbed] }); } catch { }


    if (!interaction.replied && !interaction.deferred) {
      await interaction.reply({ content: `User ${target.tag} has been granted the **${role.name}** role and notified.`, ephemeral: true });
    } else {
      await interaction.followUp({ content: `User ${target.tag} has been granted the **${role.name}** role and notified.`, ephemeral: true });
    }


    if (ayarlar.logChannelId) {
      const logChannel = await client.channels.fetch(ayarlar.logChannelId).catch(() => null);
      if (logChannel && logChannel.send) {
        const entryEmbed = new EmbedBuilder()
          .setTitle('Verification Accepted')
          .addFields(
            { name: 'User', value: `${target.tag} (${target.id})` },
            { name: 'Given role', value: role.name }
          )
          .setTimestamp()
          .setFooter({ text: ayarlar.companySignature });
        await logChannel.send({ embeds: [entryEmbed] }).catch(console.error);
      }
    }
  }
};
