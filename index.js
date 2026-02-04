const fs = require('fs');
const path = require('path');
const {
  Client,
  Collection,
  GatewayIntentBits,
  Partials,
  PermissionFlagsBits,
  PermissionsBitField,
  Events,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  EmbedBuilder,
  MessageFlags
} = require('discord.js');
const ayarlar = require('./ayarlar.json');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
  partials: [Partials.Channel, Partials.GuildMember, Partials.Message],
});


const LOG_DIR = path.join(__dirname, 'logs');
if (!fs.existsSync(LOG_DIR)) fs.mkdirSync(LOG_DIR, { recursive: true });

const log = {
  guild: (msg) =>
    fs.appendFileSync(
      path.join(LOG_DIR, 'guild.log'),
      `[${new Date().toISOString()}] ${msg}\n`
    ),
  commands: (msg) =>
    fs.appendFileSync(
      path.join(LOG_DIR, 'commands.log'),
      `[${new Date().toISOString()}] ${msg}\n`
    ),
  errors: (msg) =>
    fs.appendFileSync(
      path.join(LOG_DIR, 'errors.log'),
      `[${new Date().toISOString()}] ${msg}\n`
    ),
};

client.logger = log;
client.ayarlar = ayarlar;


client.commands = new Collection();
const commandsPath = path.join(__dirname, 'commands');
if (fs.existsSync(commandsPath)) {
  const commandFiles = fs
    .readdirSync(commandsPath)
    .filter((f) => f.endsWith('.js'));
  for (const file of commandFiles) {
    try {
      const cmd = require(path.join(commandsPath, file));
      if (cmd && cmd.data && cmd.execute) {
        client.commands.set(cmd.data.name, cmd);
        console.log(`Yüklenen komut: ${cmd.data.name}`);
      } else {
        console.warn(`Komut yükleme hatası (format): ${file}`);
      }
    } catch (err) {
      log.errors(`Komut yüklenirken hata (${file}): ${err.stack || err}`);
    }
  }
}


const eventsPath = path.join(__dirname, 'events');
if (fs.existsSync(eventsPath)) {
  const eventFiles = fs
    .readdirSync(eventsPath)
    .filter((f) => f.endsWith('.js'));
  for (const file of eventFiles) {
    try {
      const event = require(path.join(eventsPath, file));
      if (event && event.name && event.execute) {
        if (event.once) {
          client.once(event.name, (...args) => event.execute(...args, client));
        } else {
          client.on(event.name, (...args) => event.execute(...args, client));
        }
        console.log(`Yüklenen event: ${event.name}`);
      } else {
        console.warn(`Event format hatası: ${file}`);
      }
    } catch (err) {
      log.errors(`Event yüklenirken hata (${file}): ${err.stack || err}`);
    }
  }
}


client.on('messageCreate', async (message) => {
  try {
    if (message.author.bot || !message.guild) return;
    const prefix = ayarlar.prefix || '!';
    if (!message.content.startsWith(prefix)) return;

    const args = message.content.slice(prefix.length).trim().split(/\s+/);
    const commandName = args.shift().toLowerCase();
    const command = client.commands.get(commandName);
    if (!command) return;

    await command.execute(message, args, client);
    log.commands(
      `${message.author.tag} (${message.author.id}) kullandı: ${commandName} - Sunucu: ${message.guild.id}`
    );
  } catch (err) {
    log.errors(`Komut çalıştırma hatası: ${err.stack || err}`);
  }
});


process.on('unhandledRejection', (reason) =>
  log.errors(`unhandledRejection: ${reason?.stack || reason}`)
);
process.on('uncaughtException', (err) =>
  log.errors(`uncaughtException: ${err?.stack || err}`)
);
process.on('SIGINT', () => log.errors('Process SIGINT alındı.'));
process.on('SIGTERM', () => log.errors('Process SIGTERM alındı.'));


