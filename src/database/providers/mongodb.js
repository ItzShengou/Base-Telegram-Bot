const { MongoClient } = require('mongodb');

module.exports = (options = {}) => {
  let client;
  let collection;

  async function connect() {
    client = new MongoClient(options.url || 'mongodb://127.0.0.1:27017');
    await client.connect();
    collection = client
      .db(options.database || 'telegram_bot')
      .collection('storage');
  }

  async function get(key) {
    const document = await collection.findOne({ _id: key });
    return document ? document.value : undefined;
  }

  async function set(key, value) {
    await collection.updateOne(
      { _id: key },
      { $set: { value } },
      { upsert: true }
    );

    return value;
  }

  async function remove(key) {
    const result = await collection.deleteOne({ _id: key });
    return result.deletedCount > 0;
  }

  async function close() {
    await client.close();
  }

  return { connect, get, set, delete: remove, close };
};
