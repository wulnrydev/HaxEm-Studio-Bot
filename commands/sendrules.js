
const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder, ChannelType } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('sendrules')
    .setDescription('Send server rules as an embed.')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addChannelOption(option =>
      option.setName('channel')
        .setDescription('Select the channel to send the rules')
        .setRequired(true)),

  async execute(interaction, client) {
    const channel = interaction.options.getChannel('channel');

    if (!channel || channel.type !== ChannelType.GuildText) {
      return interaction.reply({ content: '❌ Please select a valid text channel.', ephemeral: true });
    }

    const rulesEmbed = new EmbedBuilder()
      .setTitle('📜 Server Rules')
      .setColor(client.ayarlar.renk)
      .setDescription('Welcome! Please read the rules carefully to maintain a safe and respectful community.')
      .addFields(
        {
          name: '🟢 Rules Overview', value:
            `**Respect**: Be respectful to all members; no profanity, slang, or insults.
**Sensitive Topics**: No debates about religion, language, race, or politics.
**Spam/Flood**: Do not spam or excessively repeat messages.
**Sales/Links**: No selling or sharing links to sales.
**Advertising**: No advertising without permission.
**Impersonation**: Do not impersonate staff or others.
**Security**: Do not share personal information.
**Channels**: Keep discussions on-topic.
**Consequences**: Violations may result in warnings, mutes, kicks, or bans.`}
      )
      .setImage('https://media3.giphy.com/media/v1.Y2lkPTZjMDliOTUyZHh2OWp6bm53MG50dzN5ZnByYjVxenhtdnBteXFxY2NmdWZyMGQ2OSZlcD12MV9naWZzX3NlYXJjaCZjdD1n/QuCG1LqQ4PKpvxEvSP/giphy.gif')
      .setFooter({ text: 'HaxEm Studio | © 2025' })
      .setTimestamp();


    await channel.send({ embeds: [rulesEmbed] });
    await interaction.reply({ content: `✅ Rules have been sent to ${channel}.`, ephemeral: true });


    client.logger.commands(`${interaction.user.tag} sent server rules to ${channel.name}`);
  }
};
