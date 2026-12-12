const config = require('../../config.json');

const providers = {
  mysql: './providers/mysql',
  sql: './providers/sql',
  mongodb: './providers/mongodb'
};

const provider = String(config.Settings?.provider || 'sql').toLowerCase();

if (!providers[provider]) {
  throw new Error(`Unknown database provider "${provider}"`);
}

module.exports = require(providers[provider])(config.Database?.[provider] || {});
