const users = require('../services/users');

module.exports = async (ctx, next) => {
  if (ctx.from && !ctx.from.is_bot) {
    await users.save(ctx.from);
  }

  return next();
};
