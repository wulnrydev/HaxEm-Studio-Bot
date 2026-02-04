
const {
  SlashCommandBuilder,
  PermissionFlagsBits,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  MessageFlags,
} = require('discord.js');
const ayarlar = require('../ayarlar.json');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('sendverification')
    .setDescription('Send the purchase verification embed to a channel.')
    .addChannelOption(opt =>
      opt
        .setName('channel')
        .setDescription('The channel where the verification embed will be posted.')
        .setRequired(true)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

  async execute(interaction) {
    const channel = interaction.options.getChannel('channel');

    if (!channel || !channel.isTextBased()) {
      return interaction.reply({
        content: '❌ I cannot send messages to that channel. Please choose another channel.',
        flags: MessageFlags.Ephemeral,
      });
    }

    const embed = new EmbedBuilder()
      .setTitle('Purchase Verification')
      .setDescription(
        'To verify your purchase, please click the button below and complete the form. After verification, you will be able to receive support if needed.'
      )
      .setImage(ayarlar.verifyEmbedImage)
      .setColor('#0057da')
      .setFooter({ text: ayarlar.companySignature });

    const verifyButton = new ButtonBuilder()
      .setCustomId('verify_purchase_openmodal')
      .setLabel('Verify Purchase')
      .setStyle(ButtonStyle.Primary);


    const actionRow = new ActionRowBuilder().addComponents(verifyButton);

    await channel.send({ embeds: [embed], components: [actionRow] });


    await interaction.reply({
      content: `✅ Verification embed sent to ${channel}.`,
      flags: MessageFlags.Ephemeral,
    });
  },
};
