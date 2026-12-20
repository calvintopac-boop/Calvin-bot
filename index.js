// const http = require('http');
http.createServer((req,res)=>res.end('Calvin Bot is Alive')).listen(process.env.PORT || 3000);CALVIN BOT - By Calvin Killer Topac
const { default: makeWASocket, useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion } = require('@whiskeysockets/baileys');
const pino = require('pino');
const OWNER = '254700000000';
let antiLink = {};
async function startBot() {
  const { state, saveCreds } = await useMultiFileAuthState('session');
  const { version } = await fetchLatestBaileysVersion();
  const sock = makeWASocket({ version, logger: pino({ level: 'silent' }), printQRInTerminal: true, auth: state, browser: ['CALVIN BOT', 'Chrome', '1.0.0'] });
  sock.ev.on('creds.update', saveCreds);
  sock.ev.on('connection.update', async (u) => {
    const { connection, lastDisconnect } = u;
    if (connection === 'close') {
      if (lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut) startBot();
    } else if (connection === 'open') console.log('✅ CALVIN BOT IS ONLINE');
  });
  sock.ev.on('messages.upsert', async ({ messages }) => {
    for (let m of messages) {
      if (!m.message || m.key.fromMe) continue;
      const from = m.key.remoteJid;
      const isGroup = from.endsWith('@g.us');
      const sender = m.key.participant || m.key.remoteJid;
      const text = m.message.conversation || m.message.extendedTextMessage?.text || m.message.imageMessage?.caption || '';
      const lower = text.toLowerCase().trim();
      if (isGroup && antiLink[from]) {
        if (/https?:\/\/|www\.|chat\.whatsapp\.com|youtu\.be|t\.me/i.test(text)) {
          try {
            let meta = await sock.groupMetadata(from);
            let isAdmin = meta.participants.find(p => p.id === sender)?.admin;
            let botAdmin = meta.participants.find(p => p.id === sock.user.id)?.admin;
            if (!isAdmin && botAdmin) {
              await sock.sendMessage(from, { text: `⚜️ *CALVIN BOT - LINK DETECTED* ⚜️\n\nUSER: @${sender.split('@')[0]} removed\nREASON: Link Detected`, mentions: [sender] });
              await sock.groupParticipantsUpdate(from, [sender], 'remove');
            }
          } catch (e) {}
          continue;
        }
      }
      if (!lower.startsWith('.')) continue;
      const cmd = lower.split(' ')[0];
      const args = text.slice(cmd.length).trim();
      const reply = (t) => sock.sendMessage(from, { text: t }, { quoted: m });
      if (cmd === '.menu') reply(`⚜️ *CALVIN BOT MENU* ⚜️\nBy Calvin Killer Topac\n\n.menu - Menu\n.ping - Bot online?\n.owner - Owner\n.tagall - Tag wote\n.kick @user - Mtoe mtu\n.promote @user - Mfanye admin\n.demote @user - Mtoe admin\n.antilink on/off`);
      else if (cmd === '.ping') reply('✅ CALVIN BOT IS ONLINE ⚡\nOwner: Calvin Killer Topac');
      else if (cmd === '.owner') reply(`👑 OWNER: Calvin Killer Topac\n🤖 BOT: CALVIN BOT`);
      else if (cmd === '.antilink') {
        if (args === 'on') { antiLink[from] = true; reply('✅ Anti-Link ON'); }
        else if (args === 'off') { antiLink[from] = false; reply('❌ Anti-Link OFF'); }
        else reply('Tumia: .antilink on / off');
      }
      else if (cmd === '.tagall') {
        if (!isGroup) return;
        let meta = await sock.groupMetadata(from);
        let mem = meta.participants.map(p => p.id);
        await sock.sendMessage(from, { text: `⚜️ *CALVIN BOT TAG ALL* ⚜️\n\n` + mem.map(id => `@${id.split('@')[0]}`).join('\n'), mentions: mem });
      }
      else if (cmd === '.kick') {
        let men = m.message.extendedTextMessage?.contextInfo?.mentionedJid?.[0];
        if (men) { await sock.groupParticipantsUpdate(from, [men], 'remove'); reply('✅ Ametolewa'); }
      }
      else if (cmd === '.promote') {
        let men = m.message.extendedTextMessage?.contextInfo?.mentionedJid?.[0];
        if (men) { await sock.groupParticipantsUpdate(from, [men], 'promote'); reply('✅ Amefanywa admin'); }
      }
      else if (cmd === '.demote') {
        let men = m.message.extendedTextMessage?.contextInfo?.mentionedJid?.[0];
        if (men) { await sock.groupParticipantsUpdate(from, [men], 'demote'); reply('✅ Ametolewa admin'); }
      }
    }
  });
}
startBot();
