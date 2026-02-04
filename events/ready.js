module.exports = {
  name: 'ready',
  once: true,
  execute(client) {
    console.log(`${client.user.tag} is now online!`);

    client.user.setPresence({
      activities: [{ name: "HaxEm Studio's | © 2025", type: 0 }],
      status: 'online'
    });
  }
};
