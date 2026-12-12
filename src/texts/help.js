const { t } = require('../messages');

module.exports = {
  text: t('helpTrigger'),
  handler: (ctx) => ctx.reply(t('help'))
};
