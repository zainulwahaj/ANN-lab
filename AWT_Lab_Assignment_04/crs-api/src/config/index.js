require('dotenv').config({ quiet: true });

module.exports = {
  port: Number(process.env.PORT) || 3000,
  mongoUri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/crs',
  // read lazily so tests can set the secret before the first request
  get jwtSecret() { return process.env.JWT_ACCESS_SECRET || 'dev-only-secret'; },
  get apiKey() { return process.env.API_KEY || ''; },
  accessTokenTtl: '15m',
};
