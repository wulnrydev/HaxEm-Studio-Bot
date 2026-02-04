# HaxEm Studio - Discord Bot

A professional, multipurpose Discord bot built with **discord.js v14**. This bot is designed to handle server moderation, user verification, and general utility tasks with a clean and modern structure.

## 🚀 Features

### 🛡️ Moderation
- **/ban**: Ban a user from the server.
- **/kick**: Kick a user from the server.
- **/warn**: Warn a user and log the warning.
- **/clear**: Bulk delete messages in a channel.

### ✅ Verification System
- **Advanced Verification Flow**: Users click a button -> Fill a Modal -> Request sent to Log Channel.
- **/sendverification**: Deploys the verification embed with the button.
- **/verify-accept**: Approves a user, gives them a role, and sends a DM.
- **/verify-reject**: Rejects a user and sends a DM with the reason.

### ℹ️ Information & Utility
- **/userinfo**: Displays detailed information about a user.
- **/serverinfo**: Displays detailed information about the server.
- **/roleinfo**: Displays detailed information about a role.
- **/ping**: Checks the bot's latency and API ping.
- **/sendrules**: Sends a pre-formatted rules embed to a specific channel.
- **/reload**: Reloads all commands without restarting the bot (Owner only).

### 📝 Logging
- **Console Logging**: Tracks guild joins, command usage, and errors.
- **File Logging**: Saves logs to `logs/` directory (`guild.log`, `commands.log`, `errors.log`).
- **Mod Logs**: Sends moderation actions (Ban, Kick, Warn) to a configured Discord channel.

## 🛠️ Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/yourusername/haxem-studio-bot.git
   cd haxem-studio-bot
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configuration:**
   - Open `ayarlar.json` (or rename `ayarlar.example.json` if provided) and fill in the required fields:
     ```json
     {
       "token": "YOUR_BOT_TOKEN",
       "prefix": "!",
       "ownerID": "YOUR_USER_ID",
       "guildID": "YOUR_SERVER_ID",
       "clientID": "YOUR_BOT_CLIENT_ID",
       "logChannelId": "CHANNEL_ID_FOR_VERIFICATION_LOGS",
       "modLogChannelID": "CHANNEL_ID_FOR_MOD_LOGS",
       "customerRoleId": "ROLE_ID_FOR_VERIFIED_USERS",
       "renk": "#0057da"
     }
     ```

4. **Deploy Slash Commands:**
   To register the slash commands with Discord, run:
   ```bash
   node deploy-commands.js
   ```

5. **Start the Bot:**
   ```bash
   node index.js
   ```

## 📂 Project Structure

- `commands/`: Contains all slash command files.
- `events/`: Contains event handlers (e.g., `ready`, `interactionCreate`).
- `logs/`: Local file logs for debugging and history.
- `ayarlar.json`: Configuration file for tokens and settings.
- `index.js`: Main entry point of the bot.

## 🤝 Contributing

Contributions, issues, and feature requests are welcome! Feel free to check the [issues page](https://github.com/wulnrydev/haxem-studio-bot/issues).

## 📄 License

This project is licensed under the MIT License.
