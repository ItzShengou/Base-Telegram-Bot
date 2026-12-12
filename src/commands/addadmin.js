const { t } = require('../messages');
const admins = require('../services/admins');

module.exports = {
  handler: async (ctx) => {
    const list = await admins.list();

    if (list.length && !admins.isAdmin(ctx.from.id)) {
      return ctx.reply(t('noAccess'));
    }

    const id = list.length ? (ctx.payload || '').trim() : String(ctx.from.id);

    if (!/^\d+$/.test(id)) {
      return ctx.reply(t('addAdminUsage'));
    }

    const added = await admins.add(id);
    return ctx.reply(added ? t('adminAdded', { id }) : t('adminExists', { id }));
  }
};
