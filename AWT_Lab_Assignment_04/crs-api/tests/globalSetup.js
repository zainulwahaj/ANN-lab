// Uses MONGO_URI (e.g. the CI mongo service) if set; otherwise starts a throwaway in-memory MongoDB.
const { MongoMemoryServer } = require('mongodb-memory-server');
module.exports = async () => {
  process.env.JWT_ACCESS_SECRET = process.env.JWT_ACCESS_SECRET || 'test-secret';
  if (!process.env.MONGO_URI) {
    const mem = await MongoMemoryServer.create();
    globalThis.__MONGO__ = mem;
    process.env.MONGO_URI = mem.getUri('crs_test');
  }
};
