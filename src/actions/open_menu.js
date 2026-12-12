const { t } = require('../messages');

module.exports = {
  handler: (ctx) => ctx.answerCbQuery(t('menuOpened'))
};
