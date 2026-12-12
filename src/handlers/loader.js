const fs = require('fs');
const path = require('path');
const bot = require('../bot');
const admins = require('../services/admins');
const { t } = require('../messages');

function normalize(mod) {
  return typeof mod === 'function' ? { handler: mod } : mod;
}

function wrap(mod) {
  return async (ctx, next) => {
    if (mod.admin && !admins.isAdmin(ctx.from?.id)) {
      if (ctx.callbackQuery) return ctx.answerCbQuery(t('noAccess'));
      return ctx.reply(t('noAccess'));
    }

    return mod.handler(ctx, next);
  };
}

function load(folder, register) {
  const dir = path.join(__dirname, '..', folder);
  if (!fs.existsSync(dir)) return;

  const files = fs.readdirSync(dir).filter((file) => file.endsWith('.js'));

  for (const file of files) {
    const name = path.basename(file, '.js');
    const mod = normalize(require(path.join(dir, file)));

    if (typeof mod.handler !== 'function') continue;

    register(name, mod);
  }
}

function loadMiddlewares() {
  const dir = path.join(__dirname, '..', 'middlewares');
  if (!fs.existsSync(dir)) return;

  const files = fs.readdirSync(dir).filter((file) => file.endsWith('.js'));

  for (const file of files) {
    const mod = normalize(require(path.join(dir, file)));
    bot.use(mod.handler);
  }
}

loadMiddlewares();

load('commands', (name, mod) => {
  bot.command(name, wrap(mod));
});

load('actions', (name, mod) => {
  bot.action(mod.dynamic ? new RegExp(`^${name}:(.+)$`) : name, wrap(mod));
});

load('texts', (name, mod) => {
  const trigger = mod.dynamic && typeof mod.text === 'string'
    ? new RegExp(`^${mod.text}$`)
    : mod.text;

  if (trigger) bot.hears(trigger, wrap(mod));
});
