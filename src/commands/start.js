const { t } = require('../messages');

module.exports = {
  handler: (ctx) => ctx.reply(t('start', { name: ctx.from.first_name }))
};
