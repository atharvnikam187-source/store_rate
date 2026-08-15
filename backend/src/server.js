require('dotenv').config();
const app = require('./app');
const { testConnection } = require('./config/db');

const PORT = process.env.PORT || 5000;

(async () => {
  try {
    await testConnection();
    console.log('MySQL connected.');
  } catch (err) {
    console.error('Could not connect to MySQL:', err.message);
    console.error('Check your .env settings, then run: npm run migrate && npm run seed');
    process.exit(1);
  }

  app.listen(PORT, () => {
    console.log(`API running at http://localhost:${PORT}`);
  });
})();
