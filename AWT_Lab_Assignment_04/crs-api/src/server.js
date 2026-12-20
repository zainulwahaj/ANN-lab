const createApp = require('./app');
const config = require('./config');
const { connect } = require('./db');
const { logger } = require('./utils/logger');

(async () => {
  await connect();
  if (process.env.SEED_ON_START === '1') await require('../scripts/seed').seed();
  const app = await createApp();
  const server = app.listen(config.port, () => logger.info({ port: config.port }, 'crs-api listening'));
  process.on('SIGTERM', () => server.close(() => process.exit(0)));
})().catch(err => { logger.fatal({ err: err.message }, 'startup failed'); process.exit(1); });
