/**
 * PulseLink Database Sync Utility
 * Safely synchronizes Sequelize models with MySQL (creates missing tables/columns).
 * Does NOT drop existing tables or data (no force:true).
 *
 * Usage: npm run db:sync
 */

require('dotenv').config();
const { sequelize } = require('../models');

async function syncDatabase() {
  try {
    console.log('Connecting to database...');
    await sequelize.authenticate();
    console.log('✅ Database connection established.');

    console.log('Synchronizing models (alter: true, non-destructive)...');
    await sequelize.sync({ alter: true });
    console.log('✅ Database models synchronized successfully.');
    console.log('Tables are ready. You can now run: npm run seed');
    process.exit(0);
  } catch (error) {
    console.error('❌ Database sync failed:', error.message);
    process.exit(1);
  }
}

syncDatabase();
