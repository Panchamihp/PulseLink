const app = require('./app');
const { sequelize } = require('./models');

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    if (process.env.NODE_ENV === 'production' && !process.env.JWT_SECRET) {
      console.error('❌ JWT_SECRET is not set. Add it in the environment variables before deploying.');
      process.exit(1);
    }

    await sequelize.authenticate();
    console.log('✅ Database connection established successfully.');

    // Sync models (create tables if they do not exist — non-destructive)
    // For schema changes after model updates, run: npm run db:sync
    await sequelize.sync();
    console.log('✅ Database models synchronized.');

    app.listen(PORT, () => {
      console.log(`🚀 PulseLink Backend running on http://localhost:${PORT}`);
      console.log(`📡 API Health: http://localhost:${PORT}/api/health`);
    });
  } catch (error) {
    console.error('❌ Unable to start server:', error.message);
    process.exit(1);
  }
}

startServer();
