
const { EmbedBuilder } = require('discord.js');

module.exports = {
  data: {
    name: 'ping',
    description: 'Botun gecikmesini gösterir.'
  },
  /**
   * execute(message, args, client)
   */
  async execute(message, args, client) {
    try {
      const start = Date.now();

      const embed = new EmbedBuilder()
        .setTitle('Pong 🏓')
        .setDescription('Pinging...')
        .setColor(client.ayarlar?.renk || '#0057da')
        .setFooter({ text: 'HaxEm Studio | © 2025' })
        .setTimestamp();

      const sent = await message.reply({ embeds: [embed] });
      const latency = Date.now() - start;
      const api = Math.round(client.ws.ping);

      const embed2 = new EmbedBuilder()
        .setTitle('Pong 🏓')
        .setDescription(`Gecikme: **${latency}ms**\nAPI Gecikmesi: **${api}ms**`)
        .setColor(client.ayarlar?.renk || '#0057da')
        .setFooter({ text: 'HaxEm Studio | © 2025' })
        .setTimestamp();

      await sent.edit({ embeds: [embed2] });


      client.logger.commands(`${message.author.tag} komutu kullandı: ping - Sunucu: ${message.guild?.id || 'DM'}`);
    } catch (err) {
      client.logger.errors(`ping komut hatası: ${err?.stack || err}`);
    }
  },
};