client.on(Events.InteractionCreate, async (interaction) => {
  try {

    if (interaction.isChatInputCommand()) {
      const command = client.commands.get(interaction.commandName);
      if (!command) return;
      // Ensure command can only be used by Administrators
      if (
        !interaction.memberPermissions ||
        !interaction.memberPermissions.has(PermissionsBitField.Flags.Administrator)
      ) {
        return interaction.reply({
          content:
            'You must have the **Administrator** permission to use this command.',
          flags: MessageFlags.Ephemeral,
        });
      }
      await command.execute(interaction, client, ayarlar);
      return;
    }


    if (interaction.isButton()) {
      if (interaction.customId === 'verify_purchase_openmodal') {
        const modal = new ModalBuilder()
          .setCustomId('verify_purchase_modal')
          .setTitle('Purchase Verification');

        const usernameInput = new TextInputBuilder()
          .setCustomId('purchaser_username')
          .setLabel('Your username')
          .setStyle(TextInputStyle.Short)
          .setPlaceholder('Example: Player123#1234')
          .setRequired(true)
          .setMaxLength(100);

        const platformInput = new TextInputBuilder()
          .setCustomId('purchase_platform')
          .setLabel('Platform (Spigot/BBB/Polymart)')
          .setStyle(TextInputStyle.Short)
          .setPlaceholder('e.g. Spigot')
          .setRequired(true)
          .setMaxLength(100);

        const resourcesInput = new TextInputBuilder()
          .setCustomId('purchase_resources')
          .setLabel('Resources you bought')
          .setStyle(TextInputStyle.Paragraph)
          .setPlaceholder('List resources with links or names')
          .setRequired(true)
          .setMaxLength(2000);

        const firstRow = new ActionRowBuilder().addComponents(usernameInput);
        const secondRow = new ActionRowBuilder().addComponents(platformInput);
        const thirdRow = new ActionRowBuilder().addComponents(resourcesInput);

        modal.setComponents(firstRow, secondRow, thirdRow);

        await interaction.showModal(modal);
      }
      return;
    }


    if (interaction.isModalSubmit()) {
      if (interaction.customId === 'verify_purchase_modal') {
        await interaction.deferReply({ flags: MessageFlags.Ephemeral });

        const purchaserUsername =
          interaction.fields.getTextInputValue('purchaser_username');
        const purchasePlatform =
          interaction.fields.getTextInputValue('purchase_platform');
        const purchaseResources =
          interaction.fields.getTextInputValue('purchase_resources');

        const logEmbed = new EmbedBuilder()
          .setTitle('New Purchase Verification Request')
          .setDescription(`A user submitted a purchase verification form.`)
          .addFields(
            {
              name: 'Submitted by',
              value: `${interaction.user.tag} (${interaction.user.id})`,
            },
            { name: 'Username (submitted)', value: purchaserUsername || 'N/A' },
            { name: 'Platform', value: purchasePlatform || 'N/A' },
            { name: 'Resource(s)', value: purchaseResources || 'N/A' }
          )
          .setTimestamp()
          .setFooter({ text: ayarlar.companySignature });

        try {
          const logChannel = await client.channels
            .fetch(ayarlar.logChannelId)
            .catch(() => null);
          if (logChannel && logChannel.send) {
            await logChannel.send({ embeds: [logEmbed] });
          } else {
            log.errors('Log channel bulunamadı veya mesaj gönderilemiyor.');
          }
        } catch (err) {
          log.errors(`Log channel send error: ${err.stack || err}`);
        }

        await interaction.editReply({
          content:
            '**Thank you — your verification request has been submitted.** Our team will review it and contact you. (This message is private.)',
        });
      }
      return;
    }
  } catch (err) {
    console.error('Interaction handler error:', err);
    if (interaction.replied || interaction.deferred) {
      try {
        await interaction.editReply({
          content: 'An error occurred while processing your interaction.',
        });
      } catch { }
    } else {
      try {
        await interaction.reply({
          content: 'An error occurred while processing your interaction.',
          flags: MessageFlags.Ephemeral,
        });
      } catch { }
    }
  }
});


if (!ayarlar.token || ayarlar.token === 'TOKEN_HERE') {
  console.error(
    'Token ayarlanmadı! Lütfen ayarlar.json içinde token alanını doldurun.'
  );
  log.errors('Bot başlatılamadı: token yok.');
  process.exit(1);
}

client
  .login(ayarlar.token)
  .then(() => {
    console.log('Bot giriş yaptı.');
    log.guild('Bot giriş yaptı ve hazır.');
  })
  .catch((err) => {
    log.errors(`Giriş hatası: ${err?.stack || err}`);
  });
