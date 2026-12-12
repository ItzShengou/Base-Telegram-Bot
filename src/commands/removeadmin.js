const { t } = require('../messages');
const admins = require('../services/admins');

module.exports = {
  admin: true,
  handler: async (ctx) => {
    const id = (ctx.payload || '').trim();

    if (!/^\d+$/.test(id)) {
      return ctx.reply(t('removeAdminUsage'));
    }

    const removed = await admins.remove(id);
    return ctx.reply(removed ? t('adminRemoved', { id }) : t('adminMissing', { id }));
  }
};
