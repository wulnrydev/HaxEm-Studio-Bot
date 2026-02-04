const { EmbedBuilder, time } = require('discord.js');

module.exports = {
  name: 'guildMemberAdd',
  once: false,
  async execute(member, client) {
    try {
      const ayarlar = client.ayarlar || {};
      const logger = client.logger;

      const otorolID = ayarlar.otorolID;
      if (otorolID) {
        const role = member.guild.roles.cache.get(otorolID);
        if (role) {
          await member.roles.add(role).catch(err => {
            logger.errors(`Otorol verirken hata - Sunucu:${member.guild.id} Kullanıcı:${member.id} - ${err.stack || err}`);
          });
          logger.guild(`Otorol verildi: Sunucu:${member.guild.id} Kullanıcı:${member.id} Rol:${otorolID}`);
        } else {
          logger.errors(`OtorolID mevcut ama rol bulunamadı - Sunucu:${member.guild.id} RolID:${otorolID}`);
        }
      }

      const welcomeChannel = await member.guild.channels.fetch(ayarlar.welcomeChannelID).catch(() => null);
      if (welcomeChannel) {
        const accountAge = time(member.user.createdAt, 'R');

        const embed = new EmbedBuilder()
          .setTitle('👋 Welcome to the Server!')
          .setDescription(`We’re glad to have you here!`)
          .addFields(
            { name: '👤 User', value: `${member.user.tag} (${member})`, inline: true },
            { name: '📅 Account Created', value: accountAge, inline: true },
            { name: '🆘 Need Help?', value: `<#1422263613111926814>` }
          )
          .setColor(client.ayarlar.renk)
          .setThumbnail(member.user.displayAvatarURL({ dynamic: true, size: 1024 }))
          .setFooter({ text: 'HaxEm Studio | © 2025' })
          .setTimestamp();

        await welcomeChannel.send({ content: `${member}`, embeds: [embed] });
      }

      logger.guild(`Üye katıldı: ${member.user.tag} (${member.id}) - Sunucu: ${member.guild.name} (${member.guild.id})`);
    } catch (err) {
      client.logger.errors(`guildMemberAdd event hatası: ${err?.stack || err}`);
    }
  },
};
