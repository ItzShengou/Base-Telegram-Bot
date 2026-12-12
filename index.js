const bot = require('./src/bot');
const db = require('./src/database');
const admins = require('./src/services/admins');

require('./src/handlers/loader');

bot.catch((error, ctx) => {
  console.error(`Ошибка в обновлении ${ctx.update.update_id}:`, error);
});

async function start() {
  await db.connect();
  await admins.load();

  bot.launch(() => console.log('Бот запущен')).catch((error) => {
    console.error('Ошибка запуска бота:', error.message);
    process.exit(1);
  });
}

function shutdown(signal) {
  try {
    bot.stop(signal);
  } catch {}

  db.close().catch(() => {});
  process.exit(0);
}

start().catch((error) => {
  console.error('Ошибка запуска:', error.message);
  process.exit(1);
});

process.once('SIGINT', () => shutdown('SIGINT'));
process.once('SIGTERM', () => shutdown('SIGTERM'));
