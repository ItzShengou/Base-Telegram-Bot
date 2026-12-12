const config = require('../config.json');
const dictionaries = require('../message.json');

const language = String(config.Settings?.language || 'en').toLowerCase();

function t(key, params = {}) {
  const dictionary = dictionaries[language] || dictionaries.en;
  const template = dictionary[key] ?? dictionaries.en[key];

  if (template === undefined) return key;

  return template.replace(/\{(\w+)\}/g, (match, name) => params[name] ?? match);
}

module.exports = { t, language };
