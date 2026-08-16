const {
  default: makeWASocket,
  useMultiFileAuthState,
  Browsers,
  fetchLatestBaileysVersion
} = require("@whiskeysockets/baileys");

const P = require("pino");
const qrcode = require("qrcode-terminal");

async function startXylina() {
  try {
    console.clear();

    console.log("================================");
    console.log("🤖 XYLINA WHATSAPP BOT");
    console.log("================================");
    console.log("🚀 Starting Xylina...\n");

    // =========================
    // AUTHENTICATION
    // =========================

    const { state, saveCreds } =
      await useMultiFileAuthState("./auth_info");

    // =========================
    // WHATSAPP WEB VERSION
    // =========================

    console.log(
      "🔎 Checking WhatsApp Web version...\n"
    );

    let version;

    try {
      const result =
        await fetchLatestBaileysVersion();

      version = result.version;

      console.log(
        "📱 WhatsApp Web version:",
        version.join(".")
      );

      console.log(
        "🔄 Latest:",
        result.isLatest ? "YES" : "NO"
      );

    } catch (error) {
      console.log(
        "⚠️ Could not fetch latest WhatsApp Web version."
      );

      console.log(
        "Using Baileys default version.\n"
      );
    }

    // =========================
    // SOCKET CONFIGURATION
    // =========================

    const socketConfig = {
      auth: state,

      browser: Browsers.macOS(
        "Google Chrome"
      ),

      logger: P({
        level: "silent"
      }),

      printQRInTerminal: false
    };

    if (version) {
      socketConfig.version = version;
    }

    const sock =
      makeWASocket(socketConfig);

    // =========================
    // SAVE CREDENTIALS
    // =========================

    sock.ev.on(
      "creds.update",
      saveCreds
    );

    // =========================
    // CONNECTION
    // =========================

    sock.ev.on(
      "connection.update",
      (update) => {

        const {
          connection,
          qr,
          lastDisconnect
        } = update;

        // -------------------------
        // QR CODE
        // -------------------------

        if (qr) {

          console.clear();

          console.log(
            "================================"
          );

          console.log(
            "📱 XYLINA WHATSAPP"
          );

          console.log(
            "================================\n"
          );

          console.log(
            "Scan this QR code with WhatsApp:\n"
          );

          qrcode.generate(
            qr,
            {
              small: true
            }
          );

          console.log(
            "\n================================"
          );

          console.log(
            "⏳ Waiting for authentication..."
          );

          console.log(
            "================================\n"
          );

          console.log(
            "WhatsApp → Settings"
          );

          console.log(
            "→ Linked devices"
          );

          console.log(
            "→ Link a device"
          );
        }

        // -------------------------
        // CONNECTING
        // -------------------------

        if (
          connection === "connecting"
        ) {

          console.log(
            "\n🔄 Connecting to WhatsApp..."
          );
        }

        // -------------------------
        // CONNECTED
        // -------------------------

        if (
          connection === "open"
        ) {

          console.clear();

          console.log(
            "================================"
          );

          console.log(
            "✅ XYLINA CONNECTED!"
          );

          console.log(
            "================================\n"
          );

          console.log(
            "🤖 Xylina is now online."
          );

          console.log(
            "📱 WhatsApp connection active.\n"
          );
        }

        // -------------------------
        // CONNECTION CLOSED
        // -------------------------

        if (
          connection === "close"
        ) {

          console.log(
            "\n================================"
          );

          console.log(
            "❌ WHATSAPP CONNECTION CLOSED"
          );

          console.log(
            "================================\n"
          );

          const status =
            lastDisconnect
              ?.error
              ?.output
              ?.statusCode;

          const data =
            lastDisconnect
              ?.error
              ?.data;

          const reason =
            lastDisconnect
              ?.error
              ?.message;

          console.log(
            "Status:",
            status || "Unknown"
          );

          console.log(
            "Data:",
            data || "None"
          );

          console.log(
            "Reason:",
            reason || "Unknown"
          );

          console.log(
            "\n🛑 Xylina stopped."
          );
        }
      }
    );

    // =========================
    // MESSAGE HANDLER
    // =========================

    sock.ev.on(
      "messages.upsert",
      async ({ messages }) => {

        try {

          const msg = messages[0];

          if (!msg) return;

          if (!msg.message) return;

          // Ignore messages sent by Xylina itself
          if (msg.key.fromMe) return;

          const text =
            msg.message.conversation ||
            msg.message.extendedTextMessage
              ?.text ||
            "";

          if (!text) return;

          const message =
            text.trim();

          console.log(
            `📩 Message received: ${message}`
          );

          // =========================
          // PING COMMAND
          // =========================

          if (
            message.toLowerCase() ===
            ".ping"
          ) {

            await sock.sendMessage(
              msg.key.remoteJid,
              {
                text: "pong 🏓"
              }
            );

            console.log(
              "📤 Sent: pong 🏓"
            );
          }

        } catch (error) {

          console.error(
            "❌ Message handler error:",
            error
          );
        }
      }
    );

  } catch (error) {

    console.log(
      "\n================================"
    );

    console.log(
      "💥 XYLINA STARTUP ERROR"
    );

    console.log(
      "================================\n"
    );

    console.error(error);
  }
}

// =========================
// START XYLINA
// =========================

startXylina();