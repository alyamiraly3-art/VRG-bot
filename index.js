const {
  Client,
  GatewayIntentBits,
  PermissionsBitField
} = require("discord.js");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers
  ]
});

const warnings = new Map();
const balances = new Map();

client.once("ready", () => {
  console.log(`VRG Bot is online: ${client.user.tag}`);
});

client.on("messageCreate", async (message) => {
  if (message.author.bot || !message.guild) return;

  const args = message.content.trim().split(/\s+/);
  const command = args[0];

  const isAdmin = message.member.permissions.has(
    PermissionsBitField.Flags.ManageChannels
  );

  if (command === "ق") {
    if (!isAdmin) return message.reply("ما عندك صلاحية قفل الشات.");

    await message.channel.permissionOverwrites.edit(
      message.guild.roles.everyone,
      { SendMessages: false }
    );

    return message.reply("تم قفل الشات.");
  }

  if (command === "ف") {
    if (!isAdmin) return message.reply("ما عندك صلاحية فتح الشات.");

    await message.channel.permissionOverwrites.edit(
      message.guild.roles.everyone,
      { SendMessages: null }
    );

    return message.reply("تم فتح الشات.");
  }

  if (command === "ت") {
    if (!message.member.permissions.has(
      PermissionsBitField.Flags.ModerateMembers
    )) return message.reply("ما عندك صلاحية التحذير.");

    const user = message.mentions.users.first();
    if (!user) return message.reply("منشن العضو أولًا.");

    const id = `${message.guild.id}-${user.id}`;
    warnings.set(id, (warnings.get(id) || 0) + 1);

    return message.reply(`تم تحذير ${user.username}.`);
  }

  if (command === "تح") {
    if (!message.member.permissions.has(
      PermissionsBitField.Flags.ModerateMembers
    )) return message.reply("ما عندك صلاحية.");

    const user = message.mentions.users.first();
    if (!user) return message.reply("منشن العضو أولًا.");

    const id = `${message.guild.id}-${user.id}`;
    return message.reply(
      `عدد تحذيرات ${user.username}: ${warnings.get(id) || 0}`
    );
  }

  if (command === "رصيدي") {
    const id = `${message.guild.id}-${message.author.id}`;
    return message.reply(`رصيدك: ${balances.get(id) || 0} عملة.`);
  }

  if (command === "ح") {
    const user = message.mentions.users.first();
    const amount = Number(args[2]);

    if (!user || !Number.isInteger(amount) || amount <= 0) {
      return message.reply("استخدم: ح @الشخص 100");
    }

    if (user.id === message.author.id || user.bot) {
      return message.reply("لا يمكنك التحويل لهذا الحساب.");
    }

    const senderId = `${message.guild.id}-${message.author.id}`;
    const receiverId = `${message.guild.id}-${user.id}`;

    const senderBalance = balances.get(senderId) || 0;

    if (senderBalance < amount) {
      return message.reply("رصيدك لا يكفي.");
    }

    balances.set(senderId, senderBalance - amount);
    balances.set(receiverId, (balances.get(receiverId) || 0) + amount);

    return message.reply(`تم تحويل ${amount} عملة إلى ${user.username}.`);
  }
});

client.login(process.env.DISCORD_TOKEN);
