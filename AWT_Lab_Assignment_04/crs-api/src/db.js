const mongoose = require('mongoose');
const config = require('./config');
const { logger } = require('./utils/logger');

// Real MongoDB when MONGO_URI is set; otherwise (or with USE_MEMORY_DB=1) an in-memory server for demos
async function connect() {
  let uri = config.mongoUri;
  if (process.env.USE_MEMORY_DB === '1' || !process.env.MONGO_URI) {
    const { MongoMemoryServer } = require('mongodb-memory-server');
    const mem = await MongoMemoryServer.create();
    uri = mem.getUri('crs');
    logger.warn({ uri }, 'using in-memory MongoDB (data is lost on exit)');
    if (process.env.SEED_ON_START !== '0') process.env.SEED_ON_START = '1';
  }
  await mongoose.connect(uri);
  logger.info('mongodb connected');
}
module.exports = { connect };
