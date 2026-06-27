const {
  Client,
  GatewayIntentBits,
  EmbedBuilder,
  AttachmentBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ChannelType,
  PermissionFlagsBits,
} = require("discord.js");
require("dotenv").config();

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

const CONFIG = {
  token: process.env.BOT_TOKEN,
  guildId: process.env.GUILD_ID,
  panelChannelId: "1519503198644076594",
  memberRoleId: "1519502263041654935",

  roles: {
    ticketTeam:      "1520153259489104135",
    vipManager:      "1520213180301840454",
    staffManager:    "1519501206861648043",
  },

  categories: {
    reportHelp:      "1520244472624058439",
    vip:             "1520244140099764274",
    recStaff:        "1520249652727779419",
    closed:          "1520243380385480797",
  },
};

// ═══════════════════════════════
//   إرسال Panel الأزرار
// ═══════════════════════════════
async function sendPanel(guild) {
  const channel = guild.channels.cache.get(CONFIG.panelChannelId);
  if (!channel) { console.error("❌ ما لقيت قناة الـ Panel!"); return; }

  const logo = new AttachmentBuilder("./logo.jpg", { name: "logo.jpg" });

  const embed = new EmbedBuilder()
    .setColor(0xFF69B4)
    .setTitle("🎫  TICKET SYSTEM — Sakura Haven 花町")
    .setDescription(
`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🌸 **Welcome to Sakura Haven Support!**
Please select the type of your request below.
Our team will assist you as soon as possible 💜
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🚨 **Report a Member** — Report toxic or offensive members
🛠️ **Need Help** — General support & questions
⭐ **VIP** — VIP system questions & requests
📋 **Rec Staff** — Staff recruitment requests
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
> ⚠️ Ticket abuse will result in a **mute or ban**.`
    )
    .setImage("attachment://logo.jpg")
    .setFooter({ text: "Sakura Haven 花町 • Ticket System 💜" })
    .setTimestamp();

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId("ticket_report")
      .setLabel("Report a Member")
      .setEmoji("🚨")
      .setStyle(ButtonStyle.Danger),
    new ButtonBuilder()
      .setCustomId("ticket_help")
      .setLabel("Need Help")
      .setEmoji("🛠️")
      .setStyle(ButtonStyle.Success),
    new ButtonBuilder()
      .setCustomId("ticket_vip")
      .setLabel("VIP")
      .setEmoji("⭐")
      .setStyle(ButtonStyle.Primary),
    new ButtonBuilder()
      .setCustomId("ticket_recstaff")
      .setLabel("Rec Staff")
      .setEmoji("📋")
      .setStyle(ButtonStyle.Secondary),
  );

  await channel.send({
    content: `<@&${CONFIG.memberRoleId}>`,
    embeds: [embed],
    files: [logo],
    components: [row],
  });

  console.log("✅ تم إرسال الـ Panel بنجاح!");
}

// ═══════════════════════════════
//   فتح تكت جديد
// ═══════════════════════════════
const TICKET_TYPES = {
  ticket_report: {
    label: "Report a Member 🚨",
    color: 0xED4245,
    categoryId: CONFIG.categories.reportHelp,
    pingRole: CONFIG.roles.ticketTeam,
    description: "Please describe who you want to report and provide **screenshots** as proof.\nOur **Ticket Team** will review your report shortly.",
  },
  ticket_help: {
    label: "Need Help 🛠️",
    color: 0x57F287,
    categoryId: CONFIG.categories.reportHelp,
    pingRole: CONFIG.roles.ticketTeam,
    description: "Please describe your issue in detail.\nOur **Ticket Team** will assist you as soon as possible.",
  },
  ticket_vip: {
    label: "VIP ⭐",
    color: 0xFFD700,
    categoryId: CONFIG.categories.vip,
    pingRole: CONFIG.roles.vipManager,
    description: "Welcome to the **VIP Ticket**!\nPlease describe your VIP request.\nOur **VIP System Manager** will assist you shortly.",
  },
  ticket_recstaff: {
    label: "Rec Staff 📋",
    color: 0x5865F2,
    categoryId: CONFIG.categories.recStaff,
    pingRole: CONFIG.roles.staffManager,
    description: "Welcome to the **Staff Recruitment Ticket**!\nPlease tell us about yourself and why you want to join the staff team.\nOur **Staff Manager** will review your application.",
  },
};

