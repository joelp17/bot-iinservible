require('dotenv').config();

const { Client, GatewayIntentBits } = require('discord.js');
const {
  joinVoiceChannel,
  getVoiceConnection,
} = require('@discordjs/voice');

// ============================================================
//  CONFIGURACION
// ============================================================
// El token se lee del archivo .env (nunca se sube a GitHub)
const TOKEN = process.env.TOKEN;

// (OPCIONAL) Si quieres que el bot se una SOLO al arrancar a un
// canal fijo, pon aqui el ID del canal de voz. Deja '' para no usarlo.
const CANAL_FIJO_ID = '';
// ============================================================

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildVoiceStates, // necesario para voz
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

client.on('ready', () => {
  console.log(`Bot conectado como ${client.user.tag}`);

  // Union automatica a un canal fijo (si se configuro arriba)
  if (CANAL_FIJO_ID) {
    const canal = client.channels.cache.get(CANAL_FIJO_ID);
    if (canal) {
      joinVoiceChannel({
        channelId: canal.id,
        guildId: canal.guild.id,
        adapterCreator: canal.guild.voiceAdapterCreator,
        selfDeaf: false,
      });
      console.log(`Me uni automaticamente a: ${canal.name}`);
    } else {
      console.log('No encontre el CANAL_FIJO_ID. Revisa el ID.');
    }
  }
});

client.on('messageCreate', (message) => {
  if (message.author.bot) return;

  // Comando para ENTRAR al canal donde estas
  if (message.content === '!join') {
    const channel = message.member?.voice?.channel;
    if (!channel) {
      return message.reply('Metete a un canal de voz primero.');
    }

    joinVoiceChannel({
      channelId: channel.id,
      guildId: channel.guild.id,
      adapterCreator: channel.guild.voiceAdapterCreator,
      selfDeaf: false,
    });

    message.reply(`Aqui me quedo en ${channel.name}`);
  }

  // Comando para SALIR del canal
  if (message.content === '!leave') {
    const connection = getVoiceConnection(message.guild.id);
    if (connection) {
      connection.destroy();
     // message.reply('Ya me sali');
    } else {
      //message.reply('No estoy en ningun canal de voz.');
    }
  }
});

client.login(TOKEN);