async function createTicket(interaction) {
  const guild = interaction.guild;
  const member = interaction.member;
  const type = TICKET_TYPES[interaction.customId];

  await interaction.deferReply({ ephemeral: true });

  // تحقق إذا عنده تكت مفتوح
  const existing = guild.channels.cache.find(
    (c) => c.name === `ticket-${member.user.username.toLowerCase().replace(/[^a-z0-9]/g, "")}`
  );
  if (existing) {
    return interaction.editReply({
      content: `❌ You already have an open ticket: ${existing}`,
    });
  }

  // أنشئ القناة
  const ticketChannel = await guild.channels.create({
    name: `ticket-${member.user.username.toLowerCase().replace(/[^a-z0-9]/g, "")}`,
    type: ChannelType.GuildText,
    parent: type.categoryId,
    permissionOverwrites: [
      { id: guild.roles.everyone, deny: [PermissionFlagsBits.ViewChannel] },
      { id: member.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory] },
      { id: type.pingRole, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory] },
    ],
  });

  // رسالة داخل التكت
  const embed = new EmbedBuilder()
    .setColor(type.color)
    .setTitle(`${type.label}`)
    .setDescription(
`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Welcome ${member} 👋

${type.description}

> 🕐 Please be patient, we will be with you shortly.
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`
    )
    .setFooter({ text: "Sakura Haven 花町 • Ticket System 💜" })
    .setTimestamp();

  const closeRow = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId("ticket_close")
      .setLabel("Close Ticket")
      .setEmoji("🔒")
      .setStyle(ButtonStyle.Danger),
  );

  await ticketChannel.send({
    content: `${member} <@&${type.pingRole}>`,
    embeds: [embed],
    components: [closeRow],
  });

  await interaction.editReply({
    content: `✅ Your ticket has been created: ${ticketChannel}`,
  });
}

// ═══════════════════════════════
//   إغلاق التكت
// ═══════════════════════════════
async function closeTicket(interaction) {
  const channel = interaction.channel;
  const guild = interaction.guild;

  const embed = new EmbedBuilder()
    .setColor(0x99AAB5)
    .setTitle("🔒 Ticket Closed")
    .setDescription(
`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
This ticket has been **closed** by ${interaction.member}.
The channel will be moved to the closed category.
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`
    )
    .setFooter({ text: "Sakura Haven 花町 • Ticket System 💜" })
    .setTimestamp();

  const deleteRow = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId("ticket_delete")
      .setLabel("Delete Ticket")
      .setEmoji("🗑️")
      .setStyle(ButtonStyle.Danger),
  );

  await interaction.reply({ embeds: [embed], components: [deleteRow] });

  // نقل القناة لكاتاغوري Closed
  await channel.setParent(CONFIG.categories.closed, { lockPermissions: false });

  // إزالة صلاحية الكتابة من الجميع
  await channel.permissionOverwrites.edit(guild.roles.everyone, {
    ViewChannel: false,
  });
}

// ═══════════════════════════════
//   حذف التكت
// ═══════════════════════════════
async function deleteTicket(interaction) {
  await interaction.reply({ content: "🗑️ Deleting ticket in 5 seconds...", ephemeral: false });
  setTimeout(async () => {
    await interaction.channel.delete();
  }, 5000);
}

// ═══════════════════════════════
//   Events
// ═══════════════════════════════
client.once("ready", async () => {
  console.log(`✅ البوت جاهز: ${client.user.tag}`);
  const guild = client.guilds.cache.get(CONFIG.guildId);
  if (!guild) { console.error("❌ ما لقيت السيرفر!"); process.exit(1); }
  await sendPanel(guild);
});

client.on("interactionCreate", async (interaction) => {
  if (!interaction.isButton()) return;

  if (["ticket_report", "ticket_help", "ticket_vip", "ticket_recstaff"].includes(interaction.customId)) {
    await createTicket(interaction);
  }
  if (interaction.customId === "ticket_close") await closeTicket(interaction);
  if (interaction.customId === "ticket_delete") await deleteTicket(interaction);
});

client.login(CONFIG.token);
